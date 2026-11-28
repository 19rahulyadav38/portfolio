"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { tools } from "@/components/bento/toolIcons";

const BASE = 30;
const PEAK = 46;

// Near-black brand colours would vanish on the dark dock, so give them a lighter tile
function tileColor(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  const luminance = 0.299 * (value >> 16) + 0.587 * ((value >> 8) & 255) + 0.114 * (value & 255);
  return luminance < 60 ? "#2a2a33" : hex;
}

function DockIcon({ tool, mouseX }: { tool: (typeof tools)[number]; mouseX: MotionValue<number> }) {
  const ref = useRef<HTMLLIElement>(null);
  const distance = useTransform(mouseX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    return box ? x - (box.left + box.width / 2) : Infinity;
  });
  const size = useSpring(useTransform(distance, [-110, 0, 110], [BASE, PEAK, BASE]), { stiffness: 320, damping: 24 });

  return (
    <motion.li ref={ref} style={{ width: size, height: size }} className="group relative shrink-0">
      <span
        className="flex w-full h-full items-center justify-center rounded-[28%] border border-white/10 shadow-lg shadow-black/40"
        style={{ backgroundColor: tileColor(tool.hex) }}
      >
        <svg viewBox="0 0 24 24" className="w-[55%] h-[55%] fill-white" aria-hidden="true">
          <path d={tool.path} />
        </svg>
      </span>
      <span className="hidden [@media(hover:hover)]:block pointer-events-none absolute left-1/2 -translate-x-1/2 -top-9 whitespace-nowrap rounded-md border border-white/15 bg-background/95 px-2 py-1 font-mono text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">
        {tool.name} <span className="text-brand-muted">· {tool.role}</span>
      </span>
      <span className="sr-only">
        {tool.name}: {tool.role}
      </span>
    </motion.li>
  );
}

// macOS-style dock: icons grow as the pointer gets close
export function ToolDock() {
  const mouseX = useMotionValue(Infinity);

  return (
    <div className="mt-6 flex-1 flex flex-col items-center justify-center gap-5">
      <ul
        onMouseMove={(event) => mouseX.set(event.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex items-end gap-1 h-[64px] px-2.5 pb-2.5 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur"
      >
        {tools.map((tool) => (
          <DockIcon key={tool.name} tool={tool} mouseX={mouseX} />
        ))}
      </ul>
      <p className="text-center font-mono text-[11px] leading-relaxed text-brand-muted">
        {tools.map((tool) => tool.name).join(" · ")}
      </p>
    </div>
  );
}
