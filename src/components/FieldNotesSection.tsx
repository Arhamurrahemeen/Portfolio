import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import pacKamra from '../assets/pac-kamra.jpg?w=250;500;750&format=webp;jpg&as=picture'
import arduinoWorkshop from '../assets/arduino-workshop.jpg?w=250;500;750&format=webp;jpg&as=picture'
import lineFollowerRobot from '../assets/line-follower-robot.jpg?w=250;500;750&format=webp;jpg&as=picture'
import robosoccer from '../assets/robosoccer.jpg?w=250;500;750&format=webp;jpg&as=picture'
import drone from '../assets/drone.jpg?w=250;500;750&format=webp;jpg&as=picture'
import battleOfBands from '../assets/battle-of-bands.jpg?w=250;500;750&format=webp;jpg&as=picture'
import ublHackathon from '../assets/ubl-hackathon.jpg?w=250;500;750&format=webp;jpg&as=picture'
import twinlabElxr from '../assets/twinlab-elxr.jpeg?w=250;500;750&format=webp;jpg&as=picture'
import twinlabShield from '../assets/twinlab-shield.jpg?w=250;500;750&format=webp;jpg&as=picture'
import excellenceAward from '../assets/excellence-award.jpg?w=250;500;750&format=webp;jpg&as=picture'

const RECEIPTS = [
  { picture: pacKamra, title: 'PAC Kamra Internship', caption: 'IT & Networking, Aug–Oct 2025' },
  { picture: arduinoWorkshop, title: 'Arduino Workshop', caption: 'Ran a hands-on session on microcontroller basics' },
  { picture: lineFollowerRobot, title: 'Line Follower Robot', caption: 'Built on an Arduino Uno with IR sensors' },
  { picture: robosoccer, title: 'RoboSoccer', caption: 'Competition robot, built with the team' },
  { picture: drone, title: 'IoT Quadcopter', caption: 'STM32 flight controller, built and flown' },
  { picture: battleOfBands, title: 'Battle of the Bands', caption: 'Playing lead guitar with Firaaq' },
  { picture: ublHackathon, title: 'UBL National Innovation Hackathon', caption: 'National Incubation Center, Karachi' },
  { picture: twinlabElxr, title: 'ELXR Hackathon 2026', caption: 'Second Runner-Up, with TwinLab' },
  { picture: twinlabShield, title: 'ELXR Hackathon 2026', caption: 'The trophy' },
  {
    picture: excellenceAward,
    title: 'Excellence Award — Best Performance Student',
    caption: 'Salaam Karachi x DUET, presented by the KMC Directory',
  },
]

export function FieldNotesSection() {
  return (
    <Section id="field-notes" title="Some receipts" eyebrow="Field notes">
      <div className="filmstrip-scroll flex gap-5 overflow-x-auto snap-x snap-proximity pb-4 -mx-6 px-6">
        {RECEIPTS.map(({ picture, title, caption }, index) => (
          <motion.figure
            key={`${title}-${index}`}
            variants={fadeUp}
            className="w-[250px] shrink-0 snap-start"
          >
            <picture>
              <source type="image/webp" srcSet={picture.sources.webp} sizes="250px" />
              <img
                src={picture.img.src}
                alt={title}
                loading="lazy"
                className="w-full aspect-[4/5] object-cover rounded-[var(--radius-lg)] border border-[var(--color-border)]"
              />
            </picture>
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
