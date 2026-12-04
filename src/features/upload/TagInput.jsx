import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { FieldError } from '../../components/ui/Field'
import usePrefs from '../../hooks/usePrefs'
import { LIMITS } from '../../config'

export default function TagInput({ tags, onChange, error }) {
  const { t } = usePrefs()
  const [text, setText] = useState('')
  const full = tags.length >= LIMITS.maxTags

  const add = (raw) => {
    const clean = raw.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-').slice(0, LIMITS.tagMaxLength)
    if (clean && !tags.includes(clean) && !full) onChange([...tags, clean])
    setText('')
  }
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(text)
    } else if (e.key === 'Backspace' && !text && tags.length) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
    <div>
      <label htmlFor="tag-input" className="mb-1.5 block text-sm font-semibold">{t('upload.topics')}</label>
      <div className="flex gap-2">
        <input
          id="tag-input"
          value={text}
          maxLength={LIMITS.tagMaxLength}
          disabled={full}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text.trim() && add(text)}
          placeholder={full ? t('upload.topicsFull') : t('upload.topicsPlaceholder')}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby="tag-hint"
          className={`min-h-11 w-full rounded-xl border bg-surface px-3.5 text-base focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 disabled:opacity-60 ${error ? 'border-danger' : 'border-line'}`}
        />
        <button type="button" onClick={() => add(text)} disabled={full || !text.trim()} aria-label={t('upload.addTopic')} className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface hover:bg-surface-2 disabled:opacity-50">
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>
      <p id="tag-hint" className="mt-1.5 text-sm text-muted">{t('upload.topicsHint', { n: LIMITS.maxTags })}</p>
      {tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="inline-flex items-center gap-1 rounded-lg bg-brand-soft py-1 pl-3 pr-1 text-sm font-semibold text-brand-strong">
              #{tag}
              <button type="button" onClick={() => onChange(tags.filter((x) => x !== tag))} aria-label={`${t('filters.remove')}: ${tag}`} className="flex size-7 items-center justify-center rounded-md hover:bg-brand/15">
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <FieldError>{error}</FieldError>
    </div>
  )
}
