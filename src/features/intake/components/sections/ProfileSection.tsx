import type { ExperienceRange, Discipline } from '../../types'

const EXPERIENCE_OPTIONS: ExperienceRange[] = ['< 1 an', '1-3 ans', '3-5 ans', '5+ ans']
const DISCIPLINES: Discipline[] = ['voie', 'bloc', 'SAE', 'extérieur']

interface Props {
  experienceRange: ExperienceRange
  disciplineRanking: Discipline[]
  errors: Partial<Record<'experienceRange' | 'disciplineRanking', string>>
  onChange: (field: 'experienceRange' | 'disciplineRanking', value: ExperienceRange | Discipline[]) => void
}

export default function ProfileSection({ experienceRange, disciplineRanking, errors, onChange }: Props) {
  function moveDiscipline(index: number, direction: -1 | 1) {
    const next = [...disciplineRanking]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange('disciplineRanking', next)
  }

  const ranking = disciplineRanking.length ? disciplineRanking : DISCIPLINES

  return (
    <section aria-labelledby="profile-heading" className="space-y-4">
      <h2 id="profile-heading" className="text-lg font-semibold text-gray-800">Profil</h2>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Ancienneté en escalade</p>
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE_OPTIONS.map((opt) => (
            <label key={opt} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="experienceRange"
                value={opt}
                checked={experienceRange === opt}
                onChange={() => onChange('experienceRange', opt)}
                className="text-blue-600"
              />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>
        {errors.experienceRange && <p className="mt-1 text-xs text-red-600 obligatoire">{errors.experienceRange}</p>}
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Disciplines préférées (classez par ordre de préférence)</p>
        <ol className="space-y-1">
          {ranking.map((d, i) => (
            <li key={d} className="flex items-center gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-1.5">
              <span className="w-5 text-xs text-gray-500">{i + 1}.</span>
              <span className="flex-1 text-sm capitalize">{d}</span>
              <button type="button" onClick={() => moveDiscipline(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-600 disabled:opacity-30">↑</button>
              <button type="button" onClick={() => moveDiscipline(i, 1)} disabled={i === ranking.length - 1} className="text-gray-400 hover:text-gray-600 disabled:opacity-30">↓</button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
