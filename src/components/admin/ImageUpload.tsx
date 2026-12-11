'use client'
import { useState } from 'react'

/** Picks an image, uploads it, and hands back the stored name. Shows a preview of the current one. */
export function ImageUpload({ value, onChange, round = false, hint }: { value: string | null | undefined; onChange: (name: string | null) => void; round?: boolean; hint?: string }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const pick = async (f: File) => {
    setErr('')
    if (f.size > 4 * 1024 * 1024) return setErr('Images must be under 4 MB.')
    setBusy(true)
    try {
      const j = await fetch('/api/admin/images', { method: 'POST', body: f }).then((r) => r.json())
      if (j.error) throw new Error(j.error)
      onChange(j.name)
    } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="img-up">
      {value ? <img src={`/api/img/${value}`} alt="" className={round ? 'img-up-round' : 'img-up-wide'} /> : <span className={`img-up-empty ${round ? 'img-up-round' : 'img-up-wide'}`}>No image</span>}
      <div>
        <label className="btn btn-ghost">{busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void pick(f) }} />
        </label>
        {value && <button type="button" className="img-up-rm" onClick={() => onChange(null)}>Remove</button>}
        {hint && <small>{hint}</small>}
        {err && <small className="vup-bad" role="alert">{err}</small>}
      </div>
    </div>
  )
}
