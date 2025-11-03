import { useCallback, useMemo, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck, faCircleInfo, faTriangleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons'
import { ToastContext, type ToastContextValue } from '../../hooks/useToast'
import Button from './Button'

export type Toast = {
  id: string
  message: string
  type?: 'success' | 'info' | 'error'
  durationMs?: number
}

// Context and hook moved to hooks/useToast.ts to improve Fast Refresh behavior

function ToastItem({ toast, onClose }: { toast: Toast; onClose: (id: string) => void }) {
  const color = toast.type === 'success' ? 'bg-green-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-brand-primary'
  const icon = toast.type === 'success' ? faCircleCheck : toast.type === 'error' ? faTriangleExclamation : faCircleInfo
  return (
    <div className={`text-white rounded shadow flex items-start gap-3 px-4 py-3 ${color}`}>
      <FontAwesomeIcon icon={icon} className="mt-0.5" />
      <div className="flex-1 text-sm">{toast.message}</div>
      <Button variant="ghost" size="sm" className="!bg-transparent !text-white !px-2 !py-1" onClick={() => onClose(toast.id)} aria-label="Fechar alerta">
        <FontAwesomeIcon icon={faXmark} />
      </Button>
    </div>
  )
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const toast: Toast = { id, durationMs: 4000, type: 'info', ...t }
    setToasts((prev) => [...prev, toast])
    const ms = toast.durationMs!
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id))
    }, ms)
  }, [])

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const value = useMemo<ToastContextValue>(() => ({ addToast }), [addToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}