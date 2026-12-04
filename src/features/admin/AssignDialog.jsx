import { useState } from 'react'
import { ClipboardList } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import { api } from '../../lib/api'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

/** Hand a task (review a paper / upload material / anything else) to one of your moderators. */
export default function AssignDialog({ open, onClose, paper = null, onDone }) {
  const { t } = usePrefs()
  const { getToken } = useAuth()
  const staff = useAsync(async (signal) => (await api('/admin/staff', { token: await getToken(), signal })).data, [open])
  const [assignee, setAssignee] = useState('')
  const [type, setType] = useState(paper ? 'review' : 'resource')
  const [title, setTitle] = useState(paper ? `${t('tasks.reviewPrefix')} ${paper.courseCode}` : '')
  const [instructions, setInstructions] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const active = (staff.data ?? []).filter((m) => !m.blocked)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api('/admin/tasks', { method: 'POST', token: await getToken(), body: { assignee, type, title, instructions, ...(paper && type === 'review' ? { paper: paper.id } : {}) } })
      toast.success(t('tasks.assigned'))
      onDone?.()
      onClose()
    } catch (err) {
      setError(Object.values(err.details ?? {})[0] || err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t('tasks.assignTitle')} footer={<><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button type="submit" form="assign-form" loading={busy} disabled={!assignee || title.trim().length < 3}><ClipboardList className="size-4" aria-hidden="true" /> {t('tasks.assign')}</Button></>}>
      <form id="assign-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field as="select" label={t('tasks.moderator')} value={assignee} onChange={(e) => setAssignee(e.target.value)} data-autofocus hint={active.length === 0 && staff.data ? t('tasks.noModerators') : undefined}>
          <option value="">{t('upload.choose')}</option>
          {active.map((m) => <option key={m.uid} value={m.uid}>{m.name} · {m.email}</option>)}
        </Field>
        {!paper && (
          <Field as="select" label={t('tasks.type')} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="resource">{t('tasks.type.resource')}</option>
            <option value="other">{t('tasks.type.other')}</option>
          </Field>
        )}
        <Field label={t('tasks.titleLabel')} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
        <Field as="textarea" rows={3} maxLength={600} label={t('tasks.instructions')} value={instructions} onChange={(e) => setInstructions(e.target.value)} error={error} />
      </form>
    </Modal>
  )
}
