import { ROUTE_GRADES_FR, BLOC_GRADES_V, BLOC_GRADES_FONT } from '../../data/grades'
import type { BlocSystem } from '../../types'

interface Props {
  routeOnsight: string
  routeProject: string
  blocSystem: BlocSystem
  blocOnsight: string
  blocProject: string
  errors: Partial<Record<'routeOnsight' | 'routeProject' | 'blocOnsight' | 'blocProject', string>>
  onChange: (field: string, value: string) => void
}

function GradeSelect({ id, label, value, options, error, onChange }: {
  id: string; label: string; value: string; options: readonly string[]; error?: string; onChange: (v: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${error ? 'border-red-400' : 'border-gray-300'}`}
      >
        <option value="">— Choisir —</option>
        {options.map((g) => <option key={g} value={g}>{g}</option>)}
      </select>
      {error && <p className="mt-1 text-xs text-red-600 obligatoire">{error}</p>}
    </div>
  )
}

export default function LevelSection({ routeOnsight, routeProject, blocSystem, blocOnsight, blocProject, errors, onChange }: Props) {
  const blocGrades = blocSystem === 'v-scale' ? BLOC_GRADES_V : BLOC_GRADES_FONT

  return (
    <section aria-labelledby="level-heading" className="space-y-4">
      <h2 id="level-heading" className="text-lg font-semibold text-gray-800">Niveau</h2>

      <div className="space-y-3">
        <p className="text-sm font-medium text-gray-700">Voie (cotation française)</p>
        <GradeSelect id="route-onsight" label="À vue" value={routeOnsight} options={ROUTE_GRADES_FR} error={errors.routeOnsight} onChange={(v) => onChange('routeOnsight', v)} />
        <GradeSelect id="route-project" label="En projet" value={routeProject} options={ROUTE_GRADES_FR} error={errors.routeProject} onChange={(v) => onChange('routeProject', v)} />
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-gray-700">Bloc</p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="bloc-system">Système de cotation</label>
          <select
            id="bloc-system"
            aria-label="système de cotation"
            value={blocSystem}
            onChange={(e) => { onChange('blocSystem', e.target.value); onChange('blocOnsight', ''); onChange('blocProject', '') }}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="v-scale">V-scale (V0–V17)</option>
            <option value="fontainebleau">Fontainebleau (3–9A)</option>
          </select>
        </div>
        <GradeSelect id="bloc-onsight" label="À vue" value={blocOnsight} options={blocGrades} error={errors.blocOnsight} onChange={(v) => onChange('blocOnsight', v)} />
        <GradeSelect id="bloc-project" label="En projet" value={blocProject} options={blocGrades} error={errors.blocProject} onChange={(v) => onChange('blocProject', v)} />
      </div>
    </section>
  )
}
