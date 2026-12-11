import 'server-only'
import { spawn } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { all, get, run, VIDEO_DIR } from './db'
import { isEnrolled } from './queries'

export const CHUNK = 5 * 1024 * 1024 // stays under the 10 MB request limit at the proxy
export const MAX_BYTES = 4 * 1024 ** 3
const FFMPEG = process.env.FFMPEG_BIN ?? 'ffmpeg'
const FFPROBE = process.env.FFPROBE_BIN ?? 'ffprobe'
const ENV = { ...process.env, PATH: `${process.env.PATH ?? ''}:/opt/homebrew/bin:/usr/local/bin` }

export const dirOf = (id: string) => path.join(VIDEO_DIR, id)
export const isVideoId = (s: string) => /^[a-f0-9]{20}$/.test(s)
export const newVideoId = () => crypto.randomBytes(10).toString('hex')

export type VideoRow = { id: string; name: string; size: number; chunk: number; done: number; status: string; error: string | null; duration: number | null; height: number | null }

function exec(cmd: string, args: string[], opts: { nice?: boolean } = {}): Promise<{ code: number; out: string; err: string }> {
  return new Promise((resolve) => {
    const [bin, a] = opts.nice ? ['nice', ['-n', '15', cmd, ...args]] : [cmd, args]
    const p = spawn(bin, a as string[], { env: ENV })
    let out = '', err = ''
    p.stdout.on('data', (d) => { out += d; if (out.length > 1e6) out = out.slice(-5e5) })
    p.stderr.on('data', (d) => { err += d; if (err.length > 1e6) err = err.slice(-5e5) })
    p.on('error', (e) => resolve({ code: -1, out, err: String(e) }))
    p.on('close', (code) => resolve({ code: code ?? -1, out, err }))
  })
}

export async function ffmpegAvailable(): Promise<boolean> {
  return (await exec(FFMPEG, ['-version'])).code === 0
}

async function encode(v: VideoRow) {
  const dir = dirOf(v.id)
  const src = path.join(dir, 'original.bin')
  const probe = await exec(FFPROBE, ['-v', 'error', '-show_entries', 'stream=codec_type,height:format=duration', '-of', 'json', src])
  if (probe.code !== 0) throw new Error('This file is not a video we can read.')
  const info = JSON.parse(probe.out) as { streams: { codec_type: string; height?: number }[]; format: { duration?: string } }
  const vs = info.streams.find((s) => s.codec_type === 'video')
  if (!vs?.height) throw new Error('No picture found in this file.')
  const hasAudio = info.streams.some((s) => s.codec_type === 'audio')
  const duration = Math.round(Number(info.format.duration) || 0)
  const even = (n: number) => n - (n % 2)
  // Full HD when the upload is Full HD; never upscale.
  const heights = [...new Set([360, 720, 1080].map((h) => even(Math.min(h, vs.height!))))].filter((h) => h >= 2)

  const out = path.join(dir, 'hls')
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  // Encrypted segments: the key is only ever served to learners who own the course.
  const keyFile = path.join(dir, 'key.bin')
  if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(16), { mode: 0o600 })
  const keyInfo = path.join(dir, 'keyinfo.txt')
  fs.writeFileSync(keyInfo, `/api/video/${v.id}/key\n${keyFile}\n${crypto.randomBytes(16).toString('hex')}\n`)

  const n = heights.length
  const graph = n === 1 ? `[0:v]scale=-2:${heights[0]}[v0]` : `[0:v]split=${n}${heights.map((_, i) => `[s${i}]`).join('')};${heights.map((h, i) => `[s${i}]scale=-2:${h}[v${i}]`).join(';')}`
  const args = ['-y', '-i', src, '-filter_complex', graph]
  heights.forEach((_, i) => { args.push('-map', `[v${i}]`); if (hasAudio) args.push('-map', '0:a:0') })
  args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-g', '48', '-keyint_min', '48', '-sc_threshold', '0')
  const rate = (h: number) => (h >= 1080 ? 5000 : h >= 720 ? 2800 : 900)
  heights.forEach((h, i) => args.push(`-maxrate:v:${i}`, `${rate(h)}k`, `-bufsize:v:${i}`, `${rate(h) * 2}k`))
  if (hasAudio) args.push('-c:a', 'aac', '-b:a', '128k', '-ac', '2')
  args.push('-f', 'hls', '-hls_time', '6', '-hls_playlist_type', 'vod', '-hls_key_info_file', keyInfo, '-hls_segment_filename', path.join(out, 'v%v_%05d.ts'), '-master_pl_name', 'master.m3u8',
    '-var_stream_map', heights.map((_, i) => (hasAudio ? `v:${i},a:${i}` : `v:${i}`)).join(' '), path.join(out, 'v%v.m3u8'))
  const r = await exec(FFMPEG, args, { nice: true })
  if (r.code !== 0) throw new Error('Encoding failed: ' + r.err.split('\n').filter(Boolean).slice(-2).join(' ').slice(0, 300))
  if (!fs.existsSync(path.join(out, 'master.m3u8'))) throw new Error('Encoding produced no playlist.')
  fs.rmSync(src, { force: true }) // the encrypted copy is the only one we keep
  run("UPDATE videos SET status='ready', error=NULL, duration=?, height=? WHERE id=?", duration, Math.max(...heights), v.id)
}

type G = typeof globalThis & { __apa_video_worker?: boolean }

/** One encode at a time, at low priority, so the shared server stays responsive. Started from instrumentation.ts. */
export function startWorker() {
  const g = globalThis as G
  if (g.__apa_video_worker) return
  g.__apa_video_worker = true
  run("UPDATE videos SET status='queued' WHERE status='processing'") // a restart interrupted these
  let busy = false
  setInterval(async () => {
    if (busy) return
    const v = get<VideoRow>("SELECT * FROM videos WHERE status='queued' ORDER BY created_at LIMIT 1")
    if (!v) return
    busy = true
    try {
      run("UPDATE videos SET status='processing' WHERE id=?", v.id)
      await encode(v)
    } catch (e) {
      run("UPDATE videos SET status='failed', error=? WHERE id=?", (e as Error).message.slice(0, 400), v.id)
    } finally {
      busy = false
    }
  }, 4000).unref()
}

/** May this user watch this video? Admins always; learners only if they own a course that uses it. */
export const isPublicIntro = (videoId: string) => !!get('SELECT 1 x FROM courses WHERE intro_ref=? AND published=1', videoId)

export function canWatch(userId: number, role: string, videoId: string): boolean {
  if (role === 'admin') return true
  if (isPublicIntro(videoId)) return true
  const courses = all<{ slug: string }>("SELECT DISTINCT m.course_slug AS slug FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.video_provider='own' AND l.video_ref=?", videoId)
  return courses.some((c) => isEnrolled(userId, c.slug))
}
