import { render, screen } from '@testing-library/react'
import Card from '../../../components/ui/Card'

describe('Card component', () => {
  it('renders title, actions and children', () => {
    render(
      <Card title={<span>Title</span>} actions={<button>Action</button>}>
        <div>Content</div>
      </Card>
    )
    expect(screen.getByText('Title')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    render(<Card className="extra">Body</Card>)
    const wrapper = screen.getByText('Body').closest('.card') as HTMLElement
    expect(wrapper.className).toContain('extra')
  })
})