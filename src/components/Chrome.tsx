'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Logo, Seal } from './Logo'
import { Avatar } from './Avatar'
import { actions, useStore } from '@/lib/store'
import { CONTACT_EMAIL, socials, SUPPORT_EMAIL, WHATSAPP_NUMBER, WHATSAPP_URL } from '@/data/site'

const links: [string, string][] = [
  ['/courses', 'Courses'],
  ['/bundles', 'Bundles'],
  ['/verify', 'Verify a certificate'],
  ['/faq', 'FAQ'],
  ['/about', 'About Us'],
  ['/contact', 'Contact Us'],
]

export function Header() {
  const s = useStore()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  if (path.startsWith('/learn') || path.startsWith('/admin')) return null
  const search = (
    <form action="/courses" className="hdr-search" role="search">
      <input name="q" type="search" placeholder="Search for a course" aria-label="Search for a course" />
      <button aria-label="Search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </button>
    </form>
  )
  return (
    <header className="hdr">
      <div className="hdr-in">
        <Link href="/" className="hdr-logo" aria-label="African Prime Academy home">
          <Logo />
        </Link>
        {search}
        <nav className="hdr-nav" aria-label="Main">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <div className="hdr-user">
          {s.user ? (
            <>
              {s.user.role === 'admin' && <Link href="/admin" className="btn btn-ink">Admin</Link>}
              <Link href="/dashboard" className="btn btn-ghost">My learning</Link>
              <Link href="/profile" aria-label="My profile" title="My profile"><Avatar name={s.user.name} src={s.user.avatar} size={40} /></Link>
              <button className="link-btn" onClick={() => void actions.signOut()}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="link-btn">Log in</Link>
              <Link href="/login?mode=signup" className="btn btn-gold">Sign up</Link>
            </>
          )}
        </div>
        <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((x) => !x)}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="menu" className="menu" aria-label="Menu" onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
          {search}
          {s.user && (
            <Link href="/profile" className="menu-who"><Avatar name={s.user.name} src={s.user.avatar} size={40} /><span>{s.user.name}<small>View profile</small></span></Link>
          )}
          <Link href="/">Home</Link>
          {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          {s.user ? (
            <>
              <Link href="/dashboard">My learning</Link>
              <Link href="/dashboard#certificates">My certificates</Link>
              {s.user.role === 'admin' && <Link href="/admin">Admin</Link>}
              <button onClick={() => { setOpen(false); void actions.signOut() }}>Sign out</button>
            </>
          ) : (
            <div className="menu-auth">
              <Link href="/login" className="btn btn-ghost">Log in</Link>
              <Link href="/login?mode=signup" className="btn btn-gold">Sign up</Link>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  const path = usePathname()
  if (path.startsWith('/learn') || path.startsWith('/admin')) return null
  return (
    <footer className="ftr">
      <div className="ftr-in">
        <div className="ftr-brand">
          <Seal size={128} />
          <p>Practical digital and professional skills. One payment, lifetime access.</p>
        </div>
        <div>
          <h4>Learn</h4>
          <Link href="/courses">All courses</Link>
          <Link href="/bundles">Course bundles</Link>
          <Link href="/dashboard">My learning</Link>
          <Link href="/verify">Verify a certificate</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/privacy">Privacy policy</Link>
        </div>
        <div>
          <h4>Contact us</h4>
          <a href={`mailto:${SUPPORT_EMAIL}`}><small>Support</small>{SUPPORT_EMAIL}</a>
          <a href={`mailto:${CONTACT_EMAIL}`}><small>General and teaching enquiries</small>{CONTACT_EMAIL}</a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><small>WhatsApp</small>{WHATSAPP_NUMBER}</a>
        </div>
        <div>
          <h4>Follow us</h4>
          <div className="ftr-social">
            {socials.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer">{name}</a>)}
          </div>
        </div>
      </div>
      <p className="ftr-copy">© 2026 African Prime Academy · www.africanprimeacademy.com · <Link href="/brand">Brand guideline</Link></p>
    </footer>
  )
}
