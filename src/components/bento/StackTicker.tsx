"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const groups = {
  web: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit", "TanStack Query", "D3.js", "PWA", "Angular"],
  mobile: ["React Native", "New Architecture", "Swift", "Objective-C", "Native modules", "OTA updates", "Zustand", "Unity"],
  backend: ["Node.js", "Express", "WebSocket", "Socket.IO", "MongoDB", "GraphQL", "REST APIs", "Ruby on Rails"],
};

type Filter = "all" | keyof typeof groups;
const filters: Filter[] = ["all", "web", "mobile", "backend"];

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  // Four copies so each animated half is always wider than the card
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <ul className={cn("flex w-fit gap-2", reverse ? "animate-marquee-reverse" : "animate-marquee")}>
      {repeated.map((item, index) => (
        <li
          key={index}
          aria-hidden={index >= items.length}
          className="shrink-0 whitespace-nowrap px-2.5 py-1 font-mono text-xs bg-white/[0.04] border border-white/10 rounded-md text-brand-text"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function StackTicker() {
  const [filter, setFilter] = useState<Filter>("all");
  const items = filter === "all" ? Object.values(groups).flat() : groups[filter];
  const third = Math.ceil(items.length / 3);

  return (
    <div className="mt-6 flex-1 flex flex-col justify-between gap-8">
      <div
        key={filter}
        className="-mx-6 my-auto space-y-2 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
      >
        <Row items={items.slice(0, third)} />
        <Row items={items.slice(third, third * 2)} reverse />
        <Row items={items.slice(third * 2)} />
      </div>

      <div role="group" aria-label="Filter stack" className="flex flex-wrap gap-1.5">
        {filters.map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className={cn(
              "px-2.5 py-1 rounded-md font-mono text-[11px] uppercase tracking-wider border transition-colors",
              filter === name
                ? "bg-brand/20 text-brand-light border-brand/40"
                : "border-white/10 text-brand-muted hover:text-white hover:bg-white/5"
            )}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
