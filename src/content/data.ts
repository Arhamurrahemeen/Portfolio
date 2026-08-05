export interface Stat {
  value: string
  label: string
}

export const STATS: Stat[] = [
  { value: '1st', label: 'IOBM Expo 2025' },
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
