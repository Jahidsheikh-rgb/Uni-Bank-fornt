import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Coins, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import { Field } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Skeleton from '../../components/ui/Skeleton'
import PdfReader from '../reader/PdfReader'
import { STATUS_TONE } from '../dashboard/statusMeta'
import useFileSource from '../papers/useFileSource'
import { getPaper } from '../papers/papersApi'
import { api } from '../../lib/api'
import { departmentLabel, examLabel, facultyLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatBytes, formatDate, formatYear } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

/** Read the whole paper first, then approve or reject — and jump straight to the next one in the queue. */
export default function AdminReviewPage() {
  const { id } = useParams()
  const { t, lang } = usePrefs()
  const navigate = useNavigate()
  const { getToken, me } = useAuth()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(null)
  useDocumentTitle(t('admin.readReview'))

  const paper = useAsync(async (signal) => (await getPaper(id, { signal, token: await getToken() })).data, [id])
  const queue = useAsync(async (signal) => (await api('/admin/questions?status=pending&limit=50', { token: await getToken(), signal })).data.map((p) => p.id), [id])
  const { fetchBlob, getSource } = useFileSource('/questions', id)

  const others = (queue.data ?? []).filter((x) => x !== id)
  const nextId = others[0]

  const decide = async (kind) => {
    setBusy(kind)
    try {
      const token = await getToken()
      const res = await api(`/admin/questions/${id}/${kind}`, { method: 'POST', token, ...(kind === 'reject' ? { body: { reason: reason.trim() } } : {}) })
      toast.success(kind === 'approve' ? (res.rewarded ? t('admin.approvedRewarded', { n: me?.costs?.upload ?? 10 }) : t('admin.approved')) : t('admin.rejected'))
      setRejecting(false)
      navigate(nextId ? `/admin/review/${nextId}` : '/admin', { replace: true })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(null)
    }
  }

  const p = paper.data
  if (paper.error) return <div className="mx-auto max-w-2xl px-4 py-16"><ErrorState message={paper.error.message} onRetry={paper.reload} /><p className="mt-6 text-center"><Link to="/admin" className="font-semibold text-brand-strong hover:underline">{t('admin.backToAdmin')}</Link></p></div>
  if (!p) return <div className="mx-auto max-w-7xl px-4 py-10"><Skeleton className="h-8 w-1/3" /><Skeleton className="mt-6 h-96 w-full" /></div>

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to="/admin" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-strong"><ArrowLeft className="size-4" aria-hidden="true" /> {t('admin.backToAdmin')}</Link>

      <div className="mt-2 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="min-w-0 lg:order-1">
          <PdfReader key={id} fetchBlob={fetchBlob} getSource={getSource} size={p.fileSize} storageKey={`review:${id}`} title={`${p.courseCode} — ${p.courseName}`} autoStart />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:order-2" aria-label={t('admin.decision')}>
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs font-bold">{p.courseCode}</span>
              <Badge tone={STATUS_TONE[p.status]}>{t(`status.${p.status}`)}</Badge>
            </div>
            <h1 className="mt-2 font-display text-xl font-bold leading-snug">{p.courseName}</h1>
            <dl className="mt-4 space-y-2.5 text-sm">
              {[
                [t('filters.faculty'), facultyLabel(p.faculty, lang)],
                [t('filters.department'), departmentLabel(p.department, lang)],
                [t('paper.session'), `${termLabel(p.term, lang)} ${formatYear(p.year, lang)} · ${semesterLabel(p.semester, lang)}`],
                [t('filters.examType'), examLabel(p.examType, lang)],
                [t('paper.file'), `PDF · ${formatBytes(p.fileSize)}`],
                [t('paper.sharedBy'), `${p.uploaderName}${p.uploaderEmail ? ` (${p.uploaderEmail})` : ''}`],
                [t('admin.submitted'), formatDate(p.createdAt, lang)],
              ].map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
            </dl>
            {p.tags?.length > 0 && <ul className="mt-3 flex flex-wrap gap-1.5">{p.tags.map((tag) => <li key={tag} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">#{tag}</li>)}</ul>}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <p className="flex items-start gap-2 text-sm text-muted"><Coins className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />{t('admin.approveInfo', { n: me?.costs?.upload ?? 10 })}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button onClick={() => decide('approve')} loading={busy === 'approve'} disabled={p.status === 'approved' || !!busy}><Check className="size-4" aria-hidden="true" /> {t('admin.approve')}</Button>
              <Button variant="secondary" onClick={() => setRejecting(true)} disabled={p.status === 'rejected' || !!busy}><X className="size-4" aria-hidden="true" /> {t('admin.reject')}</Button>
            </div>
            <p className="mt-3 text-center text-xs text-muted">{nextId ? t('admin.nextInQueue', { n: others.length }) : t('admin.lastInQueue')}</p>
          </div>
        </aside>
      </div>

      <Modal open={rejecting} onClose={() => setRejecting(false)} size="sm" title={t('admin.rejectTitle')} footer={<><Button variant="ghost" onClick={() => setRejecting(false)}>{t('common.cancel')}</Button><Button variant="danger" onClick={() => decide('reject')} disabled={reason.trim().length < 3} loading={busy === 'reject'}>{t('admin.reject')}</Button></>}>
        <Field as="textarea" rows={3} maxLength={200} data-autofocus label={t('admin.reason')} hint={t('admin.reasonHint')} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </div>
  )
}
