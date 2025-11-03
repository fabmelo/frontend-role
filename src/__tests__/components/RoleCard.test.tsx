import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
// Evita que o módulo 'roles' carregue 'api' com import.meta durante testes
jest.mock('../../services/roles', () => ({
  tsToDate: (ts?: string) => {
    if (!ts) return undefined
    const d = new Date(ts)
    return isNaN(d.getTime()) ? undefined : d
  },
}))
import RoleCard from '../../components/RoleCard'
import type { Role } from '../../services/roles'

const role: Role = {
  id: 'r1',
  title: 'Passeio Serra do Mar',
  state: 'SP',
  city: 'Santos',
  distanceKm: 120,
  startTime: new Date().toISOString(),
  toleranceMin: 15,
  meetingPoint: 'Posto BR',
  status: 'scheduled',
  authorId: 'u1',
  createdAt: { _seconds: 0, _nanoseconds: 0 },
  updatedAt: { _seconds: 0, _nanoseconds: 0 },
}

describe('RoleCard', () => {
  it('renderiza informações básicas do rôle', () => {
    const { getByText } = render(
      <MemoryRouter>
        <RoleCard role={role} />
      </MemoryRouter>
    )
    expect(getByText(/Serra do Mar/i)).toBeInTheDocument()
    expect(getByText(/Santos/i)).toBeInTheDocument()
    expect(getByText(/SP/i)).toBeInTheDocument()
  })

  it('exibe label de status em Português por padrão quando não informado e linka para o detalhe', () => {
    const roleNoStatus: Role = { ...role, status: undefined }
    const { getByText, getByRole } = render(
      <MemoryRouter>
        <RoleCard role={roleNoStatus} />
      </MemoryRouter>
    )
    // Badge de status deve exibir "Agendado" por padrão
    expect(getByText(/Agendado/i)).toBeInTheDocument()
    // Link deve apontar para /roles/:id
    const link = getByRole('link')
    expect(link).toHaveAttribute('href', `/roles/${roleNoStatus.id}`)
  })
})