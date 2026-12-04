import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import { Field } from '../../components/ui/Field'
import Skeleton from '../../components/ui/Skeleton'
import ResourceForm from '../admin/ResourceForm'
import { api } from '../../lib/api'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

/** Upload books/notes for one resource task, then send it to the admin as complete. */
export default function ModeratorUploadPage() {
  const { taskId } = useParams()
  const { t } = usePrefs()
  const navigate = useNavigate()
  const { getToken } = useAuth()
  const [count, setCount] = useState(0)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  useDocumentTitle(t('mod.upload'))
  const task = useAsync(async (signal) => (await api(`/staff/tasks/${taskId}`, { token: await getToken(), signal })).data, [taskId])
  const k = task.data

  const finish = async () => {
    setBusy(true)
    try {
      await api(`/staff/tasks/${taskId}/complete`, { method: 'POST', token: await getToken(), body: { note: note.trim() || t('mod.uploadedN', { n: count }) } })
      toast.success(t('mod.completedSent'))
      navigate('/moderator', { replace: true })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <Link to="/moderator" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-strong"><ArrowLeft className="size-4" aria-hidden="true" /> {t('mod.back')}</Link>
      {task.error ? <ErrorState message={task.error.message} onRetry={task.reload} /> : !k ? <Skeleton className="mt-4 h-96" /> : k.status !== 'open' ? <ErrorState message={t('mod.notOpen')} /> : (
        <>
          <h1 className="mt-3 font-display text-2xl font-bold">{k.title}</h1>
          {k.instructions && <p className="mt-2 rounded-xl bg-surface-2 px-4 py-3 text-sm">{k.instructions}</p>}
          <div className="mt-6"><ResourceForm endpoint="/staff/resources" extra={{ taskId }} onDone={() => setCount((c) => c + 1)} /></div>
          <div className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card">
            <p className="font-semibold">{t('mod.uploadedN', { n: count })}</p>
            <Field className="mt-3" as="textarea" rows={2} maxLength={400} label={t('mod.note')} value={note} onChange={(e) => setNote(e.target.value)} />
            <Button className="mt-4 w-full sm:w-auto" size="lg" onClick={finish} loading={busy} disabled={count === 0}><Check className="size-4" aria-hidden="true" /> {t('mod.sendComplete')}</Button>
          </div>
        </>
      )}
    </div>
  )
}
