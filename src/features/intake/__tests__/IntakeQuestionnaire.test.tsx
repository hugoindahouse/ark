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

  it('renders step 1 (Disponibilité) initially', () => {
    render(<IntakeQuestionnaire />)
    expect(screen.getByRole('heading', { name: /disponibilité/i, level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /niveau/i, level: 1 })).not.toBeInTheDocument()
  })

  it('shows step indicator "Étape 1 / 5" on first render', () => {
    render(<IntakeQuestionnaire />)
    expect(screen.getByText(/étape 1 \/ 5/i)).toBeInTheDocument()
  })

  it('navigates to step 2 (Niveau) when Continuer is clicked on step 1', async () => {
    render(<IntakeQuestionnaire />)
    fireEvent.click(screen.getByRole('button', { name: /continuer/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /niveau/i, level: 1 })).toBeInTheDocument()
    })
  })

  it('shows validation errors for step 2 when required grade fields are missing', async () => {
    render(<IntakeQuestionnaire />)
    // Aller en step 2 (step 1 n'a pas de validation bloquante)
    fireEvent.click(screen.getByRole('button', { name: /continuer/i }))
    await waitFor(() => expect(screen.getByRole('heading', { name: /niveau/i, level: 1 })).toBeInTheDocument())
    // Tenter de passer sans remplir les selects
    fireEvent.click(screen.getByRole('button', { name: /continuer/i }))
    await waitFor(() => {
      expect(screen.getAllByText(/obligatoire/i).length).toBeGreaterThan(0)
    })
  })

  it('shows a back button from step 2 onwards', async () => {
    render(<IntakeQuestionnaire />)
    expect(screen.queryByRole('button', { name: /étape précédente/i })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /continuer/i }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /étape précédente/i })).toBeInTheDocument()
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

  it('renders bloc system selector on step 2', async () => {
    render(<IntakeQuestionnaire />)
    fireEvent.click(screen.getByRole('button', { name: /continuer/i }))
    await waitFor(() => {
      const systemSelector = screen.getByRole('combobox', { name: /système de cotation/i })
      expect(systemSelector).toBeInTheDocument()
    })
  })
})
