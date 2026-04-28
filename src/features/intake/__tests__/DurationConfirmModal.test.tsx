import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import DurationConfirmModal from '../components/DurationConfirmModal'

describe('DurationConfirmModal', () => {
  const recommendation = { recommendedDurationWeeks: 8, rationale: 'Durée idéale pour progresser.' }

  it('displays recommended duration and rationale', () => {
    render(
      <DurationConfirmModal
        recommendation={recommendation}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    )
    expect(screen.getAllByText(/8 semaines/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Durée idéale pour progresser/i)).toBeInTheDocument()
  })

  it('calls onConfirm with recommended weeks when user confirms', () => {
    const onConfirm = vi.fn()
    render(
      <DurationConfirmModal
        recommendation={recommendation}
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /confirmer/i }))
    expect(onConfirm).toHaveBeenCalledWith(8)
  })

  it('calls onConfirm with custom weeks when user changes duration', () => {
    const onConfirm = vi.fn()
    render(
      <DurationConfirmModal
        recommendation={recommendation}
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />
    )
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: '12' } })
    fireEvent.click(screen.getByRole('button', { name: /confirmer/i }))
    expect(onConfirm).toHaveBeenCalledWith(12)
  })

  it('calls onCancel when user cancels', () => {
    const onCancel = vi.fn()
    render(
      <DurationConfirmModal
        recommendation={recommendation}
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /annuler/i }))
    expect(onCancel).toHaveBeenCalled()
  })
})
