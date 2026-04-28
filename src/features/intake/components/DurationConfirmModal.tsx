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
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 id="modal-title" className="text-lg font-semibold text-gray-800 mb-2">Durée recommandée par l'IA</h2>

        <p className="text-2xl font-bold text-blue-600 mb-2">{recommendation.recommendedDurationWeeks} semaines</p>
        <p className="text-sm text-gray-600 mb-5">{recommendation.rationale}</p>

        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">Modifier la durée</label>
          <select
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            {OPTIONS.map((w) => (
              <option key={w} value={w}>{w} semaines{w === recommendation.recommendedDurationWeeks ? ' (recommandé)' : ''}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onConfirm(selected)}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Confirmer
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}
