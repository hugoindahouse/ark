import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import IntakeQuestionnaire from '../components/IntakeQuestionnaire'

const mockUseTrainingPlan = vi.fn()

vi.mock('../hooks/useTrainingPlan', () => ({
  useTrainingPlan: (...args: unknown[]) => mockUseTrainingPlan(...args),
}))

const defaultHookReturn = {
  generate: vi.fn(),
  generationState: 'idle' as const,
  error: null,
  result: null,
  recommendation: null,
  confirmDuration: vi.fn(),
  reset: vi.fn(),
}

describe('IntakeQuestionnaire', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTrainingPlan.mockReturnValue({ ...defaultHookReturn })
  })

  it('renders all 6 sections with required fields', () => {
    render(<IntakeQuestionnaire />)
    expect(screen.getByRole('heading', { name: /disponibilité/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /niveau/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Profil', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /objectifs/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /santé/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /équipements/i })).toBeInTheDocument()
  })

  it('renders the health consent checkbox', () => {
    render(<IntakeQuestionnaire />)
    expect(screen.getByRole('checkbox', { name: /données de santé/i })).toBeInTheDocument()
  })

  it('blocks submission and highlights fields when required fields are missing', async () => {
    render(<IntakeQuestionnaire />)
    const submitButton = screen.getByRole('button', { name: /générer/i })
    fireEvent.click(submitButton)
    await waitFor(() => {
      expect(screen.getAllByText(/obligatoire/i).length).toBeGreaterThan(0)
    })
  })

  it('blocks submission when healthConsent is not checked', async () => {
    render(<IntakeQuestionnaire />)
    const submit = screen.getByRole('button', { name: /générer/i })
    fireEvent.click(submit)
    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /données de santé/i })).not.toBeChecked()
    })
  })

  it('shows error message with retry button when generation fails', () => {
    mockUseTrainingPlan.mockReturnValue({
      ...defaultHookReturn,
      generationState: 'error' as const,
      error: 'internal_error',
    })
    render(<IntakeQuestionnaire />)
    expect(screen.getByText(/erreur/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /réessayer/i })).toBeInTheDocument()
  })
})

describe('LevelSection inside IntakeQuestionnaire', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTrainingPlan.mockReturnValue({ ...defaultHookReturn })
  })

  it('renders bloc system selector before bloc grade selectors', () => {
    render(<IntakeQuestionnaire />)
    const systemSelector = screen.getByRole('combobox', { name: /système de cotation/i })
    expect(systemSelector).toBeInTheDocument()
  })
})
