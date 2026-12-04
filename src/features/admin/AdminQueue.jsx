import { useState } from 'react'
import { Check, ClipboardList, Eye, Inbox, RotateCcw, Trash2, UserCheck, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Countdown from '../../components/ui/Countdown'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Skeleton from '../../components/ui/Skeleton'
import { Field } from '../../components/ui/Field'
import AssignDialog from './AssignDialog'
import { STATUS_TONE } from '../dashboard/statusMeta'
import { api } from '../../lib/api'
import { departmentLabel, examLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatBytes, formatDate, formatYear } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

const TABS = ['pending', 'rejected', 'approved']

export default function AdminQueue() {
  const { t, lang } = usePrefs()
  const { getToken } = useAuth()
  const [tab, setTab] = useState('pending')
  const [page, setPage] = useState(1)
  const [rejecting, setRejecting] = useState(null)
  const [reason, setReason] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [assigning, setAssigning] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const list = useAsync(async (signal) => api(`/admin/questions?status=${tab}&page=${page}&limit=10`, { token: await getToken(), signal }), [tab, page])
  const items = list.data?.data ?? []
  const meta = list.data?.meta

  const act = async (id, fn, ok) => {
    setBusyId(id)
    try {
      await fn(await getToken())
      toast.success(ok)
      list.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }
  const approve = (p) => act(p.id, (token) => api(`/admin/questions/${p.id}/approve`, { method: 'POST', token }), p.status === 'rejected' ? t('queue.acceptedAgain') : t('admin.approved'))
  const reject = async () => {
    const p = rejecting
    await act(p.id, (token) => api(`/admin/questions/${p.id}/reject`, { method: 'POST', token, body: { reason: reason.trim() } }), t('queue.rejectedSent'))
    setRejecting(null)
    setReason('')
  }
  const remove = async () => {
    const p = deleting
    await act(p.id, (token) => api(`/questions/${p.id}`, { method: 'DELETE', token }), t('mine.deleted'))
    setDeleting(null)
  }

  return (
    <div>
      <div role="tablist" aria-label={t('admin.queue')} className="inline-flex rounded-xl border border-line bg-surface p-1">
        {TABS.map((s) => (
          <button key={s} role="tab" type="button" aria-selected={tab === s} onClick={() => { setTab(s); setPage(1) }} className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors ${tab === s ? 'bg-brand text-on-brand shadow-sm' : 'text-muted hover:text-ink'}`}>
            {s === 'rejected' ? t('queue.rejectedList') : t(`status.${s}`)}
          </button>
        ))}
      </div>
      {tab === 'rejected' && <p className="mt-3 rounded-xl bg-warn-soft px-4 py-2.5 text-sm font-medium text-warn">{t('queue.rejectedHint')}</p>}

      <div className="mt-6" role="tabpanel">
        {list.error ? <ErrorState message={list.error.message} onRetry={list.reload} /> : list.loading && !list.data ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>
        ) : items.length === 0 ? <EmptyState icon={Inbox} title={t('admin.empty')} /> : (
          <ul className="space-y-3">
            {items.map((p, i) => (
              <li key={p.id} className="animate-fade-up rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5" style={{ animationDelay: `${i * 40}ms` }}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs font-bold">{p.courseCode}</span>
                      <Badge tone={STATUS_TONE[p.status]}>{t(`status.${p.status}`)}</Badge>
                      {p.assignedTo && <Badge tone="brand"><UserCheck className="size-3" aria-hidden="true" />{t('queue.assignedTo', { name: p.assignedTo })}</Badge>}
                    </div>
                    <h2 className="mt-2 font-display text-lg font-semibold">{p.courseName}</h2>
                    <p className="mt-1 text-sm text-muted">{departmentLabel(p.department, lang)} · {termLabel(p.term, lang)} {formatYear(p.year, lang)} · {semesterLabel(p.semester, lang)} · {examLabel(p.examType, lang)}</p>
                    <p className="mt-1 break-all text-xs text-muted">{t('admin.by', { name: p.uploaderName || '—' })}{p.uploaderEmail ? ` (${p.uploaderEmail})` : ''} · {formatBytes(p.fileSize)} · {formatDate(p.createdAt, lang)}</p>
                    {p.reviewedBy && <p className="mt-1 text-xs text-muted">{t('queue.reviewedBy', { name: p.reviewedBy })}</p>}
                    {p.status === 'rejected' && (
                      <div className="mt-3 space-y-1.5 rounded-xl bg-danger-soft px-3 py-2.5 text-sm">
                        {p.rejectionReason && <p className="text-danger"><b>{t('mine.reason')}:</b> {p.rejectionReason}</p>}
                        {p.deleteAt && <Countdown deleteAt={p.deleteAt} />}
                      </div>
                    )}
                  </div>
                  <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                    <Button to={`/admin/review/${p.id}`} size="sm" variant={p.status === 'pending' ? 'primary' : 'secondary'}><Eye className="size-4" aria-hidden="true" /> {t('admin.readReview')}</Button>
                    {p.status === 'pending' && !p.assignedTo && <Button size="sm" variant="secondary" onClick={() => setAssigning(p)}><ClipboardList className="size-4" aria-hidden="true" /> {t('queue.assign')}</Button>}
                    {p.status !== 'approved' && (
                      <Button size="sm" variant="soft" onClick={() => approve(p)} loading={busyId === p.id}>
                        {p.status === 'rejected' ? <RotateCcw className="size-4" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} {p.status === 'rejected' ? t('queue.acceptAgain') : t('admin.approve')}
                      </Button>
                    )}
                    {p.status !== 'rejected' && <Button variant="secondary" size="sm" onClick={() => setRejecting(p)} disabled={busyId === p.id}><X className="size-4" aria-hidden="true" /> {t('admin.reject')}</Button>}
                    <Button variant="ghost" size="sm" className="text-danger" onClick={() => setDeleting(p)} aria-label={`${t('common.delete')}: ${p.courseName}`}><Trash2 className="size-4" aria-hidden="true" /></Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {meta && <Pagination page={meta.page} pages={meta.pages} onChange={setPage} />}
      </div>

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} size="sm" title={t('admin.rejectTitle')} footer={<><Button variant="ghost" onClick={() => setRejecting(null)}>{t('common.cancel')}</Button><Button variant="danger" onClick={reject} disabled={reason.trim().length < 3} loading={busyId === rejecting?.id}>{t('queue.rejectAndTell')}</Button></>}>
        <Field as="textarea" rows={3} maxLength={200} data-autofocus label={t('admin.reason')} hint={t('queue.reasonHint')} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} size="sm" title={t('mine.deleteTitle')} footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>{t('common.cancel')}</Button><Button variant="danger" onClick={remove} loading={busyId === deleting?.id}>{t('common.delete')}</Button></>}>
        <p>{t('mine.deleteText', { name: deleting?.courseName ?? '' })}</p>
      </Modal>
      {assigning && <AssignDialog open paper={assigning} onClose={() => setAssigning(null)} onDone={list.reload} />}
    </div>
  )
}
