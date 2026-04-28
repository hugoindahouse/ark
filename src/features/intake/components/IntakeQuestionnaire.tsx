import { useQuestionnaire } from '../hooks/useQuestionnaire'
import { useTrainingPlan } from '../hooks/useTrainingPlan'
import AvailabilitySection from './sections/AvailabilitySection'
import LevelSection from './sections/LevelSection'
import ProfileSection from './sections/ProfileSection'
import ObjectivesSection from './sections/ObjectivesSection'
import HealthSection from './sections/HealthSection'
import EquipmentSection from './sections/EquipmentSection'
import HealthConsentBanner from './HealthConsentBanner'
import DurationConfirmModal from './DurationConfirmModal'
import GenerationLoader from './GenerationLoader'
import PlanView from './PlanView/PlanView'
import type { QuestionnaireFormData } from '../types'

interface Props {
  initialData?: Partial<QuestionnaireFormData>
  token?: string
}

export default function IntakeQuestionnaire({ initialData, token = '' }: Props) {
  const { data, errors, set, setField, attempt } = useQuestionnaire(initialData)
  const { generate, confirmDuration, reset, generationState, result, recommendation, error } = useTrainingPlan(token)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validated = attempt()
    if (!validated) return
    await generate(validated, validated.planDurationPreference !== 'ai-decides' ? parseDuration(validated.planDurationPreference) : undefined)
  }

  if (generationState === 'success' && result) {
    return <PlanView plan={{ id: result.planId, status: 'active', durationWeeks: result.durationWeeks, createdAt: new Date().toISOString(), weeks: result.weeks }} onModify={reset} />
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mon profil escalade</h1>

        {generationState === 'error' && (
          <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">Une erreur est survenue lors de la génération du plan.</p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-2 rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700"
            >
              Réessayer
            </button>
          </div>
        )}

        <GenerationLoader visible={generationState === 'generating'} />

        {recommendation && (
          <DurationConfirmModal
            recommendation={recommendation}
            onConfirm={confirmDuration}
            onCancel={reset}
          />
        )}

        {generationState !== 'generating' && (
          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            <AvailabilitySection
              frequencyGym={data.frequencyGym}
              frequencyHome={data.frequencyHome}
              errors={{ frequencyGym: errors.frequencyGym, frequencyHome: errors.frequencyHome }}
              onChange={(field, value) => set(field, value)}
            />

            <LevelSection
              routeOnsight={data.routeOnsight}
              routeProject={data.routeProject}
              blocSystem={data.blocSystem}
              blocOnsight={data.blocOnsight}
              blocProject={data.blocProject}
              errors={{ routeOnsight: errors.routeOnsight, routeProject: errors.routeProject, blocOnsight: errors.blocOnsight, blocProject: errors.blocProject }}
              onChange={setField}
            />

            <ProfileSection
              experienceRange={data.experienceRange}
              disciplineRanking={data.disciplineRanking}
              errors={{ experienceRange: errors.experienceRange }}
              onChange={(field, value) => set(field, value)}
            />

            <ObjectivesSection
              mainObjective={data.mainObjective}
              trainingAxes={data.trainingAxes}
              planDurationPreference={data.planDurationPreference}
              errors={{ mainObjective: errors.mainObjective, trainingAxes: errors.trainingAxes }}
              onChange={setField}
            />

            <HealthSection
              injuries={data.injuries}
              injuriesOther={data.injuriesOther}
              onChange={(field, value) => set(field, value)}
            />

            <EquipmentSection
              equipmentHome={data.equipmentHome}
              onChange={(value) => set('equipmentHome', value)}
            />

            <HealthConsentBanner
              checked={data.healthConsent}
              onChange={(v) => set('healthConsent', v)}
              error={!!errors.healthConsent}
            />

            <button
              type="submit"
              disabled={generationState === 'generating'}
              className="w-full rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Générer mon plan d'entraînement
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

function parseDuration(pref: QuestionnaireFormData['planDurationPreference']): number {
  if (pref === '4w') return 4
  if (pref === '12w') return 12
  return 8
}
