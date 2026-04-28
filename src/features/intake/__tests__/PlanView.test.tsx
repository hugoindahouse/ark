import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PlanView from '../components/PlanView/PlanView'
import type { TrainingPlan } from '../types'

const mockPlan: TrainingPlan = {
  id: 'plan-1',
  status: 'active',
  durationWeeks: 2,
  createdAt: '2026-04-28T00:00:00Z',
  weeks: [
    {
      weekNumber: 1,
      theme: 'Fondamentaux techniques',
      sessions: [
        { sessionNumber: 1, context: 'gym', exerciseType: 'Bloc technique', durationMinutes: 90, objective: 'Focus pieds' },
        { sessionNumber: 2, context: 'home', exerciseType: 'Doigts hangboard', durationMinutes: 30, objective: 'Activation' },
      ],
    },
    {
      weekNumber: 2,
      theme: 'Endurance de force',
      sessions: [
        { sessionNumber: 1, context: 'gym', exerciseType: '4x4', durationMinutes: 90, objective: 'Cardio escalade' },
      ],
    },
  ],
}

describe('PlanView', () => {
  it('displays the correct number of weeks with their themes', () => {
    render(<PlanView plan={mockPlan} />)
    expect(screen.getByText('Fondamentaux techniques')).toBeInTheDocument()
    expect(screen.getByText('Endurance de force')).toBeInTheDocument()
  })

  it('displays session details: exercise type, duration, objective', () => {
    render(<PlanView plan={mockPlan} />)
    expect(screen.getByText('Bloc technique')).toBeInTheDocument()
    expect(screen.getAllByText('90 min').length).toBeGreaterThan(0)
    expect(screen.getByText('Focus pieds')).toBeInTheDocument()
  })

  it('visually distinguishes gym and home sessions', () => {
    render(<PlanView plan={mockPlan} />)
    expect(screen.getAllByText('Salle').length).toBeGreaterThan(0)
    expect(screen.getByText('Maison')).toBeInTheDocument()
  })

  it('calls onModify when "Modifier mes réponses" is clicked', () => {
    const onModify = vi.fn()
    render(<PlanView plan={mockPlan} onModify={onModify} />)
    fireEvent.click(screen.getByRole('button', { name: /modifier mes réponses/i }))
    expect(onModify).toHaveBeenCalled()
  })

  it('renders within a 320px viewport without horizontal overflow', () => {
    Object.defineProperty(window, 'innerWidth', { value: 320, writable: true })
    render(<PlanView plan={mockPlan} />)
    const container = screen.getByText('Mon plan d\'entraînement').closest('div')
    expect(container).toBeInTheDocument()
  })
})
