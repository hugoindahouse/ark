import type { TrainingPlan } from '../../types'
import WeekCard from './WeekCard'

interface Props {
  plan: TrainingPlan
  onModify?: () => void
}

export default function PlanView({ plan, onModify }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mon plan d'entraînement</h1>
            <p className="text-sm text-gray-500">{plan.durationWeeks} semaines</p>
          </div>
          {onModify && (
            <button
              type="button"
              onClick={onModify}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
            >
              Modifier mes réponses
            </button>
          )}
        </div>

        {plan.aiDurationRationale && (
          <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
            <p className="text-xs text-blue-700 font-medium mb-0.5">Durée choisie par l'IA</p>
            <p className="text-sm text-blue-600">{plan.aiDurationRationale}</p>
          </div>
        )}

        <div className="space-y-4">
          {plan.weeks.map((week) => (
            <WeekCard key={week.weekNumber} week={week} />
          ))}
        </div>
      </div>
    </div>
  )
}
