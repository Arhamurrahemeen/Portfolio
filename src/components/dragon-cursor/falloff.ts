export interface FalloffOptions {
  radius: number
  strength: number
}

export function falloff(distance: number, { radius, strength }: FalloffOptions): number {
  if (distance >= radius) return 0
  if (distance <= 0) return strength
  return strength * (1 - distance / radius)
}
