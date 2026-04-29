interface Props { visible: boolean }

export default function GenerationLoader({ visible }: Props) {
  if (!visible) return null
  return (
    <div role="status" className="flex flex-col items-center gap-5 py-16">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-4 border-ark-border" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-ark-primary border-t-transparent" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-sm font-semibold text-ark-text">Génération en cours…</p>
        <p className="text-xs text-ark-muted">L'IA construit votre plan d'entraînement</p>
      </div>
    </div>
  )
}
