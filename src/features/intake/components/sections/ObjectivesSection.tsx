import type { MainObjective, TrainingAxis, PlanDurationPreference } from '../../types'

const OBJECTIVES: MainObjective[] = [
  'progresser en cotation',
  'préparer une sortie extérieure',
  'gagner en endurance',
  'reprendre après blessure',
  "découvrir l'entraînement structuré",
]

const AXES: TrainingAxis[] = ['résistance', 'continuité', 'doigts', 'force', 'gainage', 'mental']
const DURATIONS: { value: PlanDurationPreference; label: string }[] = [
  { value: '4w', label: '4 semaines' },
  { value: '8w', label: '8 semaines' },
  { value: '12w', label: '12 semaines' },
  { value: 'ai-decides', label: "Laisser l'IA décider" },
]

interface Props {
  mainObjective: MainObjective | ''
  trainingAxes: TrainingAxis[]
  planDurationPreference: PlanDurationPreference
  errors: Partial<Record<'mainObjective' | 'trainingAxes', string>>
  onChange: (field: string, value: unknown) => void
}

export default function ObjectivesSection({ mainObjective, trainingAxes, planDurationPreference, errors, onChange }: Props) {
  function toggleAxis(axis: TrainingAxis) {
    const next = trainingAxes.includes(axis)
      ? trainingAxes.filter((a) => a !== axis)
      : [...trainingAxes, axis]
    onChange('trainingAxes', next)
  }

  return (
    <section aria-labelledby="objectives-heading" className="space-y-4">
      <h2 id="objectives-heading" className="text-lg font-semibold text-gray-800">Objectifs</h2>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Objectif principal</p>
        <div className="space-y-1">
          {OBJECTIVES.map((obj) => (
            <label key={obj} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="mainObjective" value={obj} checked={mainObjective === obj} onChange={() => onChange('mainObjective', obj)} className="text-blue-600" />
              <span className="text-sm capitalize">{obj}</span>
            </label>
          ))}
        </div>
        {errors.mainObjective && <p className="mt-1 text-xs text-red-600 obligatoire">{errors.mainObjective}</p>}
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Axes de travail prioritaires <span className="text-gray-400 text-xs">(au moins 1)</span></p>
        <div className="flex flex-wrap gap-2">
          {AXES.map((axis) => (
            <label key={axis} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm cursor-pointer transition-colors ${trainingAxes.includes(axis) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300'}`}>
              <input type="checkbox" className="sr-only" checked={trainingAxes.includes(axis)} onChange={() => toggleAxis(axis)} />
              {axis}
            </label>
          ))}
        </div>
        {errors.trainingAxes && <p className="mt-1 text-xs text-red-600 obligatoire">{errors.trainingAxes}</p>}
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Durée souhaitée du plan</p>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map(({ value, label }) => (
            <label key={value} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm cursor-pointer transition-colors ${planDurationPreference === value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300'}`}>
              <input type="radio" name="planDuration" className="sr-only" value={value} checked={planDurationPreference === value} onChange={() => onChange('planDurationPreference', value)} />
              {label}
            </label>
          ))}
        </div>
      </div>
    </section>
  )
}
