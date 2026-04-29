import type { TrainingSession } from '../../types'

const CONTEXT_LABELS: Record<TrainingSession['context'], { label: string; classes: string }> = {
  gym: { label: 'Salle', classes: 'bg-ark-accent/15 text-ark-primary' },
  home: { label: 'Maison', classes: 'bg-ark-border text-ark-muted' },
}

interface Props { session: TrainingSession }

export default function SessionCard({ session }: Props) {
  const ctx = CONTEXT_LABELS[session.context]
  return (
    <div className="rounded-xl border border-ark-border bg-white p-3">
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="text-sm font-semibold text-ark-text">{session.exerciseType}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${ctx.classes}`}>{ctx.label}</span>
      </div>
      <p className="text-xs text-ark-muted mb-1">{session.durationMinutes} min</p>
      <p className="text-xs text-ark-muted/80">{session.objective}</p>
    </div>
  )
}
