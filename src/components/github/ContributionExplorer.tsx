"use client";

import { useInView } from "framer-motion";
import dynamic from "next/dynamic";
import { useRef, useState, useSyncExternalStore } from "react";
import type { ContributionYear } from "@/lib/github";
import { ContributionGrid } from "@/components/github/ContributionGrid";
import { levelColors } from "@/components/github/levels";
import { cn } from "@/lib/utils";

const ContributionCity = dynamic(() => import("@/components/github/ContributionCity"), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center font-mono text-xs text-brand-muted">booting renderer…</div>
  ),
});

const QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

let webglSupport: boolean | undefined;
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      webglSupport = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// 3D only on larger screens with motion allowed and WebGL available; the server always renders the flat grid
function useCan3D() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches && hasWebGL(),
    () => false
  );
}

export function ContributionExplorer({ years, username }: { years: ContributionYear[]; username: string }) {
  const [selected, setSelected] = useState(years[0].key);
  const year = years.find((y) => y.key === selected) ?? years[0];
  const can3D = useCan3D();

  const viewport = useRef<HTMLDivElement>(null);
  const near = useInView(viewport, { once: true, margin: "300px" });
  const visible = useInView(viewport);

  const { stats } = year;
  const statItems = [
    { label: "contributions", value: year.total.toLocaleString("en-IN") },
    { label: "active days", value: stats.activeDays },
    { label: "longest streak", value: `${stats.longestStreak}d` },
    year.key === "last"
      ? { label: "current streak", value: `${stats.currentStreak}d` }
      : { label: "busiest day", value: stats.busiestDay?.count ?? 0 },
  ];

  return (
    <div className="glass-panel overflow-hidden">
      {/* Window chrome */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-white/10 bg-white/[0.02]">
        <span className="w-2.5 h-2.5 rounded-full bg-danger/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-warn/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-signal/70" />
        <span className="ml-3 font-mono text-xs text-brand-muted truncate">~/github/{username}/contributions</span>

        {years.length > 1 && (
          <div role="tablist" aria-label="Year" className="w-full sm:w-auto sm:ml-auto flex gap-1 overflow-x-auto">
            {years.map((y) => (
              <button
                key={y.key}
                role="tab"
                aria-selected={y.key === selected}
                onClick={() => setSelected(y.key)}
                className={cn(
                  "px-2.5 py-1 rounded-md font-mono text-[11px] border transition-colors",
                  y.key === selected
                    ? "bg-brand/20 text-brand-light border-brand/40"
                    : "border-transparent text-brand-muted hover:text-white hover:bg-white/5"
                )}
              >
                {y.key === "last" ? "12m" : y.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <dl className="grid grid-cols-2 md:grid-cols-4 border-b border-white/10">
        {statItems.map((item, i) => (
          <div key={item.label} className={cn(
              "px-5 py-4 border-white/10",
              i % 2 === 1 && "border-l",
              i >= 2 && "border-t md:border-t-0",
              i === 2 && "md:border-l"
            )}>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-brand-muted">{item.label}</dt>
            <dd className="mt-1 text-2xl md:text-3xl font-bold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      {/* Visualisation */}
      <div ref={viewport} className={cn("relative", can3D && "h-[440px]")}>
        <p className="sr-only">
          {year.total} GitHub contributions in {year.key === "last" ? "the last 12 months" : year.label}, across {stats.activeDays} active
          days, with a longest streak of {stats.longestStreak} days.
        </p>
        <div aria-hidden="true" className="h-full">
          {can3D && near ? <ContributionCity year={year} active={visible} /> : <ContributionGrid year={year} />}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-white/10 font-mono text-[11px] text-brand-muted">
        <span>{can3D ? "drag to rotate · hover a day for details" : "hover a day for details"}</span>
        <span className="flex items-center gap-1.5">
          less
          {Object.values(levelColors).map((color) => (
            <span key={color} className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: color }} />
          ))}
          more
        </span>
      </div>
    </div>
  );
}
