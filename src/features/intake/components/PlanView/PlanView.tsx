import type { TrainingPlan } from '../../types'
import WeekCard from './WeekCard'

interface Props {
  plan: TrainingPlan
  onModify?: () => void
}

export default function PlanView({ plan, onModify }: Props) {
  const progress = Math.round((plan.weeks.length / plan.durationWeeks) * 100)

  return (
    <div className="min-h-screen bg-ark-surface">
      {/* Header sombre */}
      <div className="bg-ark-bg px-4 pt-10 pb-6">
        <div className="mx-auto max-w-mobile">
          <p className="text-xs font-semibold uppercase tracking-widest text-ark-muted mb-1">Plan actif</p>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-extrabold uppercase tracking-wide text-ark-text-inverse">
              Mon plan d'entraînement
            </h1>
            {onModify && (
              <button
                type="button"
                onClick={onModify}
                className="flex-shrink-0 rounded-full border border-ark-muted/40 px-3 py-1.5 text-xs font-medium text-ark-muted hover:border-ark-text-inverse hover:text-ark-text-inverse transition-colors"
              >
                Modifier mes réponses
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-4 space-y-1">
            <div className="h-1 rounded-full bg-white/10 w-full overflow-hidden">
              <div
                className="h-full rounded-full bg-ark-accent transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-ark-muted">{progress}% complété</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-mobile px-4 py-6 space-y-3">
        {plan.aiDurationRationale && (
          <div className="rounded-2xl border border-ark-accent/30 bg-ark-accent/10 p-4">
            <p className="text-xs font-semibold text-ark-primary mb-1">Durée choisie par l'IA</p>
            <p className="text-sm text-ark-muted">{plan.aiDurationRationale}</p>
          </div>
        )}

        {plan.weeks.map((week) => (
          <WeekCard key={week.weekNumber} week={week} />
        ))}
      </div>
    </div>
  )
}
