import { ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { ContributionExplorer } from "@/components/github/ContributionExplorer";
import { getContributions, GITHUB_USERNAME } from "@/lib/github";

export async function GitHubActivity() {
  const years = await getContributions();
  if (!years?.length) return null;

  return (
    <section id="activity" className="py-24 px-6 relative">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-x-6">
          <SectionHeading
            eyebrow="// 07 · commit history"
            title={<>A year of shipping, in <span className="text-accent">3D</span></>}
            description="Every GitHub contribution I've made, one bar per day. Taller and brighter means a busier day."
          />
          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-12 inline-flex items-center gap-1.5 font-mono text-sm text-brand-muted hover:text-white transition-colors"
          >
            github.com/{GITHUB_USERNAME}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <ContributionExplorer years={years} username={GITHUB_USERNAME} />
      </div>
    </section>
  );
}
