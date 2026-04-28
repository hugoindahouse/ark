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
    <section aria-labelledby="equipment-heading" className="space-y-4">
      <h2 id="equipment-heading" className="text-lg font-semibold text-gray-800">Équipements disponibles à la maison</h2>
      <div className="flex flex-wrap gap-2">
        {EQUIPMENT_OPTIONS.map((item) => (
          <label key={item} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm cursor-pointer transition-colors ${equipmentHome.includes(item) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300'}`}>
            <input type="checkbox" className="sr-only" checked={equipmentHome.includes(item)} onChange={() => toggle(item)} />
            <span className="capitalize">{item}</span>
          </label>
        ))}
      </div>
    </section>
  )
}
