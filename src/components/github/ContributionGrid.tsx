import { useEffect, useRef } from "react";
import type { ContributionYear } from "@/lib/github";
import { formatDay, levelColors } from "@/components/github/levels";

// Flat calendar used on small screens, with reduced motion, or when WebGL is unavailable
export function ContributionGrid({ year }: { year: ContributionYear }) {
  const scroller = useRef<HTMLDivElement>(null);

  // Start scrolled to the newest week when the calendar is wider than the screen
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [year]);

  return (
    <div ref={scroller} className="h-full flex items-center overflow-x-auto px-5 py-8">
      <div className="mx-auto flex gap-[3px]">
        {year.weeks.map((week, w) => (
          <div key={w} className="flex flex-col gap-[3px]">
            {week.map((day, d) =>
              day ? (
                <span
                  key={day.date}
                  title={formatDay(day)}
                  className="block w-2.5 h-2.5 md:w-3 md:h-3 rounded-[3px]"
                  style={{ backgroundColor: levelColors[day.level] }}
                />
              ) : (
                <span key={d} className="block w-2.5 h-2.5 md:w-3 md:h-3" />
              )
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
