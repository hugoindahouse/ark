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

const SECTIONS = ['Disponibilité', 'Niveau', 'Profil', 'Objectifs', 'Santé', 'Équipements']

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
    <div className="min-h-screen bg-ark-surface">
      {/* Header */}
      <div className="bg-ark-bg px-4 pt-10 pb-6">
        <div className="mx-auto max-w-mobile">
          <p className="text-xs font-semibold uppercase tracking-widest text-ark-muted mb-1">ARK</p>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-ark-text-inverse">
            Mon profil escalade
          </h1>

          {/* Stepper */}
          <div className="flex gap-1 mt-4">
            {SECTIONS.map((_, i) => (
              <div
                key={i}
                className="h-1 flex-1 rounded-full"
                style={{ backgroundColor: i === 0 ? '#4B8C2F' : '#3A3832' }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-mobile px-4 py-6">
        {/* Error state */}
        {generationState === 'error' && (
          <div role="alert" className="mb-6 rounded-2xl border border-ark-error/30 bg-ark-error/10 p-4">
            <p className="text-sm font-semibold text-ark-error">Erreur lors de la génération du plan.</p>
            <p className="text-xs text-ark-error/80 mt-1">{error}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-3 rounded-full bg-ark-error px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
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
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
              className="w-full rounded-full bg-ark-primary py-4 text-sm font-semibold uppercase tracking-widest text-white hover:bg-ark-primary-hover active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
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
