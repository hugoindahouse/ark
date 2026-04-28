import { useState } from 'react'
import { recommendDuration, generatePlan } from '../services/trainingPlanService'
import type { QuestionnaireFormData, GeneratePlanResult, DurationRecommendation, GenerationState } from '../types'

export function useTrainingPlan(token: string) {
  const [generationState, setGenerationState] = useState<GenerationState>('idle')
  const [result, setResult] = useState<GeneratePlanResult | null>(null)
  const [recommendation, setRecommendation] = useState<DurationRecommendation | null>(null)
  const [pendingQuestionnaire, setPendingQuestionnaire] = useState<QuestionnaireFormData | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function generate(questionnaire: QuestionnaireFormData, durationWeeks: number | undefined) {
    setError(null)
    try {
      if (questionnaire.planDurationPreference === 'ai-decides' && durationWeeks === undefined) {
        setGenerationState('recommending')
        const rec = await recommendDuration(questionnaire, token)
        setRecommendation(rec)
        setPendingQuestionnaire(questionnaire)
        return
      }

      setGenerationState('generating')
      const weeks = durationWeeks ?? parseDurationWeeks(questionnaire.planDurationPreference)
      const aiRationale = recommendation?.rationale
      const plan = await generatePlan(questionnaire, weeks, token, aiRationale)
      setResult(plan)
      setGenerationState('success')
    } catch (err) {
      setError((err as Error).message)
      setGenerationState('error')
    }
  }

  async function confirmDuration(weeks: number) {
    if (!pendingQuestionnaire) return
    setRecommendation(null)
    setGenerationState('generating')
    try {
      const plan = await generatePlan(pendingQuestionnaire, weeks, token, recommendation?.rationale)
      setResult(plan)
      setGenerationState('success')
    } catch (err) {
      setError((err as Error).message)
      setGenerationState('error')
    }
  }

  function reset() {
    setGenerationState('idle')
    setResult(null)
    setRecommendation(null)
    setError(null)
    setPendingQuestionnaire(null)
  }

  return { generate, confirmDuration, reset, generationState, result, recommendation, error }
}

function parseDurationWeeks(pref: QuestionnaireFormData['planDurationPreference']): number {
  if (pref === '4w') return 4
  if (pref === '12w') return 12
  return 8
}
