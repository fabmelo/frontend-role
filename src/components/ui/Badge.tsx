import type { PropsWithChildren } from 'react'

type BadgeVariant = 'brand' | 'muted'

export type BadgeProps = PropsWithChildren<{
  variant?: BadgeVariant
  className?: string
}>

/**
 * Design System Badge
 */
export default function Badge({ variant = 'brand', className = '', children }: BadgeProps) {
  const variantClass = variant === 'brand' ? 'badge-brand' : 'badge-muted'
  return <span className={`${variantClass} ${className}`}>{children}</span>
}