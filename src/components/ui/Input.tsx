import type { InputHTMLAttributes } from 'react'

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  helperText?: string
  error?: string
  /** Optional id to attach to helper/error text for aria-describedby */
  feedbackId?: string
}

/**
 * Design System Input with label and error/helper texts
 */
export default function Input({ label, helperText, error, feedbackId, className = '', ...rest }: InputProps) {
  return (
    <div>
      {label && <label className="label" htmlFor={rest.id}>{label}</label>}
      <input className={`input ${className} ${error ? 'border-red-500 focus:ring-red-500' : ''}`} {...rest} />
      {helperText && !error && (
        <p className="helper-text" id={feedbackId} aria-live="polite" role="status">
          {helperText}
        </p>
      )}
      {error && (
        <p className="error-text" id={feedbackId} aria-live="assertive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}