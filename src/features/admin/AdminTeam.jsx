import { useRef, useState } from 'react'
import { Camera, Pencil, Plus, Trash2, UsersRound } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { Field, FieldError } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Skeleton from '../../components/ui/Skeleton'
import { api, apiUpload } from '../../lib/api'
import { publicPhoto } from '../../lib/avatar'
import { squareAvatar } from '../../lib/imageResize'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

const GROUPS = ['admin', 'moderator', 'help', 'other']
const BLANK = { name: '', role: '', group: 'help', bio: '', contact: '', order: 0 }

/** Shown on the public About page: admins, moderators and the help team, each with a photo and role. */
export default function AdminTeam() {
  const { t } = usePrefs()
  const { getToken } = useAuth()
  const list = useAsync((signal) => api('/team', { signal }).then((r) => r.data), [])
  const [edit, setEdit] = useState(null) // member or { ...BLANK } (new)
  const [form, setForm] = useState(BLANK)
  const [photo, setPhoto] = useState(null) // Blob to upload
  const [preview, setPreview] = useState(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const fileRef = useRef(null)
  const members = list.data ?? []

  const open = (m) => {
    setEdit(m ?? { id: null })
    setForm(m ? { name: m.name, role: m.role, group: m.group, bio: m.bio, contact: m.contact, order: m.order } : BLANK)
    setPhoto(null)
    setPreview(null)
    setRemovePhoto(false)
    setErrors({})
  }
  const close = () => {
    if (preview) URL.revokeObjectURL(preview)
    setEdit(null)
  }

  const pick = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const blob = await squareAvatar(f, { size: 400 })
      if (preview) URL.revokeObjectURL(preview)
      setPhoto(blob)
      setPreview(URL.createObjectURL(blob))
      setRemovePhoto(false)
    } catch {
      setErrors((x) => ({ ...x, file: t('profile.photoBad') }))
    }
  }

  const save = async (e) => {
    e.preventDefault()
    setErrors({})
    setBusy(true)
    try {
      const fd = new FormData()
      for (const [k, v] of Object.entries(form)) fd.append(k, v)
      if (photo) fd.append('file', photo, 'photo.jpg')
      if (removePhoto) fd.append('removePhoto', '1')
      await apiUpload(edit.id ? `/admin/team/${edit.id}` : '/admin/team', fd, { token: await getToken(), method: edit.id ? 'PATCH' : 'POST' })
      toast.success(t('team.saved'))
      close()
      list.reload()
    } catch (err) {
      setErrors({ ...(err.details ?? {}), _: err.details ? '' : err.message })
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await api(`/admin/team/${deleting.id}`, { method: 'DELETE', token: await getToken() })
      toast.success(t('mine.deleted'))
      setDeleting(null)
      list.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const shownPhoto = preview || (!removePhoto && edit?.photo ? publicPhoto(edit.photo) : null)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">{t('team.title')}</h2>
          <p className="text-sm text-muted">{t('team.subtitle')}</p>
        </div>
        <Button onClick={() => open(null)}><Plus className="size-4" aria-hidden="true" /> {t('team.add')}</Button>
      </div>

      {list.error ? <ErrorState message={list.error.message} onRetry={list.reload} /> : !list.data ? <Skeleton className="h-40" /> : members.length === 0 ? (
        <EmptyState icon={UsersRound} title={t('team.empty')} action={<Button onClick={() => open(null)}>{t('team.add')}</Button>}>{t('team.emptyText')}</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-card">
              <Avatar name={m.name} src={publicPhoto(m.photo)} size={56} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{m.name}</p>
                <p className="truncate text-sm text-brand-strong">{m.role}</p>
                <Badge tone="neutral" className="mt-1">{t(`about.group.${m.group}`)}</Badge>
              </div>
              <div className="flex flex-col gap-1">
                <Button size="sm" variant="ghost" onClick={() => open(m)} aria-label={`${t('common.edit')}: ${m.name}`}><Pencil className="size-4" aria-hidden="true" /></Button>
                <Button size="sm" variant="ghost" className="text-danger" onClick={() => setDeleting(m)} aria-label={`${t('common.delete')}: ${m.name}`}><Trash2 className="size-4" aria-hidden="true" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!edit} onClose={close} size="lg" title={edit?.id ? t('team.edit') : t('team.add')} footer={<><Button variant="ghost" onClick={close}>{t('common.cancel')}</Button><Button type="submit" form="team-form" loading={busy}>{t('common.save')}</Button></>}>
        <form id="team-form" onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 sm:col-span-2">
            <div className="relative">
              <Avatar name={form.name || '?'} src={shownPhoto} size={80} />
              <button type="button" onClick={() => fileRef.current?.click()} aria-label={t('profile.changePhoto')} className="absolute -bottom-1 -right-1 flex size-9 items-center justify-center rounded-full bg-brand text-on-brand shadow-lg"><Camera className="size-4" aria-hidden="true" /></button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} tabIndex={-1} aria-hidden="true" />
            </div>
            <div className="text-sm text-muted">
              <p>{t('team.photoHint')}</p>
              {(edit?.photo || preview) && <button type="button" onClick={() => { setRemovePhoto(true); setPhoto(null); setPreview(null) }} className="mt-1 font-semibold text-danger hover:underline">{t('profile.removePhoto')}</button>}
              <FieldError>{errors.file}</FieldError>
            </div>
          </div>
          <Field label={t('auth.name')} value={form.name} maxLength={60} onChange={set('name')} error={errors.name} data-autofocus />
          <Field label={t('team.role')} value={form.role} maxLength={60} onChange={set('role')} error={errors.role} placeholder="Moderator" />
          <Field as="select" label={t('team.group')} value={form.group} onChange={set('group')} error={errors.group}>
            {GROUPS.map((g) => <option key={g} value={g}>{t(`about.group.${g}`)}</option>)}
          </Field>
          <Field label={t('team.order')} type="number" inputMode="numeric" min="0" max="999" value={form.order} onChange={set('order')} hint={t('team.orderHint')} error={errors.order} />
          <Field className="sm:col-span-2" as="textarea" rows={2} label={t('team.bio')} value={form.bio} maxLength={240} onChange={set('bio')} error={errors.bio} />
          <Field className="sm:col-span-2" label={t('team.contact')} value={form.contact} maxLength={120} onChange={set('contact')} hint={t('team.contactHint')} error={errors.contact} />
          <div className="sm:col-span-2"><FieldError>{errors._}</FieldError></div>
        </form>
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)} size="sm" title={t('mine.deleteTitle')} footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>{t('common.cancel')}</Button><Button variant="danger" onClick={remove} loading={busy}>{t('common.delete')}</Button></>}>
        <p>{t('mine.deleteText', { name: deleting?.name ?? '' })}</p>
      </Modal>
    </div>
  )
}
