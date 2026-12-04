import { ChevronLeft, ChevronRight } from 'lucide-react'
import usePrefs from '../../hooks/usePrefs'
import { formatNumber } from '../../lib/format'

export default function Pagination({ page, pages, onChange }) {
  const { t, lang } = usePrefs()
  if (pages <= 1) return null
  const btn =
    'inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-45'
  return (
    <nav aria-label={t('common.pagination')} className="mt-8 flex items-center justify-center gap-3">
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="size-4" aria-hidden="true" /> {t('common.prev')}
      </button>
      <span className="min-w-24 text-center text-sm text-muted" aria-live="polite">
        {t('common.pageOf', { page: formatNumber(page, lang), pages: formatNumber(pages, lang) })}
      </span>
      <button type="button" className={btn} disabled={page >= pages} onClick={() => onChange(page + 1)}>
        {t('common.next')} <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
