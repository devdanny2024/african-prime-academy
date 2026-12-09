'use client'
import { useSyncExternalStore } from 'react'
import { lessonCount, type Course } from '@/data/courses'

export type Cert = { no: string; slug: string; name: string; date: string; score: number }
export type User = { id: number; name: string; email: string; role: 'learner' | 'admin'; avatar?: string | null; phone?: string }
export type Learning = {
  enrolled: string[]
  done: Record<string, string[]>
  quiz: Record<string, { score: number; passed: boolean }>
  certs: Record<string, Cert>
  telegram: Record<string, boolean>
}
export type State = Learning & { ready: boolean; user: User | null }

const blank: State = { ready: false, user: null, enrolled: [], done: {}, quiz: {}, certs: {}, telegram: {} }
let state: State = blank
let started = false
const listeners = new Set<() => void>()
const emit = (next: State) => {
  state = next
  listeners.forEach((l) => l())
}

export async function refresh() {
  try {
    const r = await fetch('/api/me', { cache: 'no-store' })
    const j = (await r.json()) as { user: User | null; learning: Learning | null }
    emit({ ...blank, ...(j.learning ?? {}), user: j.user, ready: true })
  } catch {
    emit({ ...state, ready: true })
  }
}

export function useStore(): State {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      if (!started) {
        started = true
        void refresh()
      }
      return () => listeners.delete(cb)
    },
    () => state,
    () => blank,
  )
}

export async function api<T = Record<string, unknown>>(url: string, method = 'POST', data?: unknown): Promise<T & { error?: string }> {
  const r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: data === undefined ? undefined : JSON.stringify(data) })
  return (await r.json().catch(() => ({ error: 'Unexpected response from the server.' }))) as T & { error?: string }
}

export const actions = {
  signOut: async () => {
    await api('/api/auth/logout')
    emit({ ...blank, ready: true })
  },
  toggleLesson: async (lessonId: string, done: boolean) => {
    const j = await api<{ learning: Learning }>('/api/progress', 'POST', { lessonId, done })
    if (j.learning) emit({ ...state, ...j.learning })
    return j
  },
  submitQuiz: async (moduleId: string, answers: number[]) => {
    const j = await api<{ score: number; passed: boolean; passMark: number; correct: boolean[]; answers: number[]; learning: Learning }>('/api/quiz', 'POST', { moduleId, answers })
    if (j.learning) emit({ ...state, ...j.learning })
    return j
  },
}

export function progress(s: State, c: Course) {
  const done = (s.done[c.slug] ?? []).length
  const total = lessonCount(c)
  const withQuiz = c.modules.filter((m) => m.quiz.length > 0)
  const quizzes = withQuiz.filter((m) => s.quiz[m.id]?.passed).length
  const steps = total + withQuiz.length
  const pct = steps ? Math.round(((done + quizzes) / steps) * 100) : 0
  return { done, total, quizzes, quizTotal: withQuiz.length, pct }
}
