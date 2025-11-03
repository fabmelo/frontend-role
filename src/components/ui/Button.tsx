import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconProp } from '@fortawesome/fontawesome-svg-core'

type ButtonVariant = 'primary' | 'outline' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

export type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant
    size?: ButtonSize
    leftIcon?: IconProp
    rightIcon?: IconProp
    loading?: boolean
  }
>

/**
 * Design System Button
 * - Variants: primary, outline, ghost
 * - Sizes: sm, md, lg
 * - Optional left/right icons via FontAwesome
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading,
  className = '',
  ...rest
}: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'outline'
      ? 'btn-outline'
      : 'btn-ghost'

  // Base .btn já define px-4 py-3 e font-bold; md não precisa ajustar.
  const sizeClass = size === 'sm' ? 'text-sm px-3 py-2' : size === 'lg' ? 'text-lg px-5 py-4' : ''

  return (
    <button className={`${variantClass} ${sizeClass} ${className}`} {...rest}>
      {leftIcon && <FontAwesomeIcon icon={leftIcon} />}
      {loading ? 'Carregando...' : children}
      {rightIcon && <FontAwesomeIcon icon={rightIcon} />}
    </button>
  )
}