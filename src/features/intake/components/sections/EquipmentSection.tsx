import type { HomeEquipment } from '../../types'

const EQUIPMENT_OPTIONS: HomeEquipment[] = ['pan', 'système', 'hangboard', 'anneaux', 'aucun']

interface Props {
  equipmentHome: HomeEquipment[]
  onChange: (value: HomeEquipment[]) => void
}

export default function EquipmentSection({ equipmentHome, onChange }: Props) {
  function toggle(item: HomeEquipment) {
    if (item === 'aucun') { onChange(['aucun']); return }
    const without = equipmentHome.filter((e) => e !== 'aucun')
    const next = without.includes(item) ? without.filter((e) => e !== item) : [...without, item]
    onChange(next)
  }

  return (
    <section aria-labelledby="equipment-heading" className="bg-ark-card rounded-2xl border border-ark-border p-4 space-y-4">
      <h2 id="equipment-heading" className="text-xs font-semibold uppercase tracking-widest text-ark-muted">Équipements maison</h2>
      <div className="flex flex-wrap gap-2">
        {EQUIPMENT_OPTIONS.map((item) => (
          <label key={item} className="cursor-pointer">
            <input type="checkbox" className="sr-only" checked={equipmentHome.includes(item)} onChange={() => toggle(item)} />
            <span className={`inline-block rounded-full border px-3 py-1.5 text-sm font-medium transition-colors capitalize ${equipmentHome.includes(item) ? 'border-ark-primary bg-ark-primary text-white' : 'border-ark-border text-ark-muted hover:border-ark-primary/50'}`}>
              {item}
            </span>
          </label>
        ))}
      </div>
    </section>
  )
}
