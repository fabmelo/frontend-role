import type { PropsWithChildren, ReactNode } from 'react'

export type CardProps = PropsWithChildren<{
  title?: ReactNode
  actions?: ReactNode
  className?: string
}>

/**
 * Design System Card with header and body
 */
export default function Card({ title, actions, className = '', children }: CardProps) {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          <div className="font-semibold">{title}</div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  )
}