import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useQuestionnaire } from '../hooks/useQuestionnaire'
import type { QuestionnaireFormData } from '../types'

const validData: Partial<QuestionnaireFormData> = {
  frequencyGym: 2,
  frequencyHome: 1,
  routeOnsight: '6b',
  routeProject: '7a',
  blocSystem: 'v-scale',
  blocOnsight: 'V4',
  blocProject: 'V6',
  experienceRange: '3-5 ans',
  mainObjective: 'progresser en cotation',
  trainingAxes: ['doigts'],
}

describe('useQuestionnaire pre-fill (US3)', () => {
  it('pre-fills all fields from initialData', () => {
    const { result } = renderHook(() => useQuestionnaire(validData))
    expect(result.current.data.routeOnsight).toBe('6b')
    expect(result.current.data.frequencyGym).toBe(2)
    expect(result.current.data.experienceRange).toBe('3-5 ans')
    expect(result.current.data.trainingAxes).toEqual(['doigts'])
  })

  it('returns null from attempt() when required fields are missing', () => {
    const { result } = renderHook(() => useQuestionnaire())
    let res: QuestionnaireFormData | null = null
    act(() => { res = result.current.attempt() })
    expect(res).toBeNull()
    expect(Object.keys(result.current.errors).length).toBeGreaterThan(0)
  })

  it('attemptStep returns true for step 1 regardless of data (no required fields)', () => {
    const { result } = renderHook(() => useQuestionnaire())
    let ok = false
    act(() => { ok = result.current.attemptStep(1) })
    expect(ok).toBe(true)
  })

  it('attemptStep returns false for step 2 when grade fields are missing', () => {
    const { result } = renderHook(() => useQuestionnaire())
    let ok = true
    act(() => { ok = result.current.attemptStep(2) })
    expect(ok).toBe(false)
    expect(result.current.errors.routeOnsight).toBeDefined()
  })

  it('attemptStep returns true for step 2 when all grade fields are filled', () => {
    const { result } = renderHook(() => useQuestionnaire(validData))
    let ok = false
    act(() => { ok = result.current.attemptStep(2) })
    expect(ok).toBe(true)
  })

  // T038 — step 3
  it('attemptStep returns false for step 3 when experienceRange is empty', () => {
    const { result } = renderHook(() => useQuestionnaire())
    let ok = true
    act(() => { ok = result.current.attemptStep(3) })
    expect(ok).toBe(false)
    expect(result.current.errors.experienceRange).toBeDefined()
  })

  it('attemptStep returns true for step 3 when experienceRange is set', () => {
    const { result } = renderHook(() => useQuestionnaire({ experienceRange: '3-5 ans' }))
    let ok = false
    act(() => { ok = result.current.attemptStep(3) })
    expect(ok).toBe(true)
  })

  // T039 — step 4
  it('attemptStep returns false for step 4 when mainObjective is empty', () => {
    const { result } = renderHook(() => useQuestionnaire({ trainingAxes: ['doigts'] }))
    let ok = true
    act(() => { ok = result.current.attemptStep(4) })
    expect(ok).toBe(false)
    expect(result.current.errors.mainObjective).toBeDefined()
  })

  it('attemptStep returns false for step 4 when trainingAxes is empty', () => {
    const { result } = renderHook(() => useQuestionnaire({ mainObjective: 'progresser en cotation' }))
    let ok = true
    act(() => { ok = result.current.attemptStep(4) })
    expect(ok).toBe(false)
    expect(result.current.errors.trainingAxes).toBeDefined()
  })

  it('attemptStep returns true for step 4 when objective and axes are set', () => {
    const { result } = renderHook(() => useQuestionnaire({
      mainObjective: 'progresser en cotation',
      trainingAxes: ['doigts'],
    }))
    let ok = false
    act(() => { ok = result.current.attemptStep(4) })
    expect(ok).toBe(true)
  })

  it('attemptStep returns true for step 5 regardless of data (no required fields)', () => {
    const { result } = renderHook(() => useQuestionnaire())
    let ok = false
    act(() => { ok = result.current.attemptStep(5) })
    expect(ok).toBe(true)
  })
})
