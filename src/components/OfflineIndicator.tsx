import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWifi } from '@fortawesome/free-solid-svg-icons'
import { usePWA } from '../hooks/usePWA'

/**
 * Indicador compacto de estado offline.
 * Aparece no header quando o navegador está offline.
 */
export default function OfflineIndicator() {
  const { online } = usePWA()
  if (online) return null
  return (
    <span className="badge-muted" title="Você está offline">
      <FontAwesomeIcon icon={faWifi} className="mr-1 text-red-600" />
      Offline
    </span>
  )
}