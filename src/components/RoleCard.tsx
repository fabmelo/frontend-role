import { tsToDate, type Role, statusToLabel } from '../services/roles'
import Badge from './ui/Badge'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLocationDot, faClock, faRoad, faUsers, faArrowRight } from '@fortawesome/free-solid-svg-icons'
import { Link } from 'react-router-dom'

/**
 * RoleCard
 * - Apresenta resumo do rôle com ícones Font Awesome
 * - Título, local, data/horário, distância/tolerância e ponto de encontro
 */
export default function RoleCard({ role }: { role: Role }) {
  const start = tsToDate(role.startTime)
  const when = start ? start.toLocaleString() : 'Data/horário não definido'
  const statusLabel = statusToLabel(role.status)

  return (
    <Link
      to={`/roles/${role.id}`}
      className="card group focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-2"
      aria-label={`Abrir detalhe do rôle ${role.title}`}
    >
      <div className="card-header flex items-center justify-between">
        <span className="font-medium group-hover:text-brand-primary transition-colors">{role.title}</span>
        <div className="flex items-center gap-2">
          <Badge variant="muted" className="text-xs">{statusLabel}</Badge>
          <FontAwesomeIcon icon={faArrowRight} className="text-gray-400 group-hover:text-brand-primary transition-colors" />
        </div>
      </div>
      <div className="card-body text-sm text-gray-700 grid gap-1">
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faLocationDot} className="text-brand-primary" />
          <span>
            {role.city}/{role.state}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faClock} className="text-brand-primary" />
          <span>{when}</span>
        </div>
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faRoad} className="text-brand-primary" />
          <span>
            {role.distanceKm} km | tolerância: {role.toleranceMin} min
          </span>
        </div>
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faUsers} className="text-brand-primary" />
          <span>Ponto de encontro: {role.meetingPoint}</span>
        </div>
      </div>
    </Link>
  )
}