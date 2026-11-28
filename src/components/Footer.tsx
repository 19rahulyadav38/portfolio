"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const EMAIL = "19rahulyadav38@gmail.com";

const sections = [
  { label: "Impact", href: "#impact" },
  { label: "Experience", href: "#experience" },
  { label: "Case study", href: "#case-study" },
  { label: "Work", href: "#work" },
  { label: "Projects", href: "#projects" },
  { label: "Activity", href: "#activity" },
];

const elsewhere = [
  { label: "GitHub", href: "https://github.com/19rahulyadav38" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rahulyadav19/" },
  { label: "Resume", href: "/resume.pdf" },
];

const istFormat = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

// Circular "let's talk" badge that slowly spins around an arrow
function TalkBadge() {
  return (
    <a
      href="#contact"
      aria-label="Get in touch"
      className="group relative flex w-28 h-28 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] hover:border-brand/50 transition-colors"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin-slow" aria-hidden="true">
        <defs>
          <path id="talk-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-brand-muted font-mono text-[10.5px] uppercase tracking-[0.32em]">
          <textPath href="#talk-circle" textLength="236" lengthAdjust="spacing">let&apos;s talk · let&apos;s talk ·</textPath>
        </text>
      </svg>
      <span className="flex w-10 h-10 items-center justify-center rounded-full bg-brand text-white group-hover:scale-110 transition-transform">
        <ArrowUpRight className="w-5 h-5" />
      </span>
    </a>
  );
}

export function Footer() {
  const [time, setTime] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const resetCopied = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const tick = () => setTime(istFormat.format(new Date()));
    const first = setTimeout(tick, 0);
    const interval = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
      clearTimeout(resetCopied.current);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(resetCopied.current);
      resetCopied.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer className="relative border-t border-white/10 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="col-span-2 md:col-span-1 flex flex-col gap-6">
          <a href="#top" className="font-mono text-sm font-bold tracking-tight">
            ~/rahul<span className="text-brand-light">.yadav</span>
          </a>
          <p className="text-sm text-brand-muted leading-relaxed max-w-xs">
            Real-time web and mobile apps, built to stay up in production.
          </p>
          <TalkBadge />
        </div>

        <nav aria-label="Footer">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-muted mb-4">Sections</h2>
          <ul className="space-y-2.5 text-sm">
            {sections.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-foreground/80 hover:text-white transition-colors">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-muted mb-4">Elsewhere</h2>
          <ul className="space-y-2.5 text-sm">
            {elsewhere.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : { download: true })}
                  className="group inline-flex items-center gap-1 text-foreground/80 hover:text-white transition-colors"
                >
                  {link.label}
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-1 space-y-6">
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-muted mb-2">Local time</h2>
            <p className="text-sm">
              <span className="tabular-nums">{time ?? "--:--"}</span> IST · Noida, India
            </p>
          </div>
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-muted mb-2">Email</h2>
            <button
              type="button"
              onClick={copyEmail}
              className="group inline-flex items-center gap-2 text-sm text-foreground/80 hover:text-white transition-colors"
            >
              {EMAIL}
              {copied ? <Check className="w-3.5 h-3.5 text-signal" /> : <Copy className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100" />}
            </button>
            <p aria-live="polite" className="h-4 mt-1 font-mono text-[11px] text-signal">
              {copied ? "copied to clipboard" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Giant faded name */}
      <p
        aria-hidden="true"
        className="select-none pointer-events-none text-center font-bold tracking-tighter leading-[0.8] whitespace-nowrap text-[15vw] lg:text-[13.5rem] bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text text-transparent -mb-[0.12em]"
      >
        Rahul Yadav
      </p>

      {/* Status bar */}
      <div className="relative border-t border-white/10 bg-black/40 font-mono text-xs text-brand-muted">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-signal" />
            all systems operational
          </span>
          <span>© {new Date().getFullYear()} Rahul Yadav</span>
          <span>built with Next.js · Tailwind CSS · three.js</span>
        </div>
      </div>
    </footer>
  );
}
