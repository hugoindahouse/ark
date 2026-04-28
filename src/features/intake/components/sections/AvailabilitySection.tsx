interface Props {
  frequencyGym: number
  frequencyHome: number
  errors: Partial<Record<'frequencyGym' | 'frequencyHome', string>>
  onChange: (field: 'frequencyGym' | 'frequencyHome', value: number) => void
}

function FreqInput({ id, label, value, error, onChange }: { id: string; label: string; value: number; error?: string; onChange: (v: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        id={id}
        type="number"
        min={0}
        max={7}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(7, Number(e.target.value))))}
        className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${error ? 'border-red-400' : 'border-gray-300'}`}
      />
      {error && <p className="mt-1 text-xs text-red-600 obligatoire">{error}</p>}
    </div>
  )
}

export default function AvailabilitySection({ frequencyGym, frequencyHome, errors, onChange }: Props) {
  return (
    <section aria-labelledby="availability-heading" className="space-y-4">
      <h2 id="availability-heading" className="text-lg font-semibold text-gray-800">Disponibilité</h2>
      <FreqInput
        id="frequency-gym"
        label="Séances en salle par semaine"
        value={frequencyGym}
        error={errors.frequencyGym}
        onChange={(v) => onChange('frequencyGym', v)}
      />
      <FreqInput
        id="frequency-home"
        label="Séances à la maison par semaine"
        value={frequencyHome}
        error={errors.frequencyHome}
        onChange={(v) => onChange('frequencyHome', v)}
      />
    </section>
  )
}
