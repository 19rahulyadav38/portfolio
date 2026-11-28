"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ChevronLeft, Mic, Plus, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Status = "connected" | "reconnecting" | "resumed";

type Step =
  | { kind: "message"; from: "user" | "expert"; text: string }
  | { kind: "system"; text: string; status: Status };

// A chat that loses its connection mid-conversation and recovers without losing anything
const script: Step[] = [
  { kind: "message", from: "user", text: "Hi! Is the astrologer online?" },
  { kind: "message", from: "expert", text: "Yes, I'm here. Ask me anything." },
  { kind: "system", text: "Network lost · reconnecting…", status: "reconnecting" },
  { kind: "system", text: "Session resumed · 0 messages lost", status: "resumed" },
  { kind: "message", from: "user", text: "Wait, did my signal just drop?" },
  { kind: "message", from: "expert", text: "It did. The chat carried on anyway." },
];

const statusStyles: Record<Status, { label: string; dot: string; text: string }> = {
  connected: { label: "Connected", dot: "bg-signal", text: "text-signal" },
  reconnecting: { label: "Reconnecting", dot: "bg-warn animate-pulse", text: "text-warn" },
  resumed: { label: "Resumed", dot: "bg-signal", text: "text-signal" },
};

// iPhone 16 Pro button positions, in px from the top of a 620px tall body
const sideButtons = [
  { name: "action", side: "left", top: 112, height: 30 },
  { name: "volume-up", side: "left", top: 166, height: 54 },
  { name: "volume-down", side: "left", top: 230, height: 54 },
  { name: "side", side: "right", top: 186, height: 86 },
  { name: "camera-control", side: "right", top: 350, height: 48 },
] as const;

// Resting pose, so the phone reads as 3D before the pointer moves
const REST = { x: 0.35, y: -0.2 };

export function PhoneSession() {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  // Pointer position relative to the phone, from -1 to 1 on each axis
  const stage = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(REST.x);
  const pointerY = useMotionValue(REST.y);
  const springX = useSpring(pointerX, { stiffness: 120, damping: 18 });
  const springY = useSpring(pointerY, { stiffness: 120, damping: 18 });
  const rotateY = useTransform(springX, [-1, 1], [-16, 16]);
  const rotateX = useTransform(springY, [-1, 1], [12, -12]);
  const glareX = useTransform(springX, [-1, 1], [80, 20]);
  const glareY = useTransform(springY, [-1, 1], [80, 20]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.10), transparent 55%)`;

  // Tilt towards a mouse anywhere on the page; touch devices keep the resting pose
  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !stage.current) return;
      const box = stage.current.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      pointerX.set(clamp((event.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2)));
      pointerY.set(clamp((event.clientY - (box.top + box.height / 2)) / (window.innerHeight / 2)));
    };
    const onLeave = () => {
      pointerX.set(REST.x);
      pointerY.set(REST.y);
    };
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reduceMotion, pointerX, pointerY]);

  useEffect(() => {
    if (reduceMotion) return;
    const atEnd = step >= script.length;
    const delay = atEnd ? 4000 : step === 0 ? 900 : script[step - 1].kind === "system" ? 1800 : 1400;
    const timeout = setTimeout(() => setStep(atEnd ? 0 : step + 1), delay);
    return () => clearTimeout(timeout);
  }, [step, reduceMotion]);

  const visible = script.slice(0, reduceMotion ? script.length : step);
  const lastSystem = visible.findLast((s) => s.kind === "system");
  const status: Status = lastSystem?.kind === "system" ? lastSystem.status : "connected";
  const style = statusStyles[status];

  return (
    <div ref={stage} className="relative mx-auto w-full max-w-[300px] [perspective:1200px]">
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative">
        <div aria-hidden="true" className="absolute -inset-8 bg-brand/25 blur-3xl rounded-[3rem] [transform:translateZ(-90px)]" />

        {/* Titanium edge: stacked layers behind the front glass */}
        {[1, 2, 3, 4, 5, 6].map((layer) => (
          <div
            key={layer}
            aria-hidden="true"
            className="absolute inset-0 rounded-[55px] border border-white/10 bg-[#2a2a2e]"
            style={{ transform: `translateZ(${-layer * 2.5}px)` }}
          />
        ))}

        {/* Side buttons, set halfway into the edge */}
        {sideButtons.map((button) => (
          <span
            key={button.name}
            aria-hidden="true"
            className={cn(
              "absolute w-[4px] titanium-button",
              button.side === "left" ? "-left-[3px] rounded-l-[2px]" : "-right-[3px] rounded-r-[2px]"
            )}
            style={{ top: button.top, height: button.height, transform: "translateZ(-8px)" }}
          />
        ))}

        {/* Floating telemetry chips sit in front of the phone */}
        <div aria-hidden="true" className="hidden sm:flex absolute -left-20 top-44 z-20 [transform:translateZ(70px)] items-center gap-2 rounded-full border border-white/10 bg-background/80 backdrop-blur px-3 py-1.5 font-mono text-xs shadow-xl">
          <span className="w-1.5 h-1.5 rounded-full bg-signal" />
          crash-free 99.90%
        </div>
        <div aria-hidden="true" className="hidden sm:flex absolute -right-10 top-[250px] z-20 [transform:translateZ(50px)] items-center gap-2 rounded-full border border-white/10 bg-background/80 backdrop-blur px-3 py-1.5 font-mono text-xs shadow-xl">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-light" />
          ANR &lt; 0.2%
        </div>

        {/* iPhone body: titanium band, black bezel, then the display */}
        <div
          role="img"
          aria-label="Animated demo on an iPhone: a live chat session loses its network connection, reconnects and resumes without losing any messages."
          className="relative h-[620px] rounded-[55px] p-[3px] titanium shadow-2xl shadow-black/70"
        >
          <div className="h-full rounded-[52px] bg-black p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
            <div aria-hidden="true" className="relative h-full rounded-[45px] overflow-hidden bg-[#0b0b10] flex flex-col">
              {/* Status bar around the Dynamic Island */}
              <div className="relative flex items-center justify-between h-[50px] px-[26px] pt-[6px] text-white">
                <span className="text-[15px] font-semibold tracking-tight">9:41</span>
                <span className="flex items-center gap-[5px]">
                  <svg viewBox="0 0 18 12" className="w-[17px] h-[11px] fill-white">
                    <rect x="0" y="8" width="3" height="4" rx="1" />
                    <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                    <rect x="10" y="3" width="3" height="9" rx="1" />
                    <rect x="15" y="0" width="3" height="12" rx="1" className={status === "reconnecting" ? "fill-white/30" : undefined} />
                  </svg>
                  <svg viewBox="0 0 16 12" className={cn("w-[15px] h-[11px]", status === "reconnecting" ? "fill-white/30" : "fill-white")}>
                    <path d="M8 11.6 5.6 9.2a3.4 3.4 0 0 1 4.8 0zM3.5 7.1a6.4 6.4 0 0 1 9 0l1.4-1.4a8.4 8.4 0 0 0-11.8 0zM.7 4.3a10.4 10.4 0 0 1 14.6 0L16.7 2.9a12.4 12.4 0 0 0-17.4 0z" />
                  </svg>
                  <svg viewBox="0 0 27 13" className="w-[25px] h-[12px]">
                    <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" className="fill-none stroke-white/40" />
                    <rect x="2" y="2" width="16" height="9" rx="2" className="fill-white" />
                    <path d="M24.5 4.5v4a2 2 0 0 0 0-4z" className="fill-white/40" />
                  </svg>
                </span>
                <span className="absolute left-1/2 -translate-x-1/2 top-[11px] w-[96px] h-[28px] rounded-full bg-black">
                  <span className="absolute right-[9px] top-1/2 -translate-y-1/2 w-[10px] h-[10px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b3b6b,#0a0a14_60%)]" />
                </span>
              </div>

              {/* Messages-style header */}
              <div className="flex items-center px-3 pt-1 pb-2.5 border-b border-white/[0.06] bg-white/[0.02]">
                <ChevronLeft className="w-6 h-6 text-brand-light" />
                <div className="flex-1 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center text-sm font-bold">
                    A
                  </div>
                  <p className="mt-1 text-[11px] font-medium leading-tight">Astrologer</p>
                  <p className={cn("flex items-center gap-1 text-[10px] leading-tight", style.text)}>
                    <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
                    {style.label}
                  </p>
                </div>
                <Video className="w-6 h-6 text-brand-light" />
              </div>

              {/* Messages */}
              <div className="flex-1 flex flex-col justify-end gap-2 px-3.5 pb-3 overflow-hidden">
                {visible.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      item.kind === "system" && "self-center",
                      item.kind === "message" && item.from === "user" && "self-end",
                      item.kind === "message" && item.from === "expert" && "self-start"
                    )}
                  >
                    {item.kind === "system" ? (
                      <span
                        className={cn(
                          "block rounded-full border px-3 py-1 font-mono text-[10px]",
                          item.status === "reconnecting" ? "border-warn/30 text-warn bg-warn/5" : "border-signal/30 text-signal bg-signal/5"
                        )}
                      >
                        {item.text}
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "block max-w-[200px] rounded-[18px] px-3 py-[7px] text-[13px] leading-snug",
                          item.from === "user" ? "bg-brand text-white rounded-br-[5px]" : "bg-[#26262b] text-white/90 rounded-bl-[5px]"
                        )}
                      >
                        {item.text}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Socket telemetry */}
              <div className="flex justify-center gap-3 pb-2 font-mono text-[9px] text-brand-muted">
                <span>
                  socket <span className={status === "reconnecting" ? "text-warn" : "text-signal"}>{status === "reconnecting" ? "retry" : "open"}</span>
                </span>
                <span>
                  queue <span className="text-white/80">{status === "reconnecting" ? 1 : 0}</span>
                </span>
                <span>
                  dedup <span className="text-signal">on</span>
                </span>
              </div>

              {/* Message box */}
              <div className="flex items-center gap-2 px-3 pb-2">
                <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08]">
                  <Plus className="w-4 h-4 text-white/70" />
                </span>
                <span className="flex flex-1 items-center justify-between h-8 rounded-full border border-white/15 pl-3.5 pr-1 text-[13px] text-white/35">
                  Message
                  <Mic className="w-4 h-4 mr-1.5 text-white/40" />
                </span>
              </div>

              {/* Home indicator */}
              <span className="mx-auto mb-2 mt-1 h-[5px] w-[118px] rounded-full bg-white/80" />
            </div>
          </div>

          {/* Light sweep across the glass that follows the tilt */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-[3px] rounded-[52px]" style={{ background: glare }} />
        </div>
      </motion.div>
    </div>
  );
}
