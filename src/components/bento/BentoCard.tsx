import { cn } from "@/lib/utils";

export function BentoCard({
  eyebrow,
  title,
  className,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={cn(
        "glass-panel relative min-w-0 flex flex-col p-6 hover:border-brand/40 transition-colors",
        className
      )}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-muted">{eyebrow}</p>
      <h3 className="mt-2 text-lg md:text-xl font-semibold tracking-tight leading-snug">{title}</h3>
      {children}
    </article>
  );
}
