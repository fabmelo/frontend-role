import { render, screen } from '@testing-library/react'
import Button from '../../../components/ui/Button'
import { faCheck } from '@fortawesome/free-solid-svg-icons'

describe('Button component', () => {
  it('renders children and primary variant by default', () => {
    render(<Button>Click me</Button>)
    const btn = screen.getByRole('button', { name: 'Click me' })
    expect(btn).toBeInTheDocument()
    expect(btn.className).toContain('btn-primary')
  })

  it('supports outline variant, size sm, and left icon', () => {
    render(
      <Button variant="outline" size="sm" leftIcon={faCheck}>
        Save
      </Button>
    )
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn.className).toContain('btn-outline')
    expect(btn.className).toMatch(/text-sm/) // size class
  })

  it('shows loading text when loading=true', () => {
    render(<Button loading>Submit</Button>)
    expect(screen.getByRole('button', { name: 'Carregando...' })).toBeInTheDocument()
  })
})