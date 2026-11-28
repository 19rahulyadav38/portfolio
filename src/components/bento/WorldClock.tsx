"use client";

import { useEffect, useState } from "react";
import { WORLD_BOTTOM, WORLD_COLS, WORLD_ROWS, WORLD_TOP, worldRows } from "@/components/bento/worldDots";

const home = { city: "Noida", zone: "Asia/Kolkata", lon: 77.4, lat: 28.5 };

const cities = [
  { city: "London", zone: "Europe/London", lon: -0.1, lat: 51.5 },
  { city: "New York", zone: "America/New_York", lon: -74, lat: 40.7 },
  { city: "San Francisco", zone: "America/Los_Angeles", lon: -122.4, lat: 37.8 },
];

const toX = (lon: number) => ((lon + 180) / 360) * WORLD_COLS;
const toY = (lat: number) => ((WORLD_TOP - lat) / (WORLD_TOP - WORLD_BOTTOM)) * WORLD_ROWS;

const dots = worldRows.flatMap((row, y) => [...row].flatMap((cell, x) => (cell === "#" ? [{ x: x + 0.5, y: y + 0.5 }] : [])));

function timeIn(zone: string, now: Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
}

// Offset from UTC in minutes, read from the "GMT+05:30" style name
function offsetMinutes(zone: string, now: Date) {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")?.value;
  const match = name?.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

function formatDiff(minutes: number) {
  const sign = minutes < 0 ? "−" : "+";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${h}h${m ? ` ${m}m` : ""}`;
}

export function WorldClock() {
  // Rendered after mount so server and client markup match
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const interval = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="mt-4 flex-1 flex flex-col justify-between gap-4">
      <svg viewBox={`0 0 ${WORLD_COLS} ${WORLD_ROWS}`} className="w-full h-auto" aria-hidden="true">
        {dots.map((dot) => (
          <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={0.3} className="fill-white/15" />
        ))}
        {cities.map((c) => (
          <circle key={c.city} cx={toX(c.lon)} cy={toY(c.lat)} r={0.45} className="fill-brand-light/70" />
        ))}
        <circle cx={toX(home.lon)} cy={toY(home.lat)} r={0.6} className="fill-signal" />
        <circle cx={toX(home.lon)} cy={toY(home.lat)} r={0.6} className="fill-none stroke-signal motion-safe:animate-ping [transform-box:fill-box] [transform-origin:center]" strokeWidth={0.2} />
      </svg>

      <div>
        <p className="flex items-baseline gap-2">
          <span className="text-3xl font-bold tabular-nums">{now ? timeIn(home.zone, now) : "--:--"}</span>
          <span className="font-mono text-xs text-brand-muted">IST · {home.city}</span>
        </p>
        <ul className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px] text-brand-muted">
          {cities.map((c) => (
            <li key={c.city}>
              <span className="block text-foreground/90 tabular-nums">{now ? timeIn(c.zone, now) : "--:--"}</span>
              <span className="block truncate">{c.city}</span>
              <span className="block text-brand-muted/70">
                {now ? formatDiff(offsetMinutes(c.zone, now) - offsetMinutes(home.zone, now)) : " "}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
