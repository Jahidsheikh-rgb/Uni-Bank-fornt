/** Accessible radio-group styled as a segmented control. */
export default function Segmented({ value, onChange, options, label, className = '' }) {
  const onKey = (e, i) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = options[(i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length]
    onChange(next.value)
    e.currentTarget.parentElement.querySelector(`[data-v="${next.value}"]`)?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex flex-wrap gap-1 rounded-xl border border-line bg-surface-2 p-1 ${className}`}>
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-v={o.value}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-all ${on ? 'bg-surface text-brand-strong shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            {o.icon && <o.icon className="size-4" aria-hidden="true" />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
