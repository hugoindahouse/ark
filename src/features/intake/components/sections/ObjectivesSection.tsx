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
  { value: '4w', label: '4 sem.' },
  { value: '8w', label: '8 sem.' },
  { value: '12w', label: '12 sem.' },
  { value: 'ai-decides', label: "IA décide" },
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
    <section aria-labelledby="objectives-heading" className="bg-ark-card rounded-2xl border border-ark-border p-4 space-y-4">
      <h2 id="objectives-heading" className="text-xs font-semibold uppercase tracking-widest text-ark-muted">Objectifs</h2>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ark-text">Objectif principal</p>
        <div className="space-y-2">
          {OBJECTIVES.map((obj) => (
            <label key={obj} className="flex items-center gap-3 cursor-pointer rounded-xl border border-ark-border px-3 py-2.5 hover:border-ark-primary/50 transition-colors">
              <input type="radio" name="mainObjective" value={obj} checked={mainObjective === obj} onChange={() => onChange('mainObjective', obj)} className="sr-only" />
              <span className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors ${mainObjective === obj ? 'border-ark-primary bg-ark-primary' : 'border-ark-border'}`} />
              <span className={`text-sm capitalize ${mainObjective === obj ? 'font-medium text-ark-text' : 'text-ark-muted'}`}>{obj}</span>
            </label>
          ))}
        </div>
        {errors.mainObjective && <p className="mt-1 text-xs text-ark-error obligatoire">{errors.mainObjective}</p>}
      </div>

      <div className="border-t border-ark-border" />

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ark-text">
          Axes de travail <span className="text-xs font-normal text-ark-muted">(au moins 1)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {AXES.map((axis) => (
            <label key={axis} className="cursor-pointer">
              <input type="checkbox" className="sr-only" checked={trainingAxes.includes(axis)} onChange={() => toggleAxis(axis)} />
              <span className={`inline-block rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${trainingAxes.includes(axis) ? 'border-ark-primary bg-ark-primary text-white' : 'border-ark-border text-ark-muted hover:border-ark-primary/50'}`}>
                {axis}
              </span>
            </label>
          ))}
        </div>
        {errors.trainingAxes && <p className="mt-1 text-xs text-ark-error obligatoire">{errors.trainingAxes}</p>}
      </div>

      <div className="border-t border-ark-border" />

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ark-text">Durée du plan</p>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map(({ value, label }) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name="planDuration" className="sr-only" value={value} checked={planDurationPreference === value} onChange={() => onChange('planDurationPreference', value)} />
              <span className={`inline-block rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${planDurationPreference === value ? 'border-ark-primary bg-ark-primary text-white' : 'border-ark-border text-ark-muted hover:border-ark-primary/50'}`}>
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </section>
  )
}
