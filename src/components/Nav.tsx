"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CommandMenu } from "@/components/CommandMenu";

const links = [
  { label: "Impact", href: "#impact" },
  { label: "Experience", href: "#experience" },
  { label: "Case study", href: "#case-study" },
  { label: "Work", href: "#work" },
  { label: "Projects", href: "#projects" },
  { label: "Activity", href: "#activity" },
];

const istFormat = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

const noSubscribe = () => () => {};

// Show ⌘ on Apple devices and Ctrl elsewhere; the server renders ⌘
function useModifierKey() {
  return useSyncExternalStore(
    noSubscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl "),
    () => "⌘"
  );
}

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useRef<ReturnType<typeof setTimeout>>(undefined);
  const modifier = useModifierKey();

  const notify = useCallback((message: string) => {
    setToast(message);
    clearTimeout(hideToast.current);
    hideToast.current = setTimeout(() => setToast(null), 2200);
  }, []);

  // ⌘K / Ctrl+K toggles the command menu from anywhere on the page
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMenuOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(hideToast.current);
    };
  }, []);

  // Rendered after mount so server and client markup match
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(istFormat.format(new Date()));
    const first = setTimeout(tick, 0);
    const interval = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="fixed top-4 inset-x-0 z-40 px-4">
      <nav
        aria-label="Main"
        className="mx-auto max-w-5xl flex items-center justify-between gap-4 rounded-full border border-white/10 bg-background/70 backdrop-blur-xl pl-5 pr-2 py-2 shadow-lg shadow-black/40"
      >
        <a href="#top" className="font-mono text-sm font-bold tracking-tight">
          ~/rahul<span className="text-brand-light">.yadav</span>
        </a>

        <ul className="hidden lg:flex items-center gap-1 text-sm text-brand-muted">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="whitespace-nowrap px-3 py-1.5 rounded-full hover:text-white hover:bg-white/5 transition-colors">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden sm:flex items-center gap-2 whitespace-nowrap font-mono text-xs text-brand-muted" title="My local time in Noida">
            <span className="w-1.5 h-1.5 rounded-full bg-signal" />
            {time ?? "--:--"} IST
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open command menu"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            className="flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1.5 text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
          >
            <Search className="w-4 h-4" />
            <kbd className="hidden sm:inline font-mono text-[11px]">{modifier}K</kbd>
          </button>
          <a
            href="#contact"
            className="rounded-full bg-white text-black text-sm font-medium px-4 py-1.5 hover:bg-white/85 transition-colors"
          >
            Contact
          </a>
        </div>
      </nav>

      <CommandMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNotify={notify} />

      <div role="status" className="fixed inset-x-0 bottom-6 flex justify-center pointer-events-none">
        <AnimatePresence>
          {toast && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="rounded-full border border-signal/30 bg-background/95 px-4 py-2 font-mono text-xs text-signal shadow-xl"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
