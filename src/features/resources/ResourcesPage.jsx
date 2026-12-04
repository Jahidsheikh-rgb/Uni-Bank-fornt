import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookMarked, Download, FileText, Library, Search, SearchX } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Pagination from '../../components/ui/Pagination'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import { PROGRAMS, departmentLabel } from '../../lib/constants'
import { formatBytes, formatNumber } from '../../lib/format'
import { toQuery } from '../papers/papersApi'
import useAsync from '../../hooks/useAsync'
import useDebounce from '../../hooks/useDebounce'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const TYPES = ['book', 'note']

export default function ResourcesPage() {
  const { t, lang } = usePrefs()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || ''
  const type = sp.get('type') || ''
  const dept = sp.get('department') || ''
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1)
  const [qInput, setQInput] = useState(q)
  const debounced = useDebounce(qInput, 350)
  useDocumentTitle(t('nav.resources'))

  const update = (patch) =>
    setSp((prev) => {
      const next = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k))
      if (!('page' in patch)) next.delete('page')
      return next
    }, { replace: true })

  useEffect(() => {
    if (debounced.trim() !== q.trim()) update({ q: debounced.trim() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  const { data, error, loading, reload } = useAsync((signal) => api(`/resources${toQuery({ q, type, department: dept, page, limit: 12 })}`, { signal }), [q, type, dept, page])
  const items = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('res.title')}</h1>
      <p className="mt-1.5 max-w-2xl text-muted">{t('res.subtitle')}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_11rem] lg:grid-cols-[1fr_11rem_20rem]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <label htmlFor="res-q" className="sr-only">{t('search.label')}</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="res-q" type="search" value={qInput} maxLength={60} onChange={(e) => setQInput(e.target.value)} placeholder={t('res.search')} className="min-h-11 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-base focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15" />
        </div>
        <select aria-label={t('res.type')} value={type} onChange={(e) => update({ type: e.target.value })} className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-semibold">
          <option value="">{t('res.allTypes')}</option>
          {TYPES.map((x) => <option key={x} value={x}>{t(`res.type.${x}`)}</option>)}
        </select>
        <select aria-label={t('filters.department')} value={dept} onChange={(e) => update({ department: e.target.value })} className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-semibold">
          <option value="">{t('filters.allPrograms')}</option>
          <option value="general">{t('res.general')}</option>
          {PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
        </select>
      </div>

      <div className="mt-8" aria-busy={loading}>
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data && loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)}</div>
        ) : items.length === 0 ? (
          <EmptyState icon={q || type || dept ? SearchX : Library} title={q || type || dept ? t('papers.empty.title') : t('res.empty.title')}>{q || type || dept ? t('papers.empty.text') : t('res.empty.text')}</EmptyState>
        ) : (
          <ul className={`grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
            {items.map((r, i) => {
              const Icon = r.type === 'book' ? BookMarked : FileText
              return (
                <li key={r.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
                  <Link to={`/resources/${r.id}`} className="lift flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card hover:border-brand/40">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"><Icon className="size-5" aria-hidden="true" /></span>
                      <Badge tone={r.type === 'book' ? 'accent' : 'brand'}>{t(`res.type.${r.type}`)}</Badge>
                    </div>
                    <h2 className="mt-4 font-display text-lg font-semibold leading-snug">{r.title}</h2>
                    {r.author && <p className="mt-1 text-sm text-muted">{r.author}</p>}
                    <p className="mt-3 line-clamp-2 text-sm">{r.courseCode && <span className="font-mono font-bold">{r.courseCode} · </span>}{departmentLabel(r.department, lang)}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-muted">
                      <span className="inline-flex items-center gap-3">
                        <span>{formatBytes(r.fileSize)}</span>
                        <span className="inline-flex items-center gap-1"><Download className="size-3.5" aria-hidden="true" />{formatNumber(r.downloads, lang)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-strong">{t('paper.open')} <ArrowRight className="size-4" aria-hidden="true" /></span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {meta && <Pagination page={meta.page} pages={meta.pages} onChange={(p) => update({ page: p > 1 ? String(p) : '' })} />}
      </div>
    </div>
  )
}
