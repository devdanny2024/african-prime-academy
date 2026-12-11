'use client'
import { useEffect, useRef, useState } from 'react'

type GIS = { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } }

/** Google's own sign-in button. Renders nothing until GOOGLE_CLIENT_ID is set on the server. */
export function GoogleButton({ signup, onCredential }: { signup: boolean; onCredential: (credential: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [clientId, setClientId] = useState<string | null>(null)
  const cb = useRef(onCredential)
  cb.current = onCredential

  useEffect(() => { fetch('/api/auth/google').then((r) => r.json()).then((j) => setClientId(j.clientId ?? null)).catch(() => {}) }, [])
  useEffect(() => {
    if (!clientId || !box.current) return
    const draw = () => {
      const g = (window as unknown as { google?: GIS }).google
      if (!g || !box.current) return
      g.accounts.id.initialize({ client_id: clientId, callback: (r: { credential: string }) => cb.current(r.credential) })
      g.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', shape: 'pill', text: signup ? 'signup_with' : 'continue_with', width: Math.min(360, box.current.offsetWidth || 360) })
    }
    if ((window as unknown as { google?: GIS }).google) return draw()
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = draw
    document.head.appendChild(s)
  }, [clientId, signup])

  if (!clientId) return null
  return (
    <>
      <div ref={box} className="gsi" />
      <p className="or"><span>or use your email</span></p>
    </>
  )
}
