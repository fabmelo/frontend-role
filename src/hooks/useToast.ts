import { createContext, useContext } from 'react'

export type ToastContextValue = {
  addToast: (t: { message: string; type?: 'success' | 'info' | 'error'; durationMs?: number }) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}