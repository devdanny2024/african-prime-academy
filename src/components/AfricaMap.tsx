'use client'
import { useMemo } from 'react'
import geo from '@/data/geo-lite.json'
import { categories } from '@/data/courses'

type Dot = [number, number, number, number]
const dots = geo.dots as Dot[]
const regionIds = geo.order as string[]

/**
 * Africa as a field of dots.
 * Each region is a course category. Hover or focus a region to light it up.
 */
export function AfricaMap({
  active,
  onActive,
  onPick,
  counts,
  interactive = true,
}: {
  interactive?: boolean
  active: string | null // region id
  onActive: (r: string | null) => void
  onPick: (r: string) => void
  counts: Record<string, number>
}) {
  const mx = geo.meridianX
  const groups = useMemo(() => {
    return regionIds.map((r, i) => {
      const pts = dots.filter((d) => d[2] === i)
      const cx = pts.reduce((a, d) => a + d[0], 0) / pts.length
      const cy = pts.reduce((a, d) => a + d[1], 0) / pts.length
      return { id: r, pts, cx, cy }
    })
  }, [])

  return (
    <svg className={`map${interactive ? '' : ' map-still'}`} viewBox={`60 -10 520 710`} role={interactive ? 'group' : 'img'} aria-label={interactive ? 'Map of Africa. Each region is a course category.' : 'Map of Africa'}>
      {groups.map((g) => {
        const c = categories.find((x) => x.region === g.id)!
        const on = active === g.id
        const dim = active !== null && !on
        return (
          <g
            key={g.id}
            className={`region${on ? ' is-on' : ''}${dim ? ' is-dim' : ''}`}
            style={{ ['--rc' as string]: c.color }}
            onMouseEnter={() => onActive(g.id)}
            onMouseLeave={() => onActive(null)}
            onClick={() => onPick(g.id)}
          >
            {g.pts.map((d, i) => (
              <circle key={i} cx={d[0]} cy={d[1]} r={3.1} className="dot" style={{ ['--d' as string]: Math.round(Math.abs(d[0] - mx) * 3 + d[1] * 0.4) }} />
            ))}
          </g>
        )
      })}
      {interactive && groups.map((g) => {
        const c = categories.find((x) => x.region === g.id)!
        const on = active === g.id
        return (
          <g
            key={g.id + 'pin'}
            className={`pin${on ? ' is-on' : ''}`}
            transform={`translate(${g.cx} ${g.cy})`}
            tabIndex={0}
            role="button"
            aria-label={`${c.name}: ${counts[c.id] ?? 0} courses`}
            onFocus={() => onActive(g.id)}
            onBlur={() => onActive(null)}
            onMouseEnter={() => onActive(g.id)}
            onMouseLeave={() => onActive(null)}
            onClick={() => onPick(g.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick(g.id)}
          >
            <circle r="24" className="pin-bg" style={{ ['--rc' as string]: c.color }} />
            <text className="pin-n" textAnchor="middle" dy="8">{counts[c.id] ?? 0}</text>
          </g>
        )
      })}
    </svg>
  )
}
