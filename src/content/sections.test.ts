import { describe, expect, it } from 'vitest'
import { SECTIONS } from './sections'

describe('SECTIONS', () => {
  it('has unique ids', () => {
    const ids = SECTIONS.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has no empty ids or labels', () => {
    for (const section of SECTIONS) {
      expect(section.id.trim()).not.toBe('')
      expect(section.label.trim()).not.toBe('')
    }
  })

  it('starts at hero', () => {
    expect(SECTIONS[0].id).toBe('hero')
  })
})
