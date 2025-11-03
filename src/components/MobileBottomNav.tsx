import { NavLink } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faListUl, faPlusCircle, faUser, faRightFromBracket, faRightToBracket } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { auth, googleProvider } from '../services/firebase'
import Button from './ui/Button'

/**
 * MobileBottomNav
 * Fixed bottom navigation optimized for touch on smartphones.
 * - Visible only on small screens (hidden on md and above)
 * - Uses safe-area insets to avoid overlap with device notches/home indicators
 * - Respects design system colors (#E6D830 and #000000)
 */
export default function MobileBottomNav() {
  const [user, setUser] = useState<User | null>(auth.currentUser)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return () => unsub()
  }, [])

  async function handleSignIn() {
    try {
      setLoading(true)
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      console.error('Erro ao entrar:', err)
      alert('Falha no login com Google. Veja o console para detalhes.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSignOut() {
    try {
      setLoading(true)
      await signOut(auth)
    } catch (err) {
      console.error('Erro ao sair:', err)
      alert('Falha ao sair. Veja o console para detalhes.')
    } finally {
      setLoading(false)
    }
  }
  const baseLink =
    'flex flex-col items-center justify-center gap-1 text-xs flex-1 py-2 select-none'

  const activeClass = 'text-brand-black'
  const inactiveClass = 'text-gray-700'

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 block md:hidden border-t bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Navegação inferior"
    >
      <div className="flex items-stretch justify-between px-2">
        <NavLink
          to="/roles"
          className={({ isActive }) => `${baseLink} ${isActive ? activeClass : inactiveClass}`}
        >
          <FontAwesomeIcon icon={faListUl} className="text-lg" />
          <span>Rôles</span>
        </NavLink>
        <NavLink
          to="/roles/create"
          className={({ isActive }) => `${baseLink} ${isActive ? activeClass : inactiveClass}`}
        >
          <FontAwesomeIcon icon={faPlusCircle} className="text-lg" />
          <span>Novo</span>
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) => `${baseLink} ${isActive ? activeClass : inactiveClass}`}
        >
          <FontAwesomeIcon icon={faUser} className="text-lg" />
          <span>Perfil</span>
        </NavLink>
        {/* Login/Logout visível em mobile (usa DS Button variante ghost para manter visual de navegação) */}
        <Button
          variant="ghost"
          size="sm"
          className={`${baseLink} ${user ? activeClass : inactiveClass} !bg-transparent !shadow-none !border-none`}
          onClick={user ? handleSignOut : handleSignIn}
          aria-label={user ? 'Sair' : 'Entrar com Google'}
          disabled={loading}
        >
          <FontAwesomeIcon icon={user ? faRightFromBracket : faRightToBracket} className="text-lg" />
          <span>{loading ? '...' : user ? 'Sair' : 'Entrar'}</span>
        </Button>
      </div>
    </nav>
  )
}