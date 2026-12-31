import 'server-only'
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { courses as seedCourses, instructors as seedInstructors, bundles as seedBundles } from '@/data/courses'
import { hashPassword } from './password'

// On Vercel the only writable place is /tmp, and it is wiped between restarts. Fine for a demo, never for real data.
const DIR = process.env.VERCEL ? '/tmp/apa' : path.join(process.cwd(), 'data')
const FILE = process.env.APA_DB ?? path.join(DIR, 'apa.db')
/** Where uploaded videos and their encoded copies live (next to the database unless APA_VIDEO_DIR is set). */
/** Course thumbnails and instructor photos. */
export const IMAGE_DIR = process.env.APA_IMAGE_DIR ?? path.join(path.dirname(FILE), 'images')
export const VIDEO_DIR = process.env.APA_VIDEO_DIR ?? path.join(path.dirname(FILE), 'videos')

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'learner', suspended INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS instructors (id TEXT PRIMARY KEY, name TEXT NOT NULL, title TEXT NOT NULL, country TEXT NOT NULL, bio TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS courses (
  slug TEXT PRIMARY KEY, title TEXT NOT NULL, tagline TEXT NOT NULL, category TEXT NOT NULL,
  instructor_id TEXT NOT NULL REFERENCES instructors(id), country TEXT NOT NULL,
  price INTEGER NOT NULL, was INTEGER, rating REAL NOT NULL DEFAULT 0, reviews_count INTEGER NOT NULL DEFAULT 0,
  students_seed INTEGER NOT NULL DEFAULT 0, level TEXT NOT NULL DEFAULT 'Beginner', pass_mark INTEGER NOT NULL DEFAULT 70,
  telegram TEXT NOT NULL DEFAULT '', outcomes TEXT NOT NULL DEFAULT '[]', updated TEXT NOT NULL DEFAULT '',
  intro_ref TEXT, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS modules (id TEXT PRIMARY KEY, course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE, title TEXT NOT NULL, position INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY, module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE, title TEXT NOT NULL,
  minutes INTEGER NOT NULL DEFAULT 10, position INTEGER NOT NULL, video_provider TEXT NOT NULL DEFAULT 'none',
  video_ref TEXT NOT NULL DEFAULT '', materials TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  position INTEGER NOT NULL, q TEXT NOT NULL, options TEXT NOT NULL, answer INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS bundles (slug TEXT PRIMARY KEY, title TEXT NOT NULL, blurb TEXT NOT NULL, price INTEGER NOT NULL, published INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS bundle_courses (bundle_slug TEXT NOT NULL REFERENCES bundles(slug) ON DELETE CASCADE, course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE, position INTEGER NOT NULL, PRIMARY KEY (bundle_slug, course_slug));
CREATE TABLE IF NOT EXISTS enrollments (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  source TEXT NOT NULL DEFAULT 'purchase', amount INTEGER NOT NULL DEFAULT 0, reference TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, course_slug)
);
CREATE TABLE IF NOT EXISTS lesson_progress (user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE, done_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (user_id, lesson_id));
CREATE TABLE IF NOT EXISTS quiz_results (user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, module_id TEXT NOT NULL REFERENCES modules(id) ON DELETE CASCADE, best_score INTEGER NOT NULL, passed INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (user_id, module_id));
CREATE TABLE IF NOT EXISTS certificates (
  no TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  name TEXT NOT NULL, score INTEGER NOT NULL, issued_at TEXT NOT NULL DEFAULT (date('now')), revoked INTEGER NOT NULL DEFAULT 0, UNIQUE (user_id, course_slug)
);
CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, text TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, rating INTEGER NOT NULL, text TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE (course_slug, user_id));
CREATE TABLE IF NOT EXISTS payments (reference TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, target_type TEXT NOT NULL, target_slug TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS videos (id TEXT PRIMARY KEY, name TEXT NOT NULL, size INTEGER NOT NULL, chunk INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'uploading', error TEXT, duration INTEGER, height INTEGER, user_id INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS password_resets (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id INTEGER, action TEXT NOT NULL, detail TEXT, at TEXT NOT NULL DEFAULT (datetime('now')));
`

type G = typeof globalThis & { __apa_db?: DatabaseSync }

function open(): DatabaseSync {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  const db = new DatabaseSync(FILE)
  db.exec(SCHEMA)
  migrate(db)
  seed(db)
  return db
}

// Columns added after the first release
function migrate(db: DatabaseSync) {
  const have = db.prepare('PRAGMA table_info(users)').all().map((r) => String(r.name))
  if (!have.includes('avatar')) db.exec('ALTER TABLE users ADD COLUMN avatar TEXT')
  const cols = (t: string) => db.prepare(`PRAGMA table_info(${t})`).all().map((r) => String(r.name))
  if (!cols('courses').includes('thumb')) db.exec('ALTER TABLE courses ADD COLUMN thumb TEXT')
  if (!cols('instructors').includes('photo')) db.exec('ALTER TABLE instructors ADD COLUMN photo TEXT')
  // Set once the person has shown they own the address (Google, or a reset link). Sign-up alone does not.
  if (!have.includes('email_verified')) db.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0')
  if (!have.includes('phone')) db.exec("ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT ''")
}

function seed(db: DatabaseSync) {
  // Sample courses are only for a brand-new demo database. Once the site has any account, an empty catalogue stays empty.
  const n = (db.prepare('SELECT COUNT(*) c FROM courses').get() as { c: number }).c
  const users = (db.prepare('SELECT COUNT(*) c FROM users').get() as { c: number }).c
  if (n === 0 && users === 0 && process.env.APA_NO_SAMPLES !== '1') {
    db.exec('BEGIN')
    try {
      const ins = db.prepare('INSERT INTO instructors (id,name,title,country,bio) VALUES (?,?,?,?,?)')
      seedInstructors.forEach((i) => ins.run(i.id, i.name, i.title, i.country, i.bio))
      seedCourses.forEach((c) => {
        db.prepare('INSERT INTO courses (slug,title,tagline,category,instructor_id,country,price,was,rating,reviews_count,students_seed,level,pass_mark,telegram,outcomes,updated,published) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)').run(
          c.slug, c.title, c.tagline, c.category, c.instructor, c.country, c.price, c.was ?? null, c.rating, c.reviews, c.students, c.level, c.passMark, c.telegram, JSON.stringify(c.outcomes), c.updated,
        )
        c.modules.forEach((m, mi) => {
          db.prepare('INSERT INTO modules VALUES (?,?,?,?)').run(m.id, c.slug, m.title, mi)
          m.lessons.forEach((l, li) => db.prepare('INSERT INTO lessons (id,module_id,title,minutes,position,materials) VALUES (?,?,?,?,?,?)').run(l.id, m.id, l.title, l.minutes, li, JSON.stringify(l.materials ?? [])))
          m.quiz.forEach((q, qi) => db.prepare('INSERT INTO questions (module_id,position,q,options,answer) VALUES (?,?,?,?,?)').run(m.id, qi, q.q, JSON.stringify(q.options), q.answer ?? 0))
        })
      })
      seedBundles.forEach((b) => {
        db.prepare('INSERT INTO bundles VALUES (?,?,?,?,1)').run(b.slug, b.title, b.blurb, b.price)
        b.courses.forEach((s, i) => db.prepare('INSERT INTO bundle_courses VALUES (?,?,?)').run(b.slug, s, i))
      })
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  const admins = (db.prepare("SELECT COUNT(*) c FROM users WHERE role='admin'").get() as { c: number }).c
  if (admins === 0) {
    const email = process.env.APA_ADMIN_EMAIL ?? 'admin@africanprimeacademy.com'
    const pw = process.env.APA_ADMIN_PASSWORD ?? crypto.randomBytes(9).toString('base64url')
    db.prepare("INSERT INTO users (name,email,pass_hash,role) VALUES (?,?,?,'admin')").run('Administrator', email, hashPassword(pw))
    if (!process.env.APA_ADMIN_PASSWORD) {
      fs.writeFileSync(path.join(DIR, 'ADMIN-LOGIN.txt'), `Admin login (first run)\nemail: ${email}\npassword: ${pw}\nChange it from Admin > Settings, then delete this file.\n`, { mode: 0o600 })
    }
  }
}

export function db(): DatabaseSync {
  const g = globalThis as G
  if (!g.__apa_db) g.__apa_db = open()
  return g.__apa_db
}

// node:sqlite returns null-prototype rows; spread into plain objects so they can cross into client components
export const all = <T = Record<string, unknown>>(sql: string, ...p: (string | number | null)[]) => db().prepare(sql).all(...p).map((r) => ({ ...r })) as T[]
export const get = <T = Record<string, unknown>>(sql: string, ...p: (string | number | null)[]) => {
  const r = db().prepare(sql).get(...p)
  return r ? ({ ...r } as T) : undefined
}
export const run = (sql: string, ...p: (string | number | null)[]) => db().prepare(sql).run(...p)
export function tx<T>(fn: () => T): T {
  db().exec('BEGIN')
  try {
    const r = fn()
    db().exec('COMMIT')
    return r
  } catch (e) {
    db().exec('ROLLBACK')
    throw e
  }
}
