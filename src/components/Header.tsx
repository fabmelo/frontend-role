import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMotorcycle } from '@fortawesome/free-solid-svg-icons'
import LoginButton from './LoginButton'
import OfflineIndicator from './OfflineIndicator'

/**
 * Header component
 * Minimalist, fluid and aligned to the brand colors.
 */
export default function Header() {
  return (
    <header className="navbar sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="navbar-container">
        <Link to="/" className="flex items-center gap-2">
          <FontAwesomeIcon icon={faMotorcycle} className="text-brand-black text-2xl" />
          <span className="font-bold text-lg">Rôles de Moto</span>
        </Link>
        {/* Hide the header nav on small screens; use bottom navigation instead */}
        <nav className="hidden md:flex items-center gap-4">
          <Link to="/roles" className="hover:underline">Rôles</Link>
          <Link to="/roles/create" className="hover:underline">Novo Rôle</Link>
          <Link to="/profile" className="hover:underline">Perfil</Link>
          <OfflineIndicator />
          <LoginButton />
        </nav>
      </div>
    </header>
  )
}