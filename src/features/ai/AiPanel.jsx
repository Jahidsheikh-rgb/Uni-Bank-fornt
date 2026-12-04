import { useState } from 'react'
import { Bot, ChevronDown, FileText, Loader2, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

/**
 * "Study helper" under the reader: every question found in the paper, the page it is on (click to jump there),
 * and a worked solution from a free AI model. Solutions are saved, so each question is only ever solved once.
 */
export default function AiPanel({ paperId, onJump }) {
  const { t } = usePrefs()
  const { getToken } = useAuth()
  const [open, setOpen] = useState(null) // idx of the expanded question
  const [answers, setAnswers] = useState({}) // idx → { text, model, cached }
  const [busy, setBusy] = useState(null)
  const [errors, setErrors] = useState({})

  const { data, error, loading, reload } = useAsync(async (signal) => (await api(`/ai/papers/${paperId}/questions`, { token: await getToken(), signal })).data, [paperId])

  const solve = async (idx) => {
    setBusy(idx)
    setErrors((e) => ({ ...e, [idx]: '' }))
    try {
      const res = await api(`/ai/papers/${paperId}/questions/${idx}/solve`, { method: 'POST', token: await getToken(), timeout: 90_000 })
      setAnswers((a) => ({ ...a, [idx]: res.data }))
    } catch (err) {
      setErrors((e) => ({ ...e, [idx]: err.message }))
    } finally {
      setBusy(null)
    }
  }

  const items = data?.items ?? []
  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6" aria-labelledby="ai-h">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="ai-h" className="flex items-center gap-2 font-display text-xl font-semibold"><Bot className="size-5 text-brand" aria-hidden="true" /> {t('aip.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('aip.subtitle')}</p>
        </div>
        {data?.textStatus === 'pending' && <Button size="sm" variant="secondary" onClick={reload}><RefreshCw className="size-4" aria-hidden="true" /> {t('aip.refresh')}</Button>}
      </div>

      <div className="mt-5">
        {error ? <ErrorState message={error.message} onRetry={reload} /> : loading && !data ? <Skeleton className="h-32 w-full" /> : data.textStatus === 'pending' ? (
          <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-brand-strong"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> {t('aip.pending')}</p>
        ) : data.textStatus !== 'done' || items.length === 0 ? (
          <p className="flex items-start gap-2 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t('aip.none')}</p>
        ) : (
          <ol className="space-y-2.5">
            {items.map((q) => {
              const a = answers[q.idx]
              const isOpen = open === q.idx
              return (
                <li key={q.idx} className="rounded-xl border border-line">
                  <div className="flex items-start gap-3 p-3.5">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-sm font-bold text-brand-strong">{q.number || '·'}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm leading-relaxed ${isOpen ? '' : 'line-clamp-2'}`}>{q.text}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => onJump(q.page)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-semibold hover:bg-surface-2"><FileText className="size-3.5" aria-hidden="true" />{t('aip.goTo', { n: q.page })}</button>
                        {data.solve && (
                          <Button size="sm" variant={a || q.solved ? 'soft' : 'primary'} loading={busy === q.idx} onClick={() => { setOpen(q.idx); if (!a) solve(q.idx) }}>
                            {busy !== q.idx && <Sparkles className="size-4" aria-hidden="true" />} {a || q.solved ? t('aip.showSolution') : t('aip.solve')}
                          </Button>
                        )}
                        <button type="button" onClick={() => setOpen(isOpen ? null : q.idx)} aria-expanded={isOpen} aria-label={t('aip.toggle')} className="ml-auto inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2"><ChevronDown className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" /></button>
                      </div>
                      {errors[q.idx] && <p role="alert" className="mt-2 text-sm font-medium text-danger">{errors[q.idx]}</p>}
                    </div>
                  </div>
                  {isOpen && a && (
                    <div className="animate-fade-up border-t border-line bg-surface-2/60 p-4">
                      {/* Rendered as plain text: AI output is never treated as HTML. */}
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">{a.text}</div>
                      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted"><Sparkles className="size-3.5 text-accent" aria-hidden="true" />{t('aip.disclaimer')}{a.cached ? ` · ${t('aip.saved')}` : ''}</p>
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
        {data && !data.solve && data.textStatus === 'done' && items.length > 0 && <p className="mt-4 text-xs text-muted">{t('aip.noModel')}</p>}
      </div>
    </section>
  )
}
