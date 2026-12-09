import geo from '@/data/geo-lite.json'

const BEADS = ['#FFB400', '#E4256B', '#0F9D76', '#7A2BD6', '#2F3FB5']
const africa = (geo as { logoPath: string }).logoPath

/** Africa centred on (cx, cy) with the given height. */
const place = (cx: number, cy: number, h: number) =>
  `translate(${cx} ${cy}) scale(${h / (geo.bottom - geo.top)}) translate(${-(geo.left + geo.right) / 2} ${-(geo.top + geo.bottom) / 2})`

/** A ring of coloured beads, after East and Southern African beadwork. */
function Beads({ c, r, width }: { c: number; r: number; width: number }) {
  return (
    <g fill="none" strokeWidth={width}>
      {BEADS.map((col, i) => (
        <circle key={col} cx={c} cy={c} r={r} stroke={col} pathLength={360} strokeDasharray="10 50" strokeDashoffset={-12 * i} />
      ))}
    </g>
  )
}

/** The mark: Africa inside a beaded circle. */
export function Mark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="African Prime Academy" fill="none">
      <circle cx="100" cy="100" r="100" fill="#fff" />
      <Beads c={100} r={91} width={14} />
      <circle cx="100" cy="100" r="79" fill="#1A2370" />
      <circle cx="100" cy="100" r="72" stroke="#FFB400" strokeWidth="2.5" />
      <path d={africa} transform={place(100, 100, 118)} fill="#FFB400" />
    </svg>
  )
}

/** The seal: the mark with the full name written around it. For large uses such as the certificate and footer. */
export function Seal({ size = 150 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 260 260" role="img" aria-label="African Prime Academy" fill="none">
      <circle cx="130" cy="130" r="130" fill="#fff" />
      <Beads c={130} r={122} width={12} />
      <circle cx="130" cy="130" r="113" fill="#1A2370" />
      <circle cx="130" cy="130" r="77" stroke="#FFB400" strokeWidth="2.5" />
      <path d={africa} transform={place(130, 130, 116)} fill="#FFB400" />
      <defs>
        <path id="seal-top" d="M 40 130 A 90 90 0 0 1 220 130" />
        <path id="seal-bottom" d="M 26 130 A 104 104 0 0 0 234 130" />
      </defs>
      <g fill="#fff" style={{ fontFamily: 'var(--f-display)', fontWeight: 800, fontSize: 22, letterSpacing: 2.5 }}>
        <text><textPath href="#seal-top" startOffset="50%" textAnchor="middle">AFRICAN PRIME</textPath></text>
        <text><textPath href="#seal-bottom" startOffset="50%" textAnchor="middle">ACADEMY</textPath></text>
      </g>
      <circle cx="35" cy="130" r="5" fill="#FFB400" />
      <circle cx="225" cy="130" r="5" fill="#FFB400" />
    </svg>
  )
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`logo${dark ? ' logo-dark' : ''}`}>
      <Mark size={46} />
      <span className="logo-words">
        <span className="logo-main">African Prime</span>
        <span className="logo-sub">Academy</span>
      </span>
    </span>
  )
}
