import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * Hook usePWA
 * - Captura o evento `beforeinstallprompt` para exibir UI de instalação
 * - Monitora instalação (`appinstalled`)
 * - Monitora estado de conectividade (online/offline)
 *
 * Retorna:
 * - canInstall: boolean indicando se o prompt de instalação pode ser exibido
 * - promptInstall: função que abre o prompt nativo de instalação
 * - installed: boolean indicando se o app já foi instalado
 * - online: estado atual de conectividade
 */
export function usePWA() {
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null)
  const [canInstall, setCanInstall] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [online, setOnline] = useState<boolean>(navigator.onLine)

  const promptInstall = useCallback(async () => {
    const dp = deferredPromptRef.current
    if (!dp) return
    // Mostra o prompt nativo de instalação
    await dp.prompt()
    const choiceResult = await dp.userChoice
    // Após uso, invalida o prompt para evitar reuso incorreto
    deferredPromptRef.current = null
    setCanInstall(false)
    // Opcional: logar decisão do usuário
    console.debug('[PWA] Install choice:', choiceResult.outcome)
  }, [])

  useEffect(() => {
    // Ouve antes do prompt de instalação
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      deferredPromptRef.current = e as BeforeInstallPromptEvent
      setCanInstall(true)
      console.debug('[PWA] beforeinstallprompt')
    }

    // Ouve quando a app é instalada
    const onAppInstalled = () => {
      setInstalled(true)
      setCanInstall(false)
      console.debug('[PWA] appinstalled')
    }

    // Conectividade
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return { canInstall, promptInstall, installed, online }
}

// Tipagem do evento de instalação (não exposta por padrão no TS)
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt: () => Promise<void>
}