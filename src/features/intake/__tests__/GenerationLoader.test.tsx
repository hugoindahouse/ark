import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import GenerationLoader from '../components/GenerationLoader'

describe('GenerationLoader', () => {
  it('renders loading message when visible', () => {
    render(<GenerationLoader visible />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByText(/génération/i)).toBeInTheDocument()
  })

  it('is not rendered when not visible', () => {
    render(<GenerationLoader visible={false} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
