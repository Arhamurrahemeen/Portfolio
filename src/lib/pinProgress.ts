/**
 * Progress (0..1) through a pinned section's scroll budget.
 *
 * outerTop: the pinned wrapper's getBoundingClientRect().top (negative once
 * scrolled past its start). outerHeight/viewportHeight: the wrapper's total
 * height and the viewport height — the scrollable "budget" is their
 * difference. A section no taller than the viewport has no budget to scroll
 * through, so it reports fully progressed rather than dividing by zero.
 */
export function pinProgress(outerTop: number, outerHeight: number, viewportHeight: number): number {
  const budget = outerHeight - viewportHeight
  if (budget <= 0) return 1
  return Math.min(1, Math.max(0, -outerTop / budget))
}
