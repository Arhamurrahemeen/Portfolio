import { motion } from 'framer-motion'
import { useMagnetic } from '../lib/magnetic'

const LINKS = [
  { label: 'Email', href: 'mailto:arhamurrahemeen@gmail.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/muhammad-arham-rajput' },
  { label: 'GitHub', href: 'https://github.com/Arhamurrahemeen' },
  { label: 'Instagram', href: 'https://www.instagram.com/arham_urrahemeen/' },
]

export function Footer() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-[var(--color-border)] py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <h2 id="contact-heading" className="text-3xl sm:text-4xl font-semibold mb-6">
          Get in touch
        </h2>
        <p className="text-lg text-[var(--color-fg-muted)] max-w-xl mb-8">
          Building something that needs to think for itself? I'd like to hear
          about it.
        </p>
        <ul className="flex flex-wrap gap-6">
          {LINKS.map((link) => (
            <li key={link.label}>
              <FooterLink label={link.label} href={link.href} />
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}

function FooterLink({ label, href }: { label: string; href: string }) {
  const magnetic = useMagnetic()
  return (
    <motion.a
      ref={magnetic.ref}
      href={href}
      data-hitbox
      animate={magnetic.animate}
      transition={magnetic.transition}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      className="text-sm underline underline-offset-4 decoration-[var(--color-border)] hover:decoration-[var(--color-fg)] rounded-[var(--radius-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
    >
      {label}
    </motion.a>
  )
}
