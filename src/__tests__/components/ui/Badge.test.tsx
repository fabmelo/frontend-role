import { render, screen } from '@testing-library/react'
import Badge from '../../../components/ui/Badge'

describe('Badge component', () => {
  it('renders children and applies brand variant by default', () => {
    render(<Badge>New</Badge>)
    const el = screen.getByText('New')
    expect(el).toBeInTheDocument()
    expect(el.className).toContain('badge-brand')
  })

  it('supports muted variant and custom className', () => {
    render(<Badge variant="muted" className="extra">Muted</Badge>)
    const el = screen.getByText('Muted')
    expect(el.className).toContain('badge-muted')
    expect(el.className).toContain('extra')
  })
})