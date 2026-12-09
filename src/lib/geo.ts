import countries from '@/data/geo-countries.json'

export type Thumb = { d: string; vb: string }

const cache = new Map<string, Thumb | null>()

/** Server-side: the outline of a country and a tight viewBox around it. */
export function countryThumb(name: string): Thumb | null {
  if (cache.has(name)) return cache.get(name)!
  const c = (countries.countries as { name: string; d: string }[]).find((x) => x.name === name)
  if (!c) {
    cache.set(name, null)
    return null
  }
  const nums = [...c.d.matchAll(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g)].map((m) => [parseFloat(m[1]), parseFloat(m[2])])
  const xs = nums.map((n) => n[0])
  const ys = nums.map((n) => n[1])
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  const w = maxX - minX, h = maxY - minY
  const side = Math.max(w, h) * 1.12
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2
  const t = { d: c.d, vb: `${(cx - side / 2).toFixed(1)} ${(cy - side / 2).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}` }
  cache.set(name, t)
  return t
}
