export function Avatar({ name, src, size = 38 }: { name: string; src?: string | null; size?: number }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) }
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img className="avatar" src={src} alt="" style={style} />
  return <span className="avatar" aria-hidden="true" style={style}>{name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()}</span>
}
