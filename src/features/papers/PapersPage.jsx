import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Pagination from '../../components/ui/Pagination'
import { CardSkeleton } from '../../components/ui/Skeleton'
import FilterPanel from './FilterPanel'
import PaperCard from './PaperCard'
import { listPapers } from './papersApi'
import useAsync from '../../hooks/useAsync'
import useDebounce from '../../hooks/useDebounce'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'
import { departmentLabel, examLabel, facultyLabel, levelLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatNumber, formatYear } from '../../lib/format'

const FILTER_KEYS = ['level', 'faculty', 'department', 'term', 'semester', 'examType', 'year']
const LIMIT = 12

export default function PapersPage() {
  const { t, lang } = usePrefs()
  const [sp, setSp] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  useDocumentTitle(t('nav.papers'))

  const q = sp.get('q') || ''
  const sort = sp.get('sort') || 'newest'
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1)
  const filters = useMemo(
    () => Object.fromEntries(FILTER_KEYS.map((k) => [k, sp.get(k) || ''])),
    [sp],
  )
  const activeCount = FILTER_KEYS.filter((k) => filters[k]).length

  // The search box is local state (instant typing) mirrored to the URL after a pause.
  const [qInput, setQInput] = useState(q)
  const debouncedQ = useDebounce(qInput, 350)
  useEffect(() => {
    if (debouncedQ.trim() === q.trim()) return
    setSp((prev) => {
      const next = new URLSearchParams(prev)
      if (debouncedQ.trim()) next.set('q', debouncedQ.trim())
      else next.delete('q')
      next.delete('page')
      return next
    }, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ])

  const update = (patch) =>
    setSp((prev) => {
      const next = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(patch)) {
        if (v) next.set(k, v)
        else next.delete(k)
      }
      if (!('page' in patch)) next.delete('page')
      return next
    })
  const applyFilters = (f) => update(Object.fromEntries(FILTER_KEYS.map((k) => [k, f[k] || ''])))
  const clearAll = () => {
    setQInput('')
    setSp({}, { replace: false })
  }

  const key = sp.toString()
  const { data, error, loading, reload } = useAsync(
    (signal) => listPapers({ q, sort, page, limit: LIMIT, ...filters }, { signal }),
    [key],
  )
  const papers = data?.data ?? []
  const meta = data?.meta

  const topRef = useRef(null)
  const goPage = (p) => {
    update({ page: p > 1 ? String(p) : '' })
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const chips = [
    ...(q ? [{ k: 'q', label: `“${q}”` }] : []),
    ...(filters.level ? [{ k: 'level', label: levelLabel(filters.level, lang) }] : []),
    ...(filters.faculty ? [{ k: 'faculty', label: facultyLabel(filters.faculty, lang) }] : []),
    ...(filters.department ? [{ k: 'department', label: departmentLabel(filters.department, lang) }] : []),
    ...(filters.term ? [{ k: 'term', label: termLabel(filters.term, lang) }] : []),
    ...(filters.semester ? [{ k: 'semester', label: semesterLabel(filters.semester, lang) }] : []),
    ...(filters.examType ? [{ k: 'examType', label: examLabel(filters.examType, lang) }] : []),
    ...(filters.year ? [{ k: 'year', label: formatYear(filters.year, lang) }] : []),
  ]
  const removeChip = (k) => {
    if (k === 'q') setQInput('')
    update({ [k]: '' })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10" ref={topRef}>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('papers.title')}</h1>
      <p className="mt-1.5 text-muted">{t('papers.subtitle')}</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative flex-1">
          <label htmlFor="q" className="sr-only">{t('search.label')}</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            id="q"
            type="search"
            value={qInput}
            maxLength={60}
            onChange={(e) => setQInput(e.target.value)}
            placeholder={t('search.placeholder')}
            className="min-h-12 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-base focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
          />
        </form>
        <div className="flex gap-3">
          <label className="sr-only" htmlFor="sort">{t('papers.sort')}</label>
          <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })} className="min-h-12 flex-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold sm:flex-none">
            <option value="newest">{t('sort.newest')}</option>
            <option value="popular">{t('sort.popular')}</option>
            <option value="year">{t('sort.year')}</option>
          </select>
          <Button variant="secondary" className="min-h-12 lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="size-4" aria-hidden="true" /> {t('filters.title')}
            {activeCount > 0 && <span className="ml-1 rounded-full bg-brand px-2 text-xs text-on-brand">{formatNumber(activeCount, lang)}</span>}
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block" aria-label={t('filters.title')}>
          <div className="sticky top-24 rounded-2xl border border-line bg-surface p-5 shadow-card">
            <FilterPanel filters={filters} onChange={applyFilters} onClear={clearAll} activeCount={activeCount} />
          </div>
        </aside>

        <section aria-label={t('papers.results')} aria-busy={loading}>
          {chips.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2" aria-label={t('filters.active')}>
              {chips.map((c) => (
                <li key={c.k}>
                  <button type="button" onClick={() => removeChip(c.k)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-soft px-3 text-sm font-semibold text-brand-strong hover:opacity-80" aria-label={`${t('filters.remove')}: ${c.label}`}>
                    {c.label} <X className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="mb-4 text-sm text-muted" aria-live="polite">
            {meta ? t('papers.count', { n: formatNumber(meta.total, lang) }) : '\u00a0'}
          </p>

          {error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : !data && loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}</div>
          ) : papers.length === 0 ? (
            <EmptyState icon={SearchX} title={t('papers.empty.title')} action={chips.length ? <Button variant="secondary" onClick={clearAll}>{t('filters.clear')}</Button> : <Button to="/upload">{t('nav.upload')}</Button>}>
              {t('papers.empty.text')}
            </EmptyState>
          ) : (
            <div className={`grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
              {papers.map((p, i) => <PaperCard key={p.id} paper={p} index={i} />)}
            </div>
          )}

          {meta && <Pagination page={meta.page} pages={meta.pages} onChange={goPage} />}
        </section>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title={t('filters.title')}
        footer={<Button onClick={() => setFiltersOpen(false)}>{t('filters.show', { n: formatNumber(meta?.total ?? 0, lang) })}</Button>}
      >
        <FilterPanel filters={filters} onChange={applyFilters} onClear={clearAll} activeCount={activeCount} />
      </Modal>
    </div>
  )
}
