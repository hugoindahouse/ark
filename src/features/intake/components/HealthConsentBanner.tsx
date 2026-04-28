interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  error?: boolean
}

export default function HealthConsentBanner({ checked, onChange, error }: Props) {
  return (
    <div className={`rounded-lg border p-4 ${error ? 'border-red-400 bg-red-50' : 'border-amber-300 bg-amber-50'}`}>
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-label="données de santé"
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600"
        />
        <span className="text-sm text-gray-700">
          J'accepte que mes informations de santé (blessures et fragilités) soient transmises à un
          service d'intelligence artificielle externe (Anthropic) afin de personnaliser mon plan
          d'entraînement.
        </span>
      </label>
      {error && <p className="mt-1 text-xs text-red-600">Ce consentement est obligatoire pour générer le plan.</p>}
    </div>
  )
}
