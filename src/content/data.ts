export interface Stat {
  value: string
  label: string
}

export const STATS: Stat[] = [
  { value: '1st', label: 'IOBM Expo 2025' },
  { value: '2nd', label: 'ELXR’26 Runner-Up' },
  { value: 'HM', label: 'Social Nova — Loop' },
  { value: '108', label: 'Techverse participants' },
  { value: '25', label: 'Team led' },
  { value: '3', label: 'Paid engagements' },
]

export interface Project {
  name: string
  description: string
  stack: string[]
  badge: string
  href?: string
}

export const PROJECTS: Project[] = [
  {
    name: 'Loop',
    description:
      'A proactive shield against scams and deepfakes on Android: paste or share a message for a plain red/yellow/green verdict, or trigger a fast hang-up-and-verify flow the moment a call sounds like a cloned voice.',
    stack: ['Kotlin', 'Node.js', 'Groq', 'Gemini API'],
    badge: 'Honorable Mention — Social Nova Hackathon',
  },
  {
    name: 'ZeroBalance',
    description:
      'An end-of-day cash reconciliation co-pilot for bank tellers. A deterministic engine ranks suspect transactions; the LLM only narrates the result, never decides it.',
    stack: ['FastAPI', 'PostgreSQL', 'Qdrant', 'React'],
    badge: 'UBL National Innovation Hackathon',
  },
  {
    name: 'VisionSync',
    description:
      'A Raspberry Pi smart display running as a Linux kiosk, with a Node backend scheduling what it shows.',
    stack: ['Raspberry Pi', 'Node.js', 'MongoDB', 'Cloudinary'],
    badge: '1st place — IOBM Expo 2025',
  },
  {
    name: 'IoT Quadcopter',
    description:
      'An STM32 flight controller built from the firmware up: IMU fusion, ESC and receiver integration, PID tuning until it held a hover.',
    stack: ['STM32', 'Embedded C', 'Cleanflight', 'PID'],
    badge: 'Built and flown',
  },
  {
    name: 'VitalSense',
    description:
      'Contactless heart rate, HRV and stress readings from a plain webcam, using remote photoplethysmography.',
    stack: ['Python', 'MediaPipe', 'FFT', 'Gemini API'],
    badge: 'Publication track',
  },
  {
    name: 'MiniHPC',
    description:
      'A distributed compute cluster across laptops on a LAN — parallel workloads without a datacenter.',
    stack: ['OpenMPI', 'WSL2', 'C'],
    badge: 'University supervised',
  },
  {
    name: 'HSK Bone Care HMS',
    description:
      'A hospital management system covering patient records, admissions and role-based staff access.',
    stack: ['Node.js', 'Express', 'MongoDB'],
    badge: 'Paid contract',
  },
  {
    name: 'Snake in a Box',
    description:
      'Six Docker containers — a FastAPI game server, four bot clients and an nginx spectator view — playing over WebSockets on a LAN.',
    stack: ['Docker Compose', 'FastAPI', 'WebSockets', 'nginx'],
    badge: 'Container deep-dive',
  },
]

export interface Role {
  title: string
  org: string
  period: string
  description: string
}

export const EXPERIENCE: Role[] = [
  {
    title: 'Founder & CEO',
    org: 'OmniteX',
    period: '2026 — present',
    description: 'Building TwinLab, an industrial IoT digital twin and predictive maintenance platform.',
  },
  {
    title: 'Vice President',
    org: 'Society for Computing Engineers, DUET Karachi',
    period: 'Nov 2025 — present',
    description: 'Lead a 25-person executive team across technical, media and events. Ran Techverse 2025 for 108 participants.',
  },
  {
    title: 'Lead Developer, Full Stack',
    org: 'MST Private Limited',
    period: '2025 — 2026',
    description: 'MERN and Gemini API work for banking and enterprise clients. Role ended as the company wound down.',
  },
  {
    title: 'IT & Networking Intern',
    org: 'Pakistan Aeronautical Complex, Kamra',
    period: 'Aug — Oct 2025',
    description: 'Server setup, Active Directory and network security policy at the JF-17 manufacturing facility. Delivered a full network topology design.',
  },
  {
    title: 'Full Stack Developer (contract)',
    org: 'HSK Bone Care',
    period: 'Apr — Jul 2025',
    description: 'Built and delivered their hospital management system end to end.',
  },
]
