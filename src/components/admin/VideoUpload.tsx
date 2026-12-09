'use client'
import { useEffect, useRef, useState } from 'react'

type Status = { id: string; name: string; status: string; error: string | null; duration: number | null; height: number | null }
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Uploads a lesson video to our own server in 5 MB pieces, then follows the encoding until it is ready. */
export function VideoUpload({ value, onChange, onDuration }: { value: string; onChange: (id: string) => void; onDuration: (minutes: number) => void }) {
  const [st, setSt] = useState<Status | null>(null)
  const [pct, setPct] = useState<number | null>(null)
  const [err, setErr] = useState('')
  const cancel = useRef(false)
  const reported = useRef('')

  useEffect(() => {
    if (!value || pct !== null) return
    let live = true
    const poll = async () => {
      const r = await fetch(`/api/admin/videos/${value}`, { cache: 'no-store' })
      const j = await r.json()
      if (!live) return
      if (j.error) { setSt(null); setErr(j.error); return }
      setSt(j)
      if (j.status === 'ready' && j.duration && reported.current !== j.id) { reported.current = j.id; onDuration(Math.max(1, Math.ceil(j.duration / 60))) }
      if (j.status === 'queued' || j.status === 'processing') setTimeout(poll, 3000)
    }
    void poll()
    return () => { live = false }
  }, [value, pct]) // eslint-disable-line react-hooks/exhaustive-deps

  const upload = async (file: File) => {
    setErr(''); cancel.current = false; setPct(0)
    try {
      const init = await fetch('/api/admin/videos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: file.name, size: file.size }) }).then((r) => r.json())
      if (init.error) throw new Error(init.error)
      const total = Math.ceil(file.size / init.chunk)
      for (let n = 0; n < total; n++) {
        if (cancel.current) throw new Error('Upload cancelled.')
        const piece = file.slice(n * init.chunk, (n + 1) * init.chunk)
        let ok = false, last = ''
        for (let attempt = 0; attempt < 4 && !ok; attempt++) {
          try {
            const r = await fetch(`/api/admin/videos/${init.id}/chunk?n=${n}`, { method: 'PUT', body: piece })
            if (r.ok) ok = true
            else last = (await r.json().catch(() => ({}))).error ?? `Server said ${r.status}`
          } catch { last = 'Connection lost.' }
          if (!ok) await new Promise((res) => setTimeout(res, 1500 * (attempt + 1)))
        }
        if (!ok) throw new Error(`${last} The upload stopped at ${Math.round((n / total) * 100)}%. Choose the file again to retry.`)
        setPct(Math.round(((n + 1) / total) * 100))
      }
      const done = await fetch(`/api/admin/videos/${init.id}/complete`, { method: 'POST' }).then((r) => r.json())
      if (done.error) throw new Error(done.error)
      onChange(init.id)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setPct(null)
    }
  }

  const label = pct !== null ? `Uploading… ${pct}%` : !st ? '' : st.status === 'ready' ? `Ready${st.duration ? ` · ${fmt(st.duration)}` : ''}${st.height ? ` · up to ${st.height}p` : ''} · ${st.name}` : st.status === 'failed' ? `Could not process: ${st.error}` : st.status === 'uploading' ? 'Upload was not finished. Choose the file again.' : 'Processing the video. You can leave this page; it keeps going.'
  return (
    <div className="vup">
      <label className="btn btn-ghost">
        {value ? 'Replace video' : 'Upload video'}
        <input type="file" accept="video/*,.mkv" className="sr-only" disabled={pct !== null} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void upload(f) }} />
      </label>
      {pct !== null && <><span className="vup-bar"><i style={{ width: `${pct}%` }} /></span><button type="button" onClick={() => { cancel.current = true }}>Cancel</button></>}
      {label && <small className={st?.status === 'failed' ? 'vup-bad' : ''}>{label}</small>}
      {err && <small className="vup-bad" role="alert">{err}</small>}
    </div>
  )
}
