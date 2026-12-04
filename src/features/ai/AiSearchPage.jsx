import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bot, FileText, Lock, Search, SearchX, Sparkles } from 'lucide-react'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import { PROGRAMS, departmentLabel, examLabel, termLabel } from '../../lib/constants'
import { formatYear } from '../../lib/format'
import { toQuery } from '../papers/papersApi'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDebounce from '../../hooks/useDebounce'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Highlights the search words using real <mark> elements (never innerHTML, so paper text can't inject markup). */
function Highlight({ text, query }) {
  const parts = useMemo(() => {
    const words = query.split(/\s+/).filter((w) => w.length > 1).map(esc)
    if (!words.length) return [text]
    return text.split(new RegExp(`(${words.join('|')})`, 'gi'))
  }, [text, query])
  const words = query.toLowerCase().split(/\s+/)
  return parts.map((p, i) => (words.includes(p.toLowerCase()) ? <mark key={i} className="rounded bg-accent-soft px-0.5 text-ink">{p}</mark> : <span key={i}>{p}</span>))
}

export default function AiSearchPage() {
  const { t, lang } = usePrefs()
  const { user } = useAuth()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || ''
  const department = sp.get('department') || ''
  const [input, setInput] = useState(q)
  const debounced = useDebounce(input, 450)
  useDocumentTitle(t('nav.ask'))

  useEffect(() => {
    const v = debounced.trim()
    if (v !== q.trim()) setSp((prev) => { const n = new URLSearchParams(prev); if (v) n.set('q', v); else n.delete('q'); return n }, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  const status = useAsync((signal) => api('/ai/status', { signal }).then((r) => r.data).catch(() => null), [])
  const ready = !!user && q.trim().length >= 2
  const { data, error, loading, reload } = useAsync(
    async (signal) => (ready ? (await api(`/ai/search${toQuery({ q: q.trim(), department })}`, { signal, token: await user.getIdToken() })).data : null),
    [q, department, ready],
  )
  const hits = data ?? []

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="text-center">
        <span className="mx-auto mb-4 flex size-14 animate-float items-center justify-center rounded-2xl bg-brand-soft text-brand-strong"><Bot className="size-7" aria-hidden="true" /></span>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('ask.title')}</h1>
        <p className="mx-auto mt-2 max-w-2xl text-muted">{t('ask.subtitle')}</p>
      </div>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-[1fr_16rem]">
        <div className="relative">
          <label htmlFor="ask-q" className="sr-only">{t('ask.label')}</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="ask-q" type="search" value={input} maxLength={100} onChange={(e) => setInput(e.target.value)} placeholder={t('ask.placeholder')} className="min-h-12 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-base focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15" />
        </div>
        <select aria-label={t('filters.department')} value={department} onChange={(e) => setSp((prev) => { const n = new URLSearchParams(prev); if (e.target.value) n.set('department', e.target.value); else n.delete('department'); return n }, { replace: true })} className="min-h-12 rounded-xl border border-line bg-surface px-3 text-sm font-semibold">
          <option value="">{t('filters.allPrograms')}</option>
          {PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
        </select>
      </form>

      {status.data && (
        <p className="mx-auto mt-3 flex max-w-3xl items-center gap-2 text-xs text-muted">
          <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
          {status.data.solve ? t('ask.aiOn', { n: status.data.dailyLimit }) : t('ask.aiOff')}
        </p>
      )}

      <div className="mt-8" aria-busy={loading} aria-live="polite">
        {!user ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
            <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-strong"><Lock className="size-6" aria-hidden="true" /></span>
            <h2 className="font-display text-xl font-semibold">{t('ask.signIn')}</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">{t('ask.signInText')}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3"><Button to="/login" state={{ from: '/ask' }}>{t('nav.signIn')}</Button><Button to="/register" variant="secondary">{t('nav.signUp')}</Button></div>
          </div>
        ) : !ready ? (
          <EmptyState icon={Search} title={t('ask.start')}>{t('ask.startText')}</EmptyState>
        ) : error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <CardSkeleton key={i} />)}</div>
        ) : hits.length === 0 ? (
          <EmptyState icon={SearchX} title={t('ask.none')}>{t('ask.noneText')}</EmptyState>
        ) : (
          <ul className="space-y-3">
            {hits.map((h, i) => (
              <li key={`${h.paper}-${h.idx}`} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                <Link to={`/papers/${h.paper}?page=${h.page}`} className="lift block rounded-2xl border border-line bg-surface p-4 shadow-card hover:border-brand/40 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono font-bold">{h.courseCode}</span>
                    <span className="font-semibold">{h.courseName}</span>
                    <span className="text-muted">· {termLabel(h.term, lang)} {formatYear(h.year, lang)} · {examLabel(h.examType, lang)}</span>
                  </div>
                  <p className="mt-3 leading-relaxed">
                    {h.number && <b className="mr-1.5 text-brand-strong">{t('ask.q', { n: h.number })}</b>}
                    <Highlight text={h.snippet} query={q} />
                  </p>
                  <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5"><FileText className="size-3.5" aria-hidden="true" />{departmentLabel(h.department, lang)} · {t('ask.page', { n: h.page })}</span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-strong">{t('ask.openAt')} <ArrowRight className="size-4" aria-hidden="true" /></span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
