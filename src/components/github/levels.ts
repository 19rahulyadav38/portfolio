import type { ContributionDay } from "@/lib/github";

// Empty day, then a violet ramp that ends in the brand-light tint
export const levelColors: Record<ContributionDay["level"], string> = {
  0: "#262630",
  1: "#3b1d7a",
  2: "#5b21b6",
  3: "#7c3aed",
  4: "#c4b5fd",
};

export function formatDay(day: ContributionDay) {
  const date = new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${day.count === 0 ? "No" : day.count} contribution${day.count === 1 ? "" : "s"} · ${date}`;
}
