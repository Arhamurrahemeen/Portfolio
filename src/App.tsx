import { Nav } from './components/Nav'
import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'
import { TwinLabSection } from './components/TwinLabSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ExperienceSection } from './components/ExperienceSection'
import { SkillsSection } from './components/SkillsSection'
import { Footer } from './components/Footer'

export default function App() {
  return (
    // lg:pr-14 reserves the right-edge lane for the scroll-following car
    // (separate spec) so it will never overlap content when it lands.
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)] lg:pr-14">
      <Nav />
      <main>
        <HeroSection />
        <AboutSection />
        <TwinLabSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
      </main>
      <Footer />
    </div>
  )
}
