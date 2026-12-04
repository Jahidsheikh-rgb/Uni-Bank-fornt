import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FilePlus2, FileText, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Modal from '../../components/ui/Modal'
import Skeleton from '../../components/ui/Skeleton'
import EditPaperModal from './EditPaperModal'
import { STATUS_TONE } from './statusMeta'
import { api } from '../../lib/api'
import { departmentLabel, examLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatBytes, formatDate, formatNumber, formatYear } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

export default function MyUploadsPage() {
  const { t, lang } = usePrefs()
  const { user, getToken } = useAuth()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  useDocumentTitle(t('nav.myUploads'))

  const { data, error, loading, reload } = useAsync(
    async (signal) => (await api('/questions/mine', { token: await getToken(), signal })).data,
    [user?.uid],
  )
  const items = data ?? []

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await api(`/questions/${deleting.id}`, { method: 'DELETE', token: await getToken() })
      toast.success(t('mine.deleted'))
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('nav.myUploads')}</h1>
          <p className="mt-1.5 text-muted">{t('mine.subtitle')}</p>
        </div>
        <Button to="/upload"><FilePlus2 className="size-4" aria-hidden="true" /> {t('nav.upload')}</Button>
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : loading && !data ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
        ) : items.length === 0 ? (
          <EmptyState icon={FileText} title={t('mine.empty.title')} action={<Button to="/upload">{t('nav.upload')}</Button>}>{t('mine.empty.text')}</EmptyState>
        ) : (
          <ul className="space-y-3">
            {items.map((p) => (
              <li key={p.id} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs font-bold">{p.courseCode}</span>
                      <Badge tone={STATUS_TONE[p.status]}>{t(`status.${p.status}`)}</Badge>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-semibold">
                      <Link to={`/papers/${p.id}`} className="hover:text-brand-strong">{p.courseName}</Link>
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      {departmentLabel(p.department, lang)} · {termLabel(p.term, lang)} {formatYear(p.year, lang)} · {semesterLabel(p.semester, lang)} · {examLabel(p.examType, lang)}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 text-xs text-muted">
                      <span>{formatBytes(p.fileSize)}</span>
                      <span>{formatDate(p.createdAt, lang)}</span>
                      <span className="inline-flex items-center gap-1"><Download className="size-3.5" aria-hidden="true" />{formatNumber(p.downloads, lang)}</span>
                    </p>
                    {p.status === 'rejected' && p.rejectionReason && (
                      <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"><strong>{t('mine.reason')}:</strong> {p.rejectionReason}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setEditing(p)} aria-label={`${t('common.edit')}: ${p.courseName}`}><Pencil className="size-4" aria-hidden="true" /> {t('common.edit')}</Button>
                    <Button variant="secondary" size="sm" className="text-danger" onClick={() => setDeleting(p)} aria-label={`${t('common.delete')}: ${p.courseName}`}><Trash2 className="size-4" aria-hidden="true" /> {t('common.delete')}</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && <EditPaperModal paper={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); toast.success(t('mine.saved')); reload() }} />}

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        size="sm"
        title={t('mine.deleteTitle')}
        footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>{t('common.cancel')}</Button><Button variant="danger" onClick={confirmDelete} loading={busy}>{t('common.delete')}</Button></>}
      >
        <p>{t('mine.deleteText', { name: deleting?.courseName ?? '' })}</p>
      </Modal>
    </div>
  )
}
