import { hours, type Course } from '@/data/courses'

/** Curriculum as a route: modules are waypoints, quizzes are diamonds. */
export function Waypoints({ c }: { c: Course }) {
  return (
    <div className="way">
      {c.modules.map((m, i) => (
        <details className="way-mod" key={m.id} open={i === 0}>
          <summary>
            <h3>{m.title}</h3>
            <small>{m.lessons.length} lessons · {m.lessons.reduce((a, l) => a + l.minutes, 0)} min</small>
          </summary>
          <ul className="way-list">
            {m.lessons.map((l) => (
              <li key={l.id}>
                <span>{l.title}</span>
                <span className="t">{l.minutes}:00</span>
              </li>
            ))}
            <li className="quiz">
              <span>Module Assessment Quiz</span>
              <span className="t">{m.quiz.length} questions</span>
            </li>
          </ul>
        </details>
      ))}
      <p className="sr-only" hidden>{hours(c)}</p>
    </div>
  )
}
