import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ClipboardCheck, ClipboardList, Eye, FileText, UploadCloud } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { Field } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Segmented from '../../components/ui/Segmented'
import Skeleton from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import { formatDate, formatNumber } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const RESULT_TONE = { approved: 'success', rejected: 'danger', uploaded: 'brand', done: 'brand' }
const taskIcon = { review: Eye, resource: UploadCloud, other: ClipboardList }

/** A moderator sees ONLY the work an admin assigned to them — nothing else on the site is theirs to manage. */
export default function ModeratorPage() {
  const { t, lang } = usePrefs()
  const { getToken, me } = useAuth()
  const [status, setStatus] = useState('open')
  const [page, setPage] = useState(1)
  const [completing, setCompleting] = useState(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  useDocumentTitle(t('nav.moderator'))

  const list = useAsync(async (signal) => api(`/staff/tasks?status=${status}&page=${page}&limit=10`, { token: await getToken(), signal }), [status, page])
  const items = list.data?.data ?? []

  const complete = async () => {
    setBusy(true)
    try {
      await api(`/staff/tasks/${completing.id}/complete`, { method: 'POST', token: await getToken(), body: { note: note.trim() } })
      toast.success(t('mod.completedSent'))
      setCompleting(null)
      setNote('')
      list.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('mod.title')}</h1>
      <p className="mt-1.5 text-muted">{t('mod.subtitle', { name: me?.name ?? '' })}</p>

      <div className="mt-6"><Segmented label={t('mod.title')} value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: 'open', label: t('tasks.open') }, { value: 'completed', label: t('tasks.completed') }]} /></div>

      <div className="mt-6" aria-busy={list.loading}>
        {list.error ? <ErrorState message={list.error.message} onRetry={list.reload} /> : !list.data ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>
        ) : items.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title={status === 'open' ? t('mod.empty') : t('mod.emptyDone')}>{status === 'open' ? t('mod.emptyText') : ''}</EmptyState>
        ) : (
          <ul className="space-y-3">
            {items.map((k, i) => {
              const Icon = taskIcon[k.type] ?? ClipboardList
              return (
                <li key={k.id} className="animate-fade-up rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5" style={{ animationDelay: `${i * 40}ms` }}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"><Icon className="size-5" aria-hidden="true" /></span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-semibold">{k.title}<Badge tone="neutral">{t(`tasks.type.${k.type}`)}</Badge>{k.result && <Badge tone={RESULT_TONE[k.result] ?? 'neutral'}>{t(`tasks.result.${k.result}`)}</Badge>}</p>
                        {k.paperInfo && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><FileText className="size-3.5" aria-hidden="true" />{k.paperInfo.courseCode} — {k.paperInfo.courseName}</p>}
                        {k.instructions && <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-sm">{k.instructions}</p>}
                        <p className="mt-2 text-xs text-muted">{t('mod.from', { name: k.createdBy.name })} · {formatDate(k.completedAt || k.createdAt, lang)}</p>
                        {k.note && <p className="mt-1 text-sm text-muted">“{k.note}”</p>}
                      </div>
                    </div>
                    {k.status === 'open' && (
                      <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                        {k.type === 'review' && <Button to={`/moderator/review/${k.id}`} size="sm"><Eye className="size-4" aria-hidden="true" /> {t('mod.openPaper')}</Button>}
                        {k.type === 'resource' && <Button to={`/moderator/upload/${k.id}`} size="sm"><UploadCloud className="size-4" aria-hidden="true" /> {t('mod.upload')}</Button>}
                        {k.type !== 'review' && <Button size="sm" variant="soft" onClick={() => setCompleting(k)}><Check className="size-4" aria-hidden="true" /> {t('mod.complete')}</Button>}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {list.data?.meta && <Pagination page={list.data.meta.page} pages={list.data.meta.pages} onChange={setPage} />}
        {status === 'open' && items.length > 0 && <p className="mt-6 text-sm text-muted">{t('mod.count', { n: formatNumber(list.data.meta.total, lang) })} <Link to="/about" className="font-semibold text-brand-strong hover:underline">{t('mod.help')}</Link></p>}
      </div>

      <Modal open={!!completing} onClose={() => setCompleting(null)} size="sm" title={t('mod.completeTitle')} footer={<><Button variant="ghost" onClick={() => setCompleting(null)}>{t('common.cancel')}</Button><Button loading={busy} onClick={complete}><Check className="size-4" aria-hidden="true" /> {t('mod.sendComplete')}</Button></>}>
        <p className="mb-3 text-sm text-muted">{t('mod.completeText', { title: completing?.title ?? '' })}</p>
        <Field as="textarea" rows={3} maxLength={400} data-autofocus label={t('mod.note')} value={note} onChange={(e) => setNote(e.target.value)} />
      </Modal>
    </div>
  )
}
