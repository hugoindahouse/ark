import type { TrainingSession } from '../../types'

const CONTEXT_LABELS: Record<TrainingSession['context'], { label: string; classes: string }> = {
  gym: { label: 'Salle', classes: 'bg-blue-100 text-blue-700' },
  home: { label: 'Maison', classes: 'bg-green-100 text-green-700' },
}

interface Props { session: TrainingSession }

export default function SessionCard({ session }: Props) {
  const ctx = CONTEXT_LABELS[session.context]
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="text-sm font-medium text-gray-800">{session.exerciseType}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${ctx.classes}`}>{ctx.label}</span>
      </div>
      <p className="text-xs text-gray-500 mb-1">{session.durationMinutes} min</p>
      <p className="text-xs text-gray-600">{session.objective}</p>
    </div>
  )
}
