import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'

export default function App() {
  return (
    <main className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <HeroSection />
      <AboutSection />
    </main>
  )
}
