export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

export function within(a, b, dist) {
  return Math.abs(a.x - b.x) <= dist && Math.abs(a.y - b.y) <= dist
}
