import { DragonCursorText } from './dragon-cursor/DragonCursorText'

const ABOUT_TEXT =
  'I build interfaces that move the way good writing reads: with rhythm, restraint, and a reason for every beat. This section is where that shows up first.'

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-2xl px-6 py-24">
      <h2 className="text-3xl font-semibold mb-6">About</h2>
      <DragonCursorText text={ABOUT_TEXT} />
    </section>
  )
}
