import { useEffect } from 'react'
import { Nav } from './components/Nav'
import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'
import { TwinLabSection } from './components/TwinLabSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ExperienceSection } from './components/ExperienceSection'
import { SkillsSection } from './components/SkillsSection'
import { OffTheClockSection } from './components/OffTheClockSection'
import { FieldNotesSection } from './components/FieldNotesSection'
import { Footer } from './components/Footer'
import { CustomCursor } from './components/CustomCursor'
import { HitboxLayer } from './components/HitboxLayer'
import { initAudio } from './lib/audio'
import { initPointer } from './lib/pointer'

export default function App() {
  useEffect(() => {
    initAudio()
    initPointer()
  }, [])

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <Nav />
      <main>
        <HeroSection />
        <AboutSection />
        <TwinLabSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
        <FieldNotesSection />
        <OffTheClockSection />
      </main>
      <Footer />
      <CustomCursor />
      <HitboxLayer />
    </div>
  )
}
