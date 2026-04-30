import { useState } from 'react'
import { useQuestionnaire } from '../hooks/useQuestionnaire'
import { useTrainingPlan } from '../hooks/useTrainingPlan'
import AvailabilitySection from './sections/AvailabilitySection'
import LevelSection from './sections/LevelSection'
import ProfileSection from './sections/ProfileSection'
import ObjectivesSection from './sections/ObjectivesSection'
import EquipmentSection from './sections/EquipmentSection'
import DurationConfirmModal from './DurationConfirmModal'
import GenerationLoader from './GenerationLoader'
import PlanView from './PlanView/PlanView'
import type { QuestionnaireFormData } from '../types'

interface Props {
  initialData?: Partial<QuestionnaireFormData>
  token?: string
}

const STEPS: { label: string; shortLabel: string }[] = [
  { label: 'Disponibilité',  shortLabel: 'Dispo' },
  { label: 'Niveau',         shortLabel: 'Niveau' },
  { label: 'Profil',         shortLabel: 'Profil' },
  { label: 'Objectifs',      shortLabel: 'Objectifs' },
  { label: 'Équipements',    shortLabel: 'Équipements' },
]

export default function IntakeQuestionnaire({ initialData, token = '' }: Props) {
  const { data, errors, set, setField, attempt, attemptStep } = useQuestionnaire(initialData)
  const { generate, confirmDuration, reset, generationState, result, recommendation, error } = useTrainingPlan(token)
  const [step, setStep] = useState(1) // 1-indexed

  async function handleSubmit() {
    const validated = attempt()
    if (!validated) return
    await generate(
      validated,
      validated.planDurationPreference !== 'ai-decides'
        ? parseDuration(validated.planDurationPreference)
        : undefined,
    )
  }

  function handleContinue() {
    if (attemptStep(step)) {
      setStep((s) => s + 1)
    }
  }

  function handleBack() {
    setStep((s) => Math.max(1, s - 1))
  }

  if (generationState === 'success' && result) {
    return (
      <PlanView
        plan={{ id: result.planId, status: 'active', durationWeeks: result.durationWeeks, createdAt: new Date().toISOString(), weeks: result.weeks }}
        onModify={reset}
      />
    )
  }

  const isLastStep = step === STEPS.length

  return (
    <div className="min-h-screen bg-ark-surface">
      {/* Header sombre */}
      <div className="bg-ark-bg px-4 pt-10 pb-6">
        <div className="mx-auto max-w-mobile">
          {/* Navigation ligne */}
          <div className="flex items-center gap-3 mb-4">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Étape précédente"
                className="w-8 h-8 flex items-center justify-center rounded-full border border-ark-muted/40 text-ark-muted hover:border-ark-text-inverse hover:text-ark-text-inverse transition-colors flex-shrink-0"
              >
                ←
              </button>
            )}
            <p className="text-xs font-semibold uppercase tracking-widest text-ark-muted">
              ARK · Étape {step} / {STEPS.length}
            </p>
          </div>

          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-ark-text-inverse mb-4">
            {STEPS[step - 1].label}
          </h1>

          {/* Stepper segments */}
          <div className="flex gap-1">
            {STEPS.map((_, i) => {
              const idx = i + 1
              let bg: string
              if (idx < step) bg = '#4B8C2F'        // complété
              else if (idx === step) bg = '#2A5C14'  // actif
              else bg = '#3A3832'                    // futur
              return <div key={i} className="h-1 flex-1 rounded-full" style={{ backgroundColor: bg }} />
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-mobile px-4 pt-6 pb-28 space-y-4">
        {/* Erreur génération */}
        {generationState === 'error' && (
          <div role="alert" className="rounded-2xl border border-ark-error/30 bg-ark-error/10 p-4">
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

        {recommendation && (
          <DurationConfirmModal
            recommendation={recommendation}
            onConfirm={confirmDuration}
            onCancel={reset}
          />
        )}

        <GenerationLoader visible={generationState === 'generating'} />

        {generationState !== 'generating' && (
          <>
            {/* Section courante */}
            {step === 1 && (
              <AvailabilitySection
                frequencyGym={data.frequencyGym}
                frequencyHome={data.frequencyHome}
                errors={{ frequencyGym: errors.frequencyGym, frequencyHome: errors.frequencyHome }}
                onChange={(field, value) => set(field, value)}
              />
            )}

            {step === 2 && (
              <LevelSection
                routeOnsight={data.routeOnsight}
                routeProject={data.routeProject}
                blocSystem={data.blocSystem}
                blocOnsight={data.blocOnsight}
                blocProject={data.blocProject}
                errors={{ routeOnsight: errors.routeOnsight, routeProject: errors.routeProject, blocOnsight: errors.blocOnsight, blocProject: errors.blocProject }}
                onChange={setField}
              />
            )}

            {step === 3 && (
              <ProfileSection
                experienceRange={data.experienceRange}
                disciplineRanking={data.disciplineRanking}
                errors={{ experienceRange: errors.experienceRange }}
                onChange={(field, value) => set(field, value)}
              />
            )}

            {step === 4 && (
              <ObjectivesSection
                mainObjective={data.mainObjective}
                trainingAxes={data.trainingAxes}
                planDurationPreference={data.planDurationPreference}
                errors={{ mainObjective: errors.mainObjective, trainingAxes: errors.trainingAxes }}
                onChange={setField}
              />
            )}

            {step === 5 && (
              <EquipmentSection
                equipmentHome={data.equipmentHome}
                onChange={(value) => set('equipmentHome', value)}
              />
            )}
          </>
        )}
      </div>

      {/* Barre d'action fixe en bas — toujours visible quelle que soit la hauteur du contenu */}
      {generationState !== 'generating' && (
        <div
          className="fixed inset-x-0 bottom-0 border-t border-ark-border bg-ark-surface px-4 pt-3"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}
        >
          <div className="mx-auto max-w-mobile">
            {isLastStep ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={generationState === 'generating'}
                className="w-full rounded-full bg-ark-primary py-4 text-sm font-semibold uppercase tracking-widest text-white hover:bg-ark-primary-hover active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Générer mon plan d'entraînement
              </button>
            ) : (
              <button
                type="button"
                onClick={handleContinue}
                className="w-full rounded-full bg-ark-primary py-4 text-sm font-semibold uppercase tracking-widest text-white hover:bg-ark-primary-hover active:scale-[0.98] transition-all"
              >
                Continuer →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function parseDuration(pref: QuestionnaireFormData['planDurationPreference']): number {
  if (pref === '4w') return 4
  if (pref === '12w') return 12
  return 8
}
