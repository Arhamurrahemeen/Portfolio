import { describe, expect, it } from 'vitest'
import { falloff } from './falloff'

describe('falloff', () => {
  const options = { radius: 80, strength: 24 }

  it('returns full strength at distance 0', () => {
    expect(falloff(0, options)).toBe(24)
  })

  it('returns 0 at the radius edge', () => {
    expect(falloff(80, options)).toBe(0)
  })

  it('returns 0 beyond the radius', () => {
    expect(falloff(120, options)).toBe(0)
  })

  it('decreases monotonically between 0 and the radius', () => {
    const near = falloff(20, options)
    const mid = falloff(40, options)
    const far = falloff(60, options)
    expect(near).toBeGreaterThan(mid)
    expect(mid).toBeGreaterThan(far)
  })
})
