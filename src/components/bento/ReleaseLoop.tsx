"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Gauge, Hammer, Rocket, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const steps = [
  { icon: Hammer, name: "Build", detail: "Typed, tested, reviewed" },
  { icon: Rocket, name: "Ship", detail: "CI/CD, App Bundles, OTA" },
  { icon: Gauge, name: "Measure", detail: "Crashes, ANRs, funnels" },
  { icon: Wrench, name: "Fix", detail: "2,754 → 30 crashes" },
];

// One release cycle, highlighted step by step and then repeated
export function ReleaseLoop() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const interval = setInterval(() => setActive((step) => (step + 1) % steps.length), 1600);
    return () => clearInterval(interval);
  }, [reduceMotion]);

  const current = reduceMotion ? steps.length - 1 : active;

  return (
    <div className="mt-8 flex-1 flex flex-col justify-end">
      <div className="relative">
        {/* Track behind the steps */}
        <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-6 h-px bg-white/10">
          <motion.div
            className="h-full bg-gradient-to-r from-brand-light to-signal"
            initial={false}
            animate={{ width: `${(current / (steps.length - 1)) * 100}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
          />
        </div>

        <ol className="relative grid grid-cols-4 gap-2">
          {steps.map((step, index) => {
            const done = index <= current;
            return (
              <li key={step.name} className="flex flex-col items-center text-center">
                <span
                  className={cn(
                    "w-12 h-12 rounded-2xl border flex items-center justify-center transition-all duration-500",
                    index === current
                      ? "bg-[#241640] border-brand-light/60 shadow-lg shadow-brand/30 scale-110"
                      : done
                        ? "bg-[#18181e] border-white/20"
                        : "bg-[#111115] border-white/10"
                  )}
                >
                  <step.icon className={cn("w-5 h-5 transition-colors", done ? "text-brand-light" : "text-brand-muted")} />
                </span>
                <span className="mt-3 text-sm font-semibold">{step.name}</span>
                <span className="mt-1 font-mono text-[11px] leading-snug text-brand-muted">{step.detail}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-6 flex items-center gap-2 font-mono text-[11px] text-brand-muted">
        <span className="text-signal">↻</span> then again, every release
      </p>
    </div>
  );
}
