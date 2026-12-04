import { useId } from 'react'
import { AlertCircle } from 'lucide-react'

const base =
  'w-full min-h-11 rounded-xl border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15'

export function FieldError({ id, children }) {
  if (!children) return null
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-danger">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/** Label + control + hint + error with correct aria wiring. `as` = 'input' | 'select' | 'textarea'. */
export function Field({ label, hint, error, as: Tag = 'input', className = '', right, children, ...rest }) {
  const uid = useId()
  const id = rest.id || uid
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">{label}</label>
      <div className="relative">
        <Tag
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${base} ${error ? 'border-danger' : 'border-line'} ${right ? 'pr-12' : ''}`}
          {...rest}
        >
          {children}
        </Tag>
        {right && <div className="absolute inset-y-0 right-1 flex items-center">{right}</div>}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      <FieldError id={`${id}-err`}>{error}</FieldError>
    </div>
  )
}
