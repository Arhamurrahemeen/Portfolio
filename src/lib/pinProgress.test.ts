import { describe, expect, it } from 'vitest'
import { pinProgress } from './pinProgress'

describe('pinProgress', () => {
  it('is 0 before the pin starts', () => {
    expect(pinProgress(100, 2200, 1000)).toBe(0)
  })

  it('is 0 exactly at the pin start', () => {
    expect(pinProgress(0, 2200, 1000)).toBe(0)
  })

  it('is a proportional value mid-scroll', () => {
    // budget = 2200 - 1000 = 1200; outerTop = -600 -> 600 / 1200 = 0.5
    expect(pinProgress(-600, 2200, 1000)).toBe(0.5)
  })

  it('is 1 at the end of the pin budget', () => {
    expect(pinProgress(-1200, 2200, 1000)).toBe(1)
  })

  it('clamps past the end of the budget', () => {
    expect(pinProgress(-5000, 2200, 1000)).toBe(1)
  })

  it('returns 1 when the section is not taller than the viewport', () => {
    expect(pinProgress(-50, 900, 1000)).toBe(1)
  })
})
