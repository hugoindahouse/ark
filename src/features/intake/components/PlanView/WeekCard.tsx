import type { TrainingWeek } from '../../types'
import SessionCard from './SessionCard'

interface Props { week: TrainingWeek }

export default function WeekCard({ week }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="mb-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Semaine {week.weekNumber}</span>
        <h3 className="text-base font-semibold text-gray-800">{week.theme}</h3>
      </div>
      <div className="space-y-2">
        {week.sessions.map((s) => (
          <SessionCard key={s.sessionNumber} session={s} />
        ))}
      </div>
    </div>
  )
}
