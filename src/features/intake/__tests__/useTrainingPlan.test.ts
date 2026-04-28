import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTrainingPlan } from '../hooks/useTrainingPlan'
import * as service from '../services/trainingPlanService'
import type { QuestionnaireFormData } from '../types'

vi.mock('../services/trainingPlanService')

const validQuestionnaire: QuestionnaireFormData = {
  frequencyGym: 2,
  frequencyHome: 1,
  routeOnsight: '6b',
  routeProject: '7a',
  blocSystem: 'v-scale',
  blocOnsight: 'V4',
  blocProject: 'V6',
  experienceRange: '3-5 ans',
  disciplineRanking: ['bloc', 'voie', 'extérieur', 'SAE'],
  mainObjective: 'progresser en cotation',
  trainingAxes: ['doigts', 'force'],
  planDurationPreference: '8w',
  injuries: [],
  injuriesOther: '',
  equipmentHome: ['hangboard'],
  healthConsent: true,
}

beforeEach(() => vi.clearAllMocks())

describe('useTrainingPlan', () => {
  it('calls generatePlan service and returns result', async () => {
    const mockResult = { planId: 'p1', durationWeeks: 8, weeks: [] }
    vi.mocked(service.generatePlan).mockResolvedValueOnce(mockResult)

    const { result } = renderHook(() => useTrainingPlan('test-token'))

    await act(async () => {
      await result.current.generate(validQuestionnaire, 8)
    })

    expect(service.generatePlan).toHaveBeenCalledWith(validQuestionnaire, 8, 'test-token', undefined)
    expect(result.current.result).toEqual(mockResult)
    expect(result.current.generationState).toBe('success')
  })

  it('calls recommendDuration when planDurationPreference is ai-decides', async () => {
    const mockRec = { recommendedDurationWeeks: 8, rationale: 'Parfait.' }
    vi.mocked(service.recommendDuration).mockResolvedValueOnce(mockRec)

    const { result } = renderHook(() => useTrainingPlan('test-token'))
    const aiQuestionnaire = { ...validQuestionnaire, planDurationPreference: 'ai-decides' as const }

    await act(async () => {
      await result.current.generate(aiQuestionnaire, undefined)
    })

    expect(service.recommendDuration).toHaveBeenCalled()
    expect(result.current.recommendation).toEqual(mockRec)
    expect(result.current.generationState).toBe('recommending')
  })

  it('sets error state when generatePlan fails', async () => {
    vi.mocked(service.generatePlan).mockRejectedValueOnce(new Error('ai_timeout'))

    const { result } = renderHook(() => useTrainingPlan('test-token'))

    await act(async () => {
      await result.current.generate(validQuestionnaire, 8)
    })

    expect(result.current.generationState).toBe('error')
    expect(result.current.error).toBe('ai_timeout')
  })
})
