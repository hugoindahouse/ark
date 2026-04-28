import type { KnownInjury } from '../../types'

const KNOWN_INJURIES: KnownInjury[] = ['poulie', 'coude', 'épaule', 'genou']

interface Props {
  injuries: KnownInjury[]
  injuriesOther: string
  onChange: (field: 'injuries' | 'injuriesOther', value: KnownInjury[] | string) => void
}

export default function HealthSection({ injuries, injuriesOther, onChange }: Props) {
  const isNone = injuries.length === 0 && !injuriesOther

  function toggleInjury(injury: KnownInjury) {
    const next = injuries.includes(injury) ? injuries.filter((i) => i !== injury) : [...injuries, injury]
    onChange('injuries', next)
  }

  function selectNone() {
    onChange('injuries', [])
    onChange('injuriesOther', '')
  }

  return (
    <section aria-labelledby="health-heading" className="space-y-4">
      <h2 id="health-heading" className="text-lg font-semibold text-gray-800">Santé et contraintes</h2>
      <p className="text-sm text-gray-500">Blessures ou fragilités connues (les données sont transmises à l'IA avec votre consentement).</p>

      <div className="space-y-2">
        {KNOWN_INJURIES.map((injury) => (
          <label key={injury} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={injuries.includes(injury)} onChange={() => toggleInjury(injury)} className="rounded text-blue-600" />
            <span className="text-sm capitalize">{injury}</span>
          </label>
        ))}

        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isNone} onChange={selectNone} className="rounded text-blue-600" />
          <span className="text-sm text-gray-500">Aucune blessure connue</span>
        </label>
      </div>

      <div>
        <label htmlFor="injuries-other" className="block text-sm font-medium text-gray-700 mb-1">Autre (préciser)</label>
        <input
          id="injuries-other"
          type="text"
          value={injuriesOther}
          onChange={(e) => onChange('injuriesOther', e.target.value)}
          placeholder="Ex : douleur lombaire, tendinite rotule…"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
      </div>
    </section>
  )
}
