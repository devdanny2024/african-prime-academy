import 'server-only'
import { all, run, tx } from './db'
import { certDefaults, type CertDesign } from '@/data/certificate'

export function getCertDesign(): CertDesign {
  const saved = Object.fromEntries(all<{ key: string; value: string }>("SELECT key,value FROM settings WHERE key LIKE 'cert.%'").map((r) => [r.key.slice(5), r.value]))
  return { ...certDefaults, ...saved }
}

export function saveCertDesign(d: Record<string, unknown>) {
  tx(() => (Object.keys(certDefaults) as (keyof CertDesign)[]).forEach((k) => {
    if (typeof d[k] === 'string') run('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', `cert.${k}`, (d[k] as string).trim().slice(0, 200))
  }))
}
