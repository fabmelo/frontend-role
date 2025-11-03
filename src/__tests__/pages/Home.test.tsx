import { render, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Home from '../../pages/Home'

describe('Home Page', () => {
  it('deve renderizar título com classe .page-title e container padronizado', () => {
    const { container, getByRole } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )

    const title = getByRole('heading', { level: 1 })
    expect(title).toBeInTheDocument()
    expect(title).toHaveClass('page-title')

    // Verifica container padronizado
    const section = container.querySelector('section')
    expect(section).toBeTruthy()
    if (section) {
      expect(section.className).toContain('min-h-screen')
      expect(section.className).toContain('w-full')
      expect(section.className).toContain('p-6')
    }
  })

  it('deve navegar para /roles ao clicar em "Ver Rôles"', () => {
    const { getByRole, getByTestId } = render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/roles" element={<div data-testid="roles-dest">Roles Page</div>} />
        </Routes>
      </MemoryRouter>
    )

    const button = getByRole('button', { name: /Ver Rôles/i })
    fireEvent.click(button)
    expect(getByTestId('roles-dest')).toBeInTheDocument()
  })
})