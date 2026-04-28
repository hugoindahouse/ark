interface Props { visible: boolean }

export default function GenerationLoader({ visible }: Props) {
  if (!visible) return null
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-12">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      <p className="text-gray-600">Génération de votre plan en cours…</p>
    </div>
  )
}
