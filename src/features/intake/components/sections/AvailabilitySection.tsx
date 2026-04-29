interface Props {
  frequencyGym: number
  frequencyHome: number
  errors: Partial<Record<'frequencyGym' | 'frequencyHome', string>>
  onChange: (field: 'frequencyGym' | 'frequencyHome', value: number) => void
}

function StepperInput({ id, label, value, error, onChange }: { id: string; label: string; value: number; error?: string; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="flex-1 text-sm font-medium text-ark-text">{label}</label>
      <div className="flex items-center rounded-xl border border-ark-border overflow-hidden">
        <button
          type="button"
          aria-label={`Diminuer ${label}`}
          onClick={() => onChange(Math.max(0, value - 1))}
          className="w-10 h-10 flex items-center justify-center bg-ark-surface text-ark-primary font-bold text-lg hover:bg-ark-border active:bg-ark-border transition-colors"
        >
          −
        </button>
        <input
          id={id}
          type="number"
          min={0}
          max={7}
          value={value}
          onChange={(e) => onChange(Math.max(0, Math.min(7, Number(e.target.value))))}
          className="w-10 text-center text-base font-semibold text-ark-text bg-white focus:outline-none"
        />
        <button
          type="button"
          aria-label={`Augmenter ${label}`}
          onClick={() => onChange(Math.min(7, value + 1))}
          className="w-10 h-10 flex items-center justify-center bg-ark-surface text-ark-primary font-bold text-lg hover:bg-ark-border active:bg-ark-border transition-colors"
        >
          +
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-ark-error obligatoire">{error}</p>}
    </div>
  )
}

export default function AvailabilitySection({ frequencyGym, frequencyHome, errors, onChange }: Props) {
  return (
    <section aria-labelledby="availability-heading" className="bg-ark-card rounded-2xl border border-ark-border p-4 space-y-4">
      <h2 id="availability-heading" className="text-xs font-semibold uppercase tracking-widest text-ark-muted">Disponibilité</h2>
      <StepperInput
        id="frequency-gym"
        label="Séances en salle par semaine"
        value={frequencyGym}
        error={errors.frequencyGym}
        onChange={(v) => onChange('frequencyGym', v)}
      />
      <div className="border-t border-ark-border" />
      <StepperInput
        id="frequency-home"
        label="Séances à la maison par semaine"
        value={frequencyHome}
        error={errors.frequencyHome}
        onChange={(v) => onChange('frequencyHome', v)}
      />
    </section>
  )
}
