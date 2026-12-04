import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import { Field } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Skeleton from '../../components/ui/Skeleton'
import PdfReader from '../reader/PdfReader'
import useFileSource from '../papers/useFileSource'
import { STATUS_TONE } from '../dashboard/statusMeta'
import { api } from '../../lib/api'
import { departmentLabel, examLabel, facultyLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatBytes, formatYear } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

function Body({ task, taskId }) {
  const { t, lang } = usePrefs()
  const navigate = useNavigate()
  const { getToken } = useAuth()
  const p = task.paperInfo
  const { fetchBlob, getSource } = useFileSource('/questions', task.paper)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(null)

  const decide = async (kind) => {
    setBusy(kind)
    try {
      await api(`/staff/papers/${task.paper}/${kind}`, { method: 'POST', token: await getToken(), body: { taskId, ...(kind === 'reject' ? { reason: reason.trim() } : {}) } })
      toast.success(kind === 'approve' ? t('mod.approvedSent') : t('mod.rejectedSent'))
      setRejecting(false)
      const next = (await api('/staff/tasks?status=open&limit=10', { token: await getToken() })).data.find((k) => k.id !== taskId && k.type === 'review')
      navigate(next ? `/moderator/review/${next.id}` : '/moderator', { replace: true })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <div className="mt-2 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="min-w-0">
          <PdfReader key={task.paper} fetchBlob={fetchBlob} getSource={getSource} size={p.fileSize} storageKey={`mod:${task.paper}`} title={`${p.courseCode} — ${p.courseName}`} autoStart />
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24" aria-label={t('admin.decision')}>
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
              ].map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
            </dl>
            {task.instructions && <p className="mt-4 rounded-lg bg-surface-2 px-3 py-2 text-sm">{task.instructions}</p>}
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <p className="mb-3 text-sm text-muted">{t('mod.decideHint')}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => decide('approve')} loading={busy === 'approve'} disabled={!!busy}><Check className="size-4" aria-hidden="true" /> {t('admin.approve')}</Button>
              <Button variant="secondary" onClick={() => setRejecting(true)} disabled={!!busy}><X className="size-4" aria-hidden="true" /> {t('admin.reject')}</Button>
            </div>
          </div>
        </aside>
      </div>
      <Modal open={rejecting} onClose={() => setRejecting(false)} size="sm" title={t('admin.rejectTitle')} footer={<><Button variant="ghost" onClick={() => setRejecting(false)}>{t('common.cancel')}</Button><Button variant="danger" onClick={() => decide('reject')} disabled={reason.trim().length < 3} loading={busy === 'reject'}>{t('queue.rejectAndTell')}</Button></>}>
        <Field as="textarea" rows={3} maxLength={200} data-autofocus label={t('admin.reason')} hint={t('queue.reasonHint')} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </>
  )
}

export default function ModeratorReviewPage() {
  const { taskId } = useParams()
  const { t } = usePrefs()
  const { getToken } = useAuth()
  useDocumentTitle(t('admin.readReview'))
  const task = useAsync(async (signal) => (await api(`/staff/tasks/${taskId}`, { token: await getToken(), signal })).data, [taskId])
  const t0 = task.data

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to="/moderator" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-strong"><ArrowLeft className="size-4" aria-hidden="true" /> {t('mod.back')}</Link>
      {task.error ? <ErrorState message={task.error.message} onRetry={task.reload} /> : !t0 ? <Skeleton className="mt-4 h-96 w-full" /> : t0.status !== 'open' || !t0.paperInfo ? (
        <ErrorState message={t('mod.notOpen')} />
      ) : <Body key={taskId} task={t0} taskId={taskId} />}
    </div>
  )
}
