import { describe, it, expect, vi, beforeEach } from 'vitest'
import { recommendDuration, generatePlan } from '../services/trainingPlanService'
import type { QuestionnaireFormData } from '../types'

const mockFetch = vi.fn()
global.fetch = mockFetch

const validQuestionnaire: QuestionnaireFormData = {
  frequencyGym: 2,
  frequencyHome: 1,
  routeOnsight: '6b',
  routeProject: '7a',
  blocSystem: 'v-scale',
  blocOnsight: 'V4',
  blocProject: 'V6',
  experienceRange: '3-5 ans',
  disciplineRanking: ['voie', 'bloc'],
  mainObjective: 'progresser en cotation',
  trainingAxes: ['doigts', 'force'],
  planDurationPreference: '8w',
  equipmentHome: ['hangboard'],
}

const TOKEN = 'test-jwt'

beforeEach(() => {
  vi.clearAllMocks()
  import.meta.env.VITE_SUPABASE_URL = 'http://localhost:54321'
  import.meta.env.VITE_SUPABASE_ANON_KEY = 'anon-key'
})

describe('recommendDuration', () => {
  it('returns recommended duration and rationale on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ recommended_duration_weeks: 8, rationale: 'Bonne durée.' }),
    })
    const result = await recommendDuration(validQuestionnaire, TOKEN)
    expect(result.recommendedDurationWeeks).toBe(8)
    expect(result.rationale).toBe('Bonne durée.')
  })

  it('throws on non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'internal_error' }),
    })
    await expect(recommendDuration(validQuestionnaire, TOKEN)).rejects.toThrow('internal_error')
  })
})

describe('generatePlan', () => {
  it('sends questionnaire fields in payload', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ plan_id: 'abc', duration_weeks: 8, weeks: [] }),
    })
    await generatePlan(validQuestionnaire, 8, TOKEN)
    const body = JSON.parse((mockFetch.mock.calls[0][1] as RequestInit).body as string)
    expect(body.questionnaire.frequency_gym).toBe(2)
    expect(body.questionnaire.route_onsight).toBe('6b')
    expect(body.questionnaire.equipment_home).toEqual(['hangboard'])
  })

  it('returns plan result on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        plan_id: 'plan-123',
        duration_weeks: 8,
        weeks: [{ week_number: 1, theme: 'Force', sessions: [] }],
      }),
    })
    const result = await generatePlan(validQuestionnaire, 8, TOKEN)
    expect(result.planId).toBe('plan-123')
    expect(result.durationWeeks).toBe(8)
    expect(result.weeks).toHaveLength(1)
  })

  // T049 — payload ne contient aucun champ santé (archivage vérifié côté edge function)
  it('does not send health fields in the payload', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ plan_id: 'abc', duration_weeks: 8, weeks: [] }),
    })
    await generatePlan(validQuestionnaire, 8, TOKEN)
    const body = JSON.parse((mockFetch.mock.calls[0][1] as RequestInit).body as string)
    expect(body.questionnaire.health_consent).toBeUndefined()
    expect(body.questionnaire.injuries).toBeUndefined()
    expect(body.questionnaire.injuries_other).toBeUndefined()
  })

  it('sends ai_duration_rationale when provided', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ plan_id: 'abc', duration_weeks: 8, weeks: [] }),
    })
    await generatePlan(validQuestionnaire, 8, TOKEN, 'Avec 3 séances par semaine...')
    const body = JSON.parse((mockFetch.mock.calls[0][1] as RequestInit).body as string)
    expect(body.ai_duration_rationale).toBe('Avec 3 séances par semaine...')
  })
})
