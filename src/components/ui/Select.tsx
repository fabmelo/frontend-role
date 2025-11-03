import type { SelectHTMLAttributes } from 'react'

export type Option = { value: string; label: string }

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  helperText?: string
  error?: string
  options?: Option[]
  /** Optional id to attach to helper/error text for aria-describedby */
  feedbackId?: string
}

/**
 * Design System Select with label, options and error/helper support
 */
export default function Select({ label, helperText, error, feedbackId, options = [], className = '', ...rest }: SelectProps) {
  return (
    <div>
      {label && <label className="label" htmlFor={rest.id}>{label}</label>}
      <select className={`select ${className} ${error ? 'border-red-500 focus:ring-red-500' : ''}`} {...rest}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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