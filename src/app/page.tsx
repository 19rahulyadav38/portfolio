import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { ShipLog } from "@/components/ShipLog";
import { Impact } from "@/components/Impact";
import { Stack } from "@/components/Stack";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { Projects } from "@/components/Projects";
import { Contact } from "@/components/Contact";
import { CaseStudy } from "@/components/CaseStudy";
import { ClientWork } from "@/components/ClientWork";
import { GitHubActivity } from "@/components/GitHubActivity";
import { AtAGlance } from "@/components/AtAGlance";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-background text-foreground antialiased selection:bg-brand selection:text-white">
        <Hero />
        <ShipLog />
        <AtAGlance />
        <Impact />
        <ExperienceTimeline />
        <CaseStudy />
        <ClientWork />
        <Stack />
        <Projects />
        <GitHubActivity />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
