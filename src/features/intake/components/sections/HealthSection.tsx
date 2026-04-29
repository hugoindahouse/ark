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
    <section aria-labelledby="health-heading" className="bg-ark-card rounded-2xl border border-ark-border p-4 space-y-4">
      <h2 id="health-heading" className="text-xs font-semibold uppercase tracking-widest text-ark-muted">Santé et contraintes</h2>
      <p className="text-xs text-ark-muted">Blessures ou fragilités connues — transmises à l'IA avec votre consentement.</p>

      <div className="space-y-2">
        {KNOWN_INJURIES.map((injury) => (
          <label key={injury} className="flex items-center gap-3 cursor-pointer rounded-xl border border-ark-border px-3 py-2.5 hover:border-ark-primary/50 transition-colors">
            <input type="checkbox" checked={injuries.includes(injury)} onChange={() => toggleInjury(injury)} className="sr-only" />
            <span className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${injuries.includes(injury) ? 'border-ark-primary bg-ark-primary' : 'border-ark-border'}`}>
              {injuries.includes(injury) && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 8"><path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </span>
            <span className={`text-sm capitalize ${injuries.includes(injury) ? 'font-medium text-ark-text' : 'text-ark-muted'}`}>{injury}</span>
          </label>
        ))}

        <label className="flex items-center gap-3 cursor-pointer rounded-xl border border-ark-border px-3 py-2.5 hover:border-ark-primary/50 transition-colors">
          <input type="checkbox" checked={isNone} onChange={selectNone} className="sr-only" />
          <span className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${isNone ? 'border-ark-primary bg-ark-primary' : 'border-ark-border'}`}>
            {isNone && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 8"><path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          </span>
          <span className="text-sm text-ark-muted">Aucune blessure connue</span>
        </label>
      </div>

      <div className="space-y-1">
        <label htmlFor="injuries-other" className="block text-xs font-medium text-ark-muted">Autre (préciser)</label>
        <input
          id="injuries-other"
          type="text"
          value={injuriesOther}
          onChange={(e) => onChange('injuriesOther', e.target.value)}
          placeholder="Ex : douleur lombaire, tendinite rotule…"
          className="w-full rounded-xl border border-ark-border bg-white px-4 py-3 text-sm text-ark-text placeholder:text-ark-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ark-primary transition-colors"
        />
      </div>
    </section>
  )
}
