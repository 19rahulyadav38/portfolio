import "server-only";

export const GITHUB_USERNAME = "19rahulyadav38";

// Refresh the contribution data every 6 hours
const REVALIDATE_SECONDS = 60 * 60 * 6;

// Calendar years with fewer contributions than this don't get a tab
const MIN_YEAR_TOTAL = 50;

export type ContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export type ContributionYear = {
  key: string;
  label: string;
  total: number;
  // Columns of 7 days (Sunday first); the first and last weeks can be partial
  weeks: (ContributionDay | null)[][];
  stats: {
    longestStreak: number;
    currentStreak: number;
    activeDays: number;
    busiestDay: ContributionDay | null;
  };
};

const levelFromGraphQL: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function computeStats(days: ContributionDay[], isRolling: boolean): ContributionYear["stats"] {
  let longestStreak = 0;
  let run = 0;
  let busiestDay: ContributionDay | null = null;
  let activeDays = 0;

  for (const day of days) {
    if (day.count > 0) {
      run += 1;
      activeDays += 1;
      longestStreak = Math.max(longestStreak, run);
      if (!busiestDay || day.count > busiestDay.count) busiestDay = day;
    } else {
      run = 0;
    }
  }

  // Current streak only makes sense for the rolling year; today may not have commits yet
  let currentStreak = 0;
  if (isRolling) {
    let i = days.length - 1;
    if (i >= 0 && days[i].count === 0) i -= 1;
    while (i >= 0 && days[i].count > 0) {
      currentStreak += 1;
      i -= 1;
    }
  }

  return { longestStreak, currentStreak, activeDays, busiestDay };
}

function toWeeks(days: ContributionDay[]): (ContributionDay | null)[][] {
  const weeks: (ContributionDay | null)[][] = [];
  let week: (ContributionDay | null)[] = [];

  for (const day of days) {
    const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    if (weekday === 0 && week.length) {
      weeks.push(week);
      week = [];
    }
    // Pad the first week so each column starts on Sunday
    while (week.length < weekday) week.push(null);
    week.push(day);
  }
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

function buildYear(key: string, label: string, days: ContributionDay[], total?: number): ContributionYear {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  return {
    key,
    label,
    total: total ?? sorted.reduce((sum, day) => sum + day.count, 0),
    weeks: toWeeks(sorted),
    stats: computeStats(sorted, key === "last"),
  };
}

type GraphQLCalendar = {
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
};

const calendarFields = `contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }`;

async function graphql<T>(token: string, query: string): Promise<T> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`GitHub GraphQL responded ${response.status}`);
  const json = await response.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data as T;
}

function calendarToDays(calendar: GraphQLCalendar): ContributionDay[] {
  return calendar.weeks.flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: levelFromGraphQL[day.contributionLevel] ?? 0,
    }))
  );
}

async function fromGraphQL(token: string): Promise<ContributionYear[]> {
  const first = await graphql<{
    user: { contributionsCollection: { contributionYears: number[] } & Record<"contributionCalendar", GraphQLCalendar> };
  }>(token, `{ user(login: "${GITHUB_USERNAME}") { contributionsCollection { contributionYears ${calendarFields} } } }`);

  const collection = first.user.contributionsCollection;
  const years = collection.contributionYears.slice(0, 5);

  // One request for every calendar year, using an alias per year
  const aliases = years
    .map((year) => `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") { ${calendarFields} }`)
    .join(" ");
  const perYear = await graphql<{ user: Record<string, { contributionCalendar: GraphQLCalendar }> }>(
    token,
    `{ user(login: "${GITHUB_USERNAME}") { ${aliases} } }`
  );

  const rolling = collection.contributionCalendar;
  return [
    buildYear("last", "Last 12 months", calendarToDays(rolling), rolling.totalContributions),
    ...years
      .map((year) => {
        const calendar = perYear.user[`y${year}`].contributionCalendar;
        return buildYear(String(year), String(year), calendarToDays(calendar), calendar.totalContributions);
      })
      .filter((year) => year.total >= MIN_YEAR_TOTAL),
  ];
}

// Public fallback for when no token is configured
async function fromPublicApi(): Promise<ContributionYear[]> {
  const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`Contributions API responded ${response.status}`);
  const json: { contributions: ContributionDay[] } = await response.json();
  return [buildYear("last", "Last 12 months", json.contributions)];
}

export async function getContributions(): Promise<ContributionYear[] | null> {
  const token = process.env.GITHUB_TOKEN;
  try {
    return token ? await fromGraphQL(token) : await fromPublicApi();
  } catch (error) {
    console.error("Failed to load GitHub contributions", error);
    if (token) {
      try {
        return await fromPublicApi();
      } catch {
        return null;
      }
    }
    return null;
  }
}
