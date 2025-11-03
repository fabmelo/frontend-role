import { useEffect, useRef } from 'react'
import type { PropsWithChildren } from 'react'
import Button from './Button'

type ModalProps = PropsWithChildren<{
  isOpen: boolean
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void
  onCancel?: () => void
  confirmVariant?: 'primary' | 'outline' | 'ghost' | 'danger'
}>

/**
 * Simple Modal component with overlay and centered dialog.
 * Uses Tailwind classes and our Button component. No portal required for this project scale.
 */
export default function Modal({
  isOpen,
  title,
  description,
  children,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  confirmVariant = 'primary',
}: ModalProps) {
  // Hooks devem ser sempre chamados, independente de isOpen
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const titleId = title ? 'modal-title' : undefined
  const descId = description ? 'modal-desc' : undefined

  useEffect(() => {
    if (!isOpen) return
    const dialog = dialogRef.current
    if (!dialog) return
    // Foca o diálogo ao abrir
    dialog.focus()

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel?.()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onCancel])

  const confirmAs: 'primary' | 'outline' | 'ghost' =
    confirmVariant === 'outline' ? 'outline' : confirmVariant === 'ghost' ? 'ghost' : 'primary'

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descId}>
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div
        ref={dialogRef}
        className="relative bg-white rounded-lg shadow-lg w-[90%] max-w-md p-5"
        tabIndex={-1}
      >
        {title && <h3 id={titleId} className="text-lg font-semibold mb-2">{title}</h3>}
        {description && <p id={descId} className="text-gray-700 mb-3">{description}</p>}
        {children}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>{cancelText}</Button>
          <Button variant={confirmAs} onClick={onConfirm}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}