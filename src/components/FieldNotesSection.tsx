import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import pacKamra from '../assets/pac-kamra.jpg'
import arduinoWorkshop from '../assets/arduino-workshop.jpg'
import lineFollowerRobot from '../assets/line-follower-robot.jpg'
import robosoccer from '../assets/robosoccer.jpg'
import drone from '../assets/drone.jpg'
import battleOfBands from '../assets/battle-of-bands.jpg'
import ublHackathon from '../assets/ubl-hackathon.jpg'
import twinlabElxr from '../assets/twinlab-elxr.jpeg'
import twinlabShield from '../assets/twinlab-shield.jpg'

const RECEIPTS = [
  { src: pacKamra, title: 'PAC Kamra Internship', caption: 'IT & Networking, Aug–Oct 2025' },
  { src: arduinoWorkshop, title: 'Arduino Workshop', caption: 'Ran a hands-on session on microcontroller basics' },
  { src: lineFollowerRobot, title: 'Line Follower Robot', caption: 'Built on an Arduino Uno with IR sensors' },
  { src: robosoccer, title: 'RoboSoccer', caption: 'Competition robot, built with the team' },
  { src: drone, title: 'IoT Quadcopter', caption: 'STM32 flight controller, built and flown' },
  { src: battleOfBands, title: 'Battle of the Bands', caption: 'Playing lead guitar with Firaaq' },
  { src: ublHackathon, title: 'UBL National Innovation Hackathon', caption: 'National Incubation Center, Karachi' },
  { src: twinlabElxr, title: 'ELXR Hackathon 2026', caption: 'Second Runner-Up, with TwinLab' },
  { src: twinlabShield, title: 'ELXR Hackathon 2026', caption: 'The trophy' },
]

export function FieldNotesSection() {
  return (
    <Section id="field-notes" title="Some receipts" eyebrow="Field notes">
      <div className="filmstrip-scroll flex gap-5 overflow-x-auto snap-x snap-proximity pb-4 -mx-6 px-6">
        {RECEIPTS.map(({ src, title, caption }, index) => (
          <motion.figure
            key={`${title}-${index}`}
            variants={fadeUp}
            className="w-[250px] shrink-0 snap-start"
          >
            <img
              src={src}
              alt={title}
              loading="lazy"
              className="w-full aspect-[4/5] object-cover rounded-[var(--radius-lg)] border border-[var(--color-border)]"
            />
            <figcaption className="mt-2">
              <p className="font-semibold text-[15px]">{title}</p>
              <p className="text-[13px] text-[var(--color-fg-muted)]">{caption}</p>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </Section>
  )
}
