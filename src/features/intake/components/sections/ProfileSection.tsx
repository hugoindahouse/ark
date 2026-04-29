import type { ExperienceRange, Discipline } from '../../types'

const EXPERIENCE_OPTIONS: ExperienceRange[] = ['< 1 an', '1-3 ans', '3-5 ans', '5+ ans']
const DISCIPLINES: Discipline[] = ['voie', 'bloc']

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
    <section aria-labelledby="profile-heading" className="bg-ark-card rounded-2xl border border-ark-border p-4 space-y-4">
      <h2 id="profile-heading" className="text-xs font-semibold uppercase tracking-widest text-ark-muted">Profil</h2>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ark-text">Ancienneté en escalade</p>
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE_OPTIONS.map((opt) => (
            <label key={opt} className="cursor-pointer">
              <input
                type="radio"
                name="experienceRange"
                value={opt}
                checked={experienceRange === opt}
                onChange={() => onChange('experienceRange', opt)}
                className="sr-only"
              />
              <span className={`inline-block rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${experienceRange === opt ? 'border-ark-primary bg-ark-primary text-white' : 'border-ark-border text-ark-muted hover:border-ark-primary/50'}`}>
                {opt}
              </span>
            </label>
          ))}
        </div>
        {errors.experienceRange && <p className="mt-1 text-xs text-ark-error obligatoire">{errors.experienceRange}</p>}
      </div>

      <div className="border-t border-ark-border" />

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ark-text">Disciplines <span className="text-xs font-normal text-ark-muted">(par ordre de préférence)</span></p>
        <ol className="space-y-2">
          {ranking.map((d, i) => (
            <li key={d} className="flex items-center gap-3 rounded-xl border border-ark-border bg-ark-surface px-3 py-2.5">
              <span className="w-5 text-xs font-semibold text-ark-muted">{i + 1}</span>
              <span className="flex-1 text-sm font-medium text-ark-text capitalize">{d}</span>
              <button type="button" aria-label={`Monter ${d}`} onClick={() => moveDiscipline(i, -1)} disabled={i === 0} className="w-7 h-7 flex items-center justify-center rounded-lg text-ark-muted hover:text-ark-primary hover:bg-ark-border disabled:opacity-30 transition-colors" aria-hidden={i === 0 ? undefined : undefined}>↑</button>
              <button type="button" aria-label={`Descendre ${d}`} onClick={() => moveDiscipline(i, 1)} disabled={i === ranking.length - 1} className="w-7 h-7 flex items-center justify-center rounded-lg text-ark-muted hover:text-ark-primary hover:bg-ark-border disabled:opacity-30 transition-colors">↓</button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
