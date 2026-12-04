import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ClipboardCheck, ClipboardList, Copy, Dices, Eye, EyeOff, ShieldBan, ShieldOff, UserPlus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { Field, FieldError } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Segmented from '../../components/ui/Segmented'
import Skeleton from '../../components/ui/Skeleton'
import AssignDialog from './AssignDialog'
import { api } from '../../lib/api'
import { formatDate, formatNumber } from '../../lib/format'
import { generatePassword } from '../../lib/password'
import { toQuery } from '../papers/papersApi'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

const RESULT_TONE = { approved: 'success', rejected: 'danger', uploaded: 'brand', done: 'brand' }

function CreateModerator({ onCreated }) {
  const { t } = usePrefs()
  const { getToken } = useAuth()
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState(null) // { email, password } — shown once

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    setBusy(true)
    try {
      await api('/admin/moderators', { method: 'POST', token: await getToken(), body: { email, name, password } })
      setCreated({ email: email.trim().toLowerCase(), password })
      setEmail('')
      setName('')
      setPassword('')
      onCreated()
    } catch (err) {
      setErrors({ ...(err.details ?? {}), _: err.details ? '' : err.message })
    } finally {
      setBusy(false)
    }
  }
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(t('staff.copied'))
    } catch {
      toast.error(t('err.generic'))
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><UserPlus className="size-5 text-brand" aria-hidden="true" /> {t('staff.createTitle')}</h2>
      <p className="mt-1 text-sm text-muted">{t('staff.createText')}</p>

      {created && (
        <div role="status" className="mt-4 rounded-xl border border-success/30 bg-success-soft p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold text-success"><Check className="size-4" aria-hidden="true" /> {t('staff.created')}</p>
          <dl className="mt-3 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2"><dt className="w-20 text-muted">{t('auth.email')}</dt><dd className="break-all font-mono">{created.email}</dd></div>
            <div className="flex flex-wrap items-center gap-2"><dt className="w-20 text-muted">{t('auth.password')}</dt><dd className="break-all font-mono">{created.password}</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => copy(`${created.email}\n${created.password}`)}><Copy className="size-4" aria-hidden="true" /> {t('staff.copy')}</Button>
            <Button size="sm" variant="ghost" onClick={() => setCreated(null)}><X className="size-4" aria-hidden="true" /> {t('staff.hide')}</Button>
          </div>
          <p className="mt-3 text-xs text-muted">{t('staff.onceNote')}</p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label={t('auth.name')} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <Field label={t('auth.email')} type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <div className="sm:col-span-2">
          <Field
            label={t('staff.tempPassword')}
            type={show ? 'text' : 'password'}
            value={password}
            autoComplete="new-password"
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            hint={t('val.password10')}
            right={<button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')} className="flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface-2">{show ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}</button>}
          />
          <Button type="button" size="sm" variant="secondary" className="mt-2" onClick={() => { setPassword(generatePassword()); setShow(true) }}><Dices className="size-4" aria-hidden="true" /> {t('staff.generate')}</Button>
        </div>
        <div className="sm:col-span-2"><FieldError>{errors._}</FieldError></div>
        <div className="sm:col-span-2"><Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto"><UserPlus className="size-4" aria-hidden="true" /> {t('staff.create')}</Button></div>
      </form>
    </div>
  )
}

export default function AdminStaff() {
  const { t, lang } = usePrefs()
  const { getToken } = useAuth()
  const staff = useAsync(async (signal) => (await api('/admin/staff', { token: await getToken(), signal })).data, [])
  const [status, setStatus] = useState('open')
  const [assignee, setAssignee] = useState('')
  const [page, setPage] = useState(1)
  const [assignTo, setAssignTo] = useState(false)
  const [blocking, setBlocking] = useState(null)
  const [busy, setBusy] = useState(false)
  const tasks = useAsync(async (signal) => api(`/admin/tasks${toQuery({ status, assignee, page, limit: 10 })}`, { token: await getToken(), signal }), [status, assignee, page])
  const mods = staff.data ?? []
  const items = tasks.data?.data ?? []

  const block = async (m, blocked) => {
    setBusy(true)
    try {
      await api(`/admin/users/${encodeURIComponent(m.uid)}/block`, { method: 'POST', token: await getToken(), body: { blocked } })
      toast.success(blocked ? t('admin.blockedDone', { name: m.name }) : t('admin.unblockedDone', { name: m.name }))
      setBlocking(null)
      staff.reload()
      tasks.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }
  const cancel = async (task) => {
    try {
      await api(`/admin/tasks/${task.id}/cancel`, { method: 'POST', token: await getToken() })
      toast.success(t('tasks.cancelled'))
      tasks.reload()
      staff.reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="space-y-8">
      <CreateModerator onCreated={staff.reload} />

      <section aria-labelledby="mods-h">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="mods-h" className="font-display text-xl font-semibold">{t('staff.moderators', { n: formatNumber(mods.length, lang) })}</h2>
          <Button size="sm" onClick={() => setAssignTo(true)} disabled={!mods.some((m) => !m.blocked)}><ClipboardList className="size-4" aria-hidden="true" /> {t('tasks.assignTitle')}</Button>
        </div>
        {staff.error ? <ErrorState message={staff.error.message} onRetry={staff.reload} /> : !staff.data ? <Skeleton className="h-28" /> : mods.length === 0 ? (
          <EmptyState icon={UserPlus} title={t('staff.none')}>{t('staff.noneText')}</EmptyState>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {mods.map((m) => (
              <li key={m.uid} className="rounded-2xl border border-line bg-surface p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <Avatar name={m.name} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-semibold"><span className="truncate">{m.name}</span>{m.blocked && <Badge tone="danger">{t('admin.blocked')}</Badge>}{m.mustChangePassword && <Badge tone="warn">{t('staff.tempBadge')}</Badge>}</p>
                    <p className="truncate text-sm text-muted">{m.email}</p>
                    <p className="mt-1 text-xs text-muted">{t('staff.counts', { o: formatNumber(m.open, lang), c: formatNumber(m.completed, lang) })}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => { setAssignee(m.uid); setStatus('open'); setPage(1) }}>{t('staff.viewWork')}</Button>
                  {m.blocked ? (
                    <Button size="sm" variant="secondary" loading={busy} onClick={() => block(m, false)}><ShieldOff className="size-4" aria-hidden="true" /> {t('admin.unblock')}</Button>
                  ) : (
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => setBlocking(m)}><ShieldBan className="size-4" aria-hidden="true" /> {t('admin.block')}</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="tasks-h">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="tasks-h" className="font-display text-xl font-semibold">{t('tasks.title')}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label={t('tasks.moderator')} value={assignee} onChange={(e) => { setAssignee(e.target.value); setPage(1) }} className="min-h-10 rounded-xl border border-line bg-surface px-3 text-sm font-semibold">
              <option value="">{t('tasks.allModerators')}</option>
              {mods.map((m) => <option key={m.uid} value={m.uid}>{m.name}</option>)}
            </select>
            <Segmented label={t('tasks.title')} value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: 'open', label: t('tasks.open') }, { value: 'completed', label: t('tasks.completed') }, { value: 'cancelled', label: t('tasks.cancelledTab') }]} />
          </div>
        </div>
        {tasks.error ? <ErrorState message={tasks.error.message} onRetry={tasks.reload} /> : !tasks.data ? <Skeleton className="h-28" /> : items.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title={t('tasks.empty')} />
        ) : (
          <ul className="space-y-2.5">
            {items.map((k) => (
              <li key={k.id} className="rounded-2xl border border-line bg-surface p-4 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">{k.title}<Badge tone="neutral">{t(`tasks.type.${k.type}`)}</Badge>{k.result && <Badge tone={RESULT_TONE[k.result] ?? 'neutral'}>{t(`tasks.result.${k.result}`)}</Badge>}</p>
                    <p className="mt-1 text-sm text-muted">{t('tasks.to', { name: k.assignee.name })} · {t('tasks.from', { name: k.createdBy.name })} · {formatDate(k.completedAt || k.createdAt, lang)}</p>
                    {k.instructions && <p className="mt-1 text-sm">{k.instructions}</p>}
                    {k.note && <p className="mt-1 text-sm text-muted">“{k.note}”</p>}
                    {k.paperInfo && <Link to={`/admin/review/${k.paper}`} className="mt-1 inline-block text-sm font-semibold text-brand-strong hover:underline">{k.paperInfo.courseCode} — {k.paperInfo.courseName}</Link>}
                  </div>
                  {k.status === 'open' && <Button size="sm" variant="ghost" className="text-danger" onClick={() => cancel(k)}><X className="size-4" aria-hidden="true" /> {t('tasks.cancel')}</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {tasks.data?.meta && <Pagination page={tasks.data.meta.page} pages={tasks.data.meta.pages} onChange={setPage} />}
      </section>

      {assignTo && <AssignDialog open onClose={() => setAssignTo(false)} onDone={() => { tasks.reload(); staff.reload() }} />}
      <Modal open={!!blocking} onClose={() => setBlocking(null)} size="sm" title={t('admin.blockTitle', { name: blocking?.name ?? '' })} footer={<><Button variant="ghost" onClick={() => setBlocking(null)}>{t('common.cancel')}</Button><Button variant="danger" loading={busy} onClick={() => block(blocking, true)}><ShieldBan className="size-4" aria-hidden="true" /> {t('admin.block')}</Button></>}>
        <p className="text-sm">{t('admin.blockText')}</p>
      </Modal>
    </div>
  )
}
