import { afterEach, describe, expect, it, vi } from 'vitest'

// audio.ts reads localStorage once at module load, so each case has to stub
// storage first and then import a fresh copy of the module.
async function loadWith(stored: string | null) {
  const store = new Map<string, string>()
  if (stored !== null) store.set('portfolio:sound-muted', stored)
  vi.resetModules()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
  return { module: await import('./audio'), store }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('mute state', () => {
  it('starts muted for a visitor who has never chosen', async () => {
    const { module } = await loadWith(null)
    expect(module.isMuted()).toBe(true)
    expect(module.hasChosen()).toBe(false)
  })

  it('stays unmuted for a returning visitor who turned sound on', async () => {
    const { module } = await loadWith('0')
    expect(module.isMuted()).toBe(false)
    expect(module.hasChosen()).toBe(true)
  })

  it('stays muted for a returning visitor who turned sound off', async () => {
    const { module } = await loadWith('1')
    expect(module.isMuted()).toBe(true)
    expect(module.hasChosen()).toBe(true)
  })

  it('treats an unreadable store as a visitor who has never chosen', async () => {
    vi.resetModules()
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('private mode')
      },
      setItem: () => {
        throw new Error('private mode')
      },
    })
    const module = await import('./audio')
    expect(module.isMuted()).toBe(true)
    expect(module.hasChosen()).toBe(false)
    // The in-memory flag still has to work when persistence does not.
    expect(() => module.setMuted(false)).not.toThrow()
    expect(module.isMuted()).toBe(false)
  })

  it('persists a choice so the next visit skips the prompt', async () => {
    const { module, store } = await loadWith(null)
    module.setMuted(false)
    expect(module.isMuted()).toBe(false)
    expect(store.get('portfolio:sound-muted')).toBe('0')

    const next = await loadWith(store.get('portfolio:sound-muted') ?? null)
    expect(next.module.isMuted()).toBe(false)
    expect(next.module.hasChosen()).toBe(true)
  })
})
