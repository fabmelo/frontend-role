import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDownload, faCheck } from '@fortawesome/free-solid-svg-icons'
import { usePWA } from '../hooks/usePWA'
import Button from './ui/Button'
import { useState } from 'react'

/**
 * Banner de instalação PWA.
 * Exibe quando há `beforeinstallprompt` disponível e o app ainda não está instalado.
 */
export default function PWAInstallPrompt() {
  const { canInstall, promptInstall, installed } = usePWA()
  const [dismissed, setDismissed] = useState(false)

  if (!canInstall || installed || dismissed) return null

  return (
    <div className="border-b bg-white">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <FontAwesomeIcon icon={faDownload} className="text-brand-black" />
          <span>Instale este aplicativo para uma experiência rápida e offline.</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={promptInstall}>
            <FontAwesomeIcon icon={faDownload} />
            <span className="ml-1">Instalar</span>
          </Button>
          <Button variant="outline" onClick={() => setDismissed(true)}>
            <FontAwesomeIcon icon={faCheck} />
            <span className="ml-1">Agora não</span>
          </Button>
        </div>
      </div>
    </div>
  )
}