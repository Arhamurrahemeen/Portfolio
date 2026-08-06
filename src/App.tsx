import { useEffect } from 'react'
import { Nav } from './components/Nav'
import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'
import { TwinLabSection } from './components/TwinLabSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ExperienceSection } from './components/ExperienceSection'
import { SkillsSection } from './components/SkillsSection'
import { Footer } from './components/Footer'
import { ScrollCar } from './components/ScrollCar'
import { initAudio } from './lib/audio'

export default function App() {
  // Attaches the delegated click listener once. No audio can actually sound
  // until the visitor's first press, which is also what unlocks the context.
  useEffect(() => {
    initAudio()
  }, [])

  return (
    // lg:pr-24 reserves the right-edge lane that ScrollCar occupies:
    // its right-5 offset (20px) plus the 56px road, plus a gap.
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)] lg:pr-24">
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
      <ScrollCar />
    </div>
  )
}
