// Single source of truth for the page's section order.
// Read by: Nav (links + active highlight), and — once spec'd — the
// edge-lane car's scroll checkpoints and the audio layer's note index.
// Keep ids in sync with the `id` prop passed to <Section>.
export const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'twinlab', label: 'TwinLab' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'hobbies', label: 'Off the clock' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']
