import { useState } from 'react'
import type { DurationRecommendation } from '../types'

interface Props {
  recommendation: DurationRecommendation
  onConfirm: (weeks: number) => void
  onCancel: () => void
}

const OPTIONS = [4, 8, 12]

export default function DurationConfirmModal({ recommendation, onConfirm, onCancel }: Props) {
  const [selected, setSelected] = useState(recommendation.recommendedDurationWeeks)

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-mobile rounded-2xl bg-ark-card p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-ark-muted mb-1">Recommandation IA</p>
          <h2 id="modal-title" className="text-xl font-extrabold text-ark-text">Durée du plan</h2>
        </div>

        {/* Recommended value */}
        <div className="mb-4 rounded-xl bg-ark-surface px-4 py-3">
          <p className="text-3xl font-extrabold text-ark-primary">{recommendation.recommendedDurationWeeks} semaines</p>
          <p className="text-sm text-ark-muted mt-1">{recommendation.rationale}</p>
        </div>

        {/* Override select */}
        <div className="mb-6 space-y-1">
          <label className="block text-xs font-medium text-ark-muted">Modifier la durée</label>
          <select
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="w-full rounded-xl border border-ark-border bg-white px-4 py-3 text-sm text-ark-text focus:outline-none focus-visible:ring-2 focus-visible:ring-ark-primary"
          >
            {OPTIONS.map((w) => (
              <option key={w} value={w}>{w} semaines{w === recommendation.recommendedDurationWeeks ? ' (recommandé)' : ''}</option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onConfirm(selected)}
            className="flex-1 rounded-full bg-ark-primary py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-ark-primary-hover active:scale-[0.98] transition-all"
          >
            Confirmer
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-full border border-ark-border py-3 text-sm font-medium text-ark-muted hover:bg-ark-surface transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}
