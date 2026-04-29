interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  error?: boolean
}

export default function HealthConsentBanner({ checked, onChange, error }: Props) {
  return (
    <div className={`rounded-2xl border p-4 transition-colors ${error ? 'border-ark-error/50 bg-ark-error/5' : 'border-ark-warning/40 bg-ark-warning/5'}`}>
      <label className="flex items-start gap-3 cursor-pointer">
        <span className={`mt-0.5 w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${checked ? 'border-ark-primary bg-ark-primary' : error ? 'border-ark-error' : 'border-ark-warning/60'}`}>
          {checked && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 10 8">
              <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </span>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-label="données de santé"
          className="sr-only"
        />
        <span className="text-sm text-ark-muted leading-relaxed">
          J'accepte que mes informations de santé (blessures et fragilités) soient transmises à un
          service d'intelligence artificielle externe (Anthropic) afin de personnaliser mon plan
          d'entraînement.
        </span>
      </label>
      {error && <p className="mt-2 text-xs font-medium text-ark-error">Ce consentement est obligatoire pour générer le plan.</p>}
    </div>
  )
}
