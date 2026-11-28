"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Copy,
  CornerDownLeft,
  Download,
  Hash,
  type LucideIcon,
  MessageSquare,
  Search,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const EMAIL = "19rahulyadav38@gmail.com";

type Command = {
  id: string;
  group: "Jump to" | "Actions" | "Links";
  label: string;
  hint?: string;
  keywords?: string;
  icon: LucideIcon;
  run: () => void | Promise<void>;
};

const sections = [
  ["top", "Home"],
  ["glance", "At a glance"],
  ["impact", "Impact"],
  ["experience", "Experience"],
  ["case-study", "Case study", "horocosmo"],
  ["work", "Shipped work", "client apps"],
  ["stack", "Stack", "skills tech"],
  ["projects", "Side projects"],
  ["activity", "GitHub activity", "commits contributions"],
  ["contact", "Contact"],
] as const;

const links = [
  ["GitHub", "https://github.com/19rahulyadav38", "code"],
  ["LinkedIn", "https://www.linkedin.com/in/rahulyadav19/", "profile"],
  ["Neo Astro on Google Play", "https://play.google.com/store/apps/details?id=com.neoastro.android", "zupee app android"],
  ["Tez Rummy on Google Play", "https://play.google.com/store/apps/details?id=com.battles99.rummyandroid", "zupee app android"],
  ["JS Visualiser", "https://js-visualizer-two.vercel.app", "project event loop"],
  ["CrushRound", "https://crushround-omega.vercel.app", "project dating app"],
] as const;

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export function CommandMenu({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();

  const commands = useMemo<Command[]>(
    () => [
      ...sections.map(([id, label, keywords]) => ({
        id: `section-${id}`,
        group: "Jump to" as const,
        label,
        keywords,
        icon: Hash,
        run: () => scrollToSection(id),
      })),
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: EMAIL,
        keywords: "mail contact",
        icon: Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(EMAIL);
            onNotify("Email copied to clipboard");
          } catch {
            window.location.href = `mailto:${EMAIL}`;
          }
        },
      },
      {
        id: "message",
        group: "Actions",
        label: "Send me a message",
        keywords: "contact form hire",
        icon: MessageSquare,
        run: () => {
          scrollToSection("contact");
          // Wait for the smooth scroll before moving focus into the form
          setTimeout(() => document.getElementById("name")?.focus({ preventScroll: true }), 600);
        },
      },
      {
        id: "resume",
        group: "Actions",
        label: "Download resume",
        hint: "PDF",
        keywords: "cv",
        icon: Download,
        run: () => {
          const a = document.createElement("a");
          a.href = "/resume.pdf";
          a.download = "";
          a.click();
        },
      },
      ...links.map(([label, href, keywords]) => ({
        id: `link-${label}`,
        group: "Links" as const,
        label,
        hint: new URL(href).hostname.replace("www.", ""),
        keywords,
        icon: ArrowUpRight,
        run: () => {
          window.open(href, "_blank", "noopener,noreferrer");
        },
      })),
    ],
    [onNotify]
  );

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return commands;
    return commands.filter((command) => {
      const text = `${command.label} ${command.keywords ?? ""} ${command.group}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    });
  }, [commands, query]);

  // Focus the search box on open, lock page scroll, and hand focus back on close
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    input.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const close = () => {
    setQuery("");
    setActive(0);
    onClose();
  };

  const select = (command: Command | undefined) => {
    if (!command) return;
    close();
    void command.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(results[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      // The search box is the only focus stop while the menu is open
      event.preventDefault();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh] bg-background/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0f0f13]/95 shadow-2xl shadow-black/60"
          >
            <div className="flex items-center gap-3 px-4 border-b border-white/10">
              <Search className="w-4 h-4 text-brand-muted shrink-0" />
              <input
                ref={input}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                placeholder="Search sections, actions and links…"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
                aria-autocomplete="list"
                className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-brand-muted"
              />
              <kbd className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-brand-muted">esc</kbd>
            </div>

            <ul ref={list} id={listId} role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <li className="px-3 py-8 text-center text-sm text-brand-muted">No matches for &ldquo;{query}&rdquo;</li>
              )}
              {results.map((command, index) => {
                const heading = command.group !== results[index - 1]?.group ? command.group : null;
                return (
                  <li key={command.id} role="presentation">
                    {heading && (
                      <p role="presentation" className="px-3 pt-3 pb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand-muted">
                        {heading}
                      </p>
                    )}
                    <div
                      id={`${listId}-${command.id}`}
                      role="option"
                      aria-selected={index === active}
                      data-index={index}
                      onMouseMove={() => setActive(index)}
                      onClick={() => select(command)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer",
                        index === active ? "bg-brand/20 text-white" : "text-foreground/80"
                      )}
                    >
                      <command.icon className={cn("w-4 h-4 shrink-0", index === active ? "text-brand-light" : "text-brand-muted")} />
                      <span className="flex-1 truncate">{command.label}</span>
                      {command.hint && <span className="hidden sm:block font-mono text-[11px] text-brand-muted truncate">{command.hint}</span>}
                      {index === active && <CornerDownLeft className="w-3.5 h-3.5 text-brand-muted shrink-0" />}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-4 px-4 py-2.5 border-t border-white/10 font-mono text-[10px] text-brand-muted">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
              <span className="ml-auto">esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
