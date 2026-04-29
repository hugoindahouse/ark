import type { TrainingWeek } from '../../types'
import SessionCard from './SessionCard'

interface Props { week: TrainingWeek }

export default function WeekCard({ week }: Props) {
  return (
    <div className="rounded-2xl border border-ark-border bg-ark-card overflow-hidden">
      {/* Week header */}
      <div className="bg-ark-surface px-4 py-3 flex items-center gap-3 border-b border-ark-border">
        <span className="w-8 h-8 rounded-xl bg-ark-bg flex items-center justify-center text-xs font-extrabold text-ark-text-inverse">
          S{week.weekNumber}
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ark-muted">Semaine {week.weekNumber}</p>
          <p className="text-sm font-semibold text-ark-text">{week.theme}</p>
        </div>
      </div>

      {/* Sessions */}
      <div className="p-3 space-y-2">
        {week.sessions.map((s) => (
          <SessionCard key={s.sessionNumber} session={s} />
        ))}
      </div>
    </div>
  )
}
