import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { BentoCard } from "@/components/bento/BentoCard";
import { ReleaseLoop } from "@/components/bento/ReleaseLoop";
import { StackTicker } from "@/components/bento/StackTicker";
import { ToolDock } from "@/components/bento/ToolDock";
import { WorldClock } from "@/components/bento/WorldClock";

export function AtAGlance() {
  return (
    <section id="glance" className="py-24 px-6 relative overflow-x-clip">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          eyebrow="// 00 · at a glance"
          title={<>How I work, in one <span className="text-accent">screen</span></>}
          description="The loop I run on every release, what I build with, and where I am right now."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <BentoCard eyebrow="How I work" title="Build, ship, measure, fix. Then repeat." className="md:col-span-2 min-h-[300px]">
            <ReleaseLoop />
          </BentoCard>

          <BentoCard eyebrow="Now" title="Lead Product Engineer at Astro Arun Pandit">
            <p className="mt-3 text-sm text-brand-muted leading-relaxed">
              Building Horocosmo: live astrology consultations over chat and voice, with a customer app and an
              astrologer app that stay in sync.
            </p>
            <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-signal/30 bg-signal/5 px-3 py-1 font-mono text-[11px] text-signal">
                <span className="relative flex w-1.5 h-1.5">
                  <span className="absolute inset-0 rounded-full bg-signal motion-safe:animate-ping" />
                  <span className="relative w-1.5 h-1.5 rounded-full bg-signal" />
                </span>
                shipping
              </span>
              <a href="#case-study" className="group inline-flex items-center gap-1.5 text-sm text-brand-muted hover:text-white transition-colors">
                Read the case study
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </BentoCard>

          <BentoCard eyebrow="Daily drivers" title="What I build with">
            <StackTicker />
          </BentoCard>

          <BentoCard eyebrow="Local time" title="Noida, India · UTC+5:30">
            <WorldClock />
          </BentoCard>

          <BentoCard eyebrow="Workstation" title="Tools on my dock" className="md:col-span-2 lg:col-span-1">
            <ToolDock />
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
