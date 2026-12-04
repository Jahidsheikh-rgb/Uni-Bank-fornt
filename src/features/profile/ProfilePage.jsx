import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, Camera, Coins, Gift, LogIn, Trash2, Undo2, Upload as UploadIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import CountUp from '../../components/ui/CountUp'
import ErrorState from '../../components/ui/ErrorState'
import { Field, FieldError } from '../../components/ui/Field'
import Reveal from '../../components/ui/Reveal'
import Skeleton from '../../components/ui/Skeleton'
import { api, apiUpload } from '../../lib/api'
import { myPhoto } from '../../lib/avatar'
import { LEVELS, facultiesOf, facultyLabel, levelLabel, programById, programsOf } from '../../lib/constants'
import { formatDate, formatNumber } from '../../lib/format'
import { squareAvatar } from '../../lib/imageResize'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const REASON_ICON = { signup: LogIn, upload: UploadIcon, unlock: ArrowDownRight, gift: Gift, revoke: Undo2 }

function PointsCard() {
  const { t, lang } = usePrefs()
  const { me, getToken } = useAuth()
  const { data, error, loading, reload } = useAsync(async (signal) => (await api('/me/points', { token: await getToken(), signal })).data, [me?.points])
  const costs = me?.costs ?? { unlock: 5, upload: 10, signup: 10 }

  return (
    <section id="points" className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7" aria-labelledby="points-h">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="points-h" className="font-display text-xl font-semibold">{t('points.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('points.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-accent-soft px-5 py-3 text-accent">
          <Coins className="size-7" aria-hidden="true" />
          <span className="font-display text-4xl font-bold tabular-nums"><CountUp value={me?.points ?? 0} /></span>
        </div>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { icon: LogIn, tone: 'text-success bg-success-soft', text: t('points.rule.signup', { n: formatNumber(costs.signup, lang) }) },
          { icon: UploadIcon, tone: 'text-success bg-success-soft', text: t('points.rule.upload', { n: formatNumber(costs.upload, lang) }) },
          { icon: ArrowDownRight, tone: 'text-danger bg-danger-soft', text: t('points.rule.unlock', { n: formatNumber(costs.unlock, lang) }) },
        ].map((r) => (
          <li key={r.text} className="flex items-start gap-3 rounded-xl border border-line p-3.5 text-sm">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${r.tone}`}><r.icon className="size-[18px]" aria-hidden="true" /></span>
            <span className="pt-1.5">{r.text}</span>
          </li>
        ))}
      </ul>

      <h3 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-muted">{t('points.history')}</h3>
      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : loading && !data ? (
        <Skeleton className="h-32 w-full" />
      ) : !data?.length ? (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">{t('points.empty')}</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {data.map((r) => {
            const Icon = REASON_ICON[r.reason] || Coins
            return (
              <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${r.delta > 0 ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}><Icon className="size-[18px]" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{t(`points.reason.${r.reason}`)}{r.note ? ` · ${r.note}` : ''}</span>
                  <span className="block text-xs text-muted">{formatDate(r.createdAt, lang)}</span>
                </span>
                <span className={`inline-flex items-center gap-0.5 font-bold tabular-nums ${r.delta > 0 ? 'text-success' : 'text-danger'}`}>
                  {r.delta > 0 ? <ArrowUpRight className="size-4" aria-hidden="true" /> : <ArrowDownRight className="size-4" aria-hidden="true" />}
                  {r.delta > 0 ? '+' : '−'}{formatNumber(Math.abs(r.delta), lang)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default function ProfilePage() {
  const { t, lang } = usePrefs()
  const { user, me, setMe, getToken, updateName } = useAuth()
  const { hash } = useLocation()
  useDocumentTitle(t('nav.profile'))

  const initial = programById(me?.department)
  const [name, setName] = useState(me?.name || user?.displayName || '')
  const [level, setLevel] = useState(initial?.level || '')
  const [faculty, setFaculty] = useState(initial?.faculty || '')
  const [dept, setDept] = useState(initial?.id || '')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const fileRef = useRef(null)

  // Deep links like /profile#points scroll to their section once the page has rendered.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])

  if (!me) {
    return <div className="mx-auto max-w-3xl px-4 py-12"><Skeleton className="h-64 w-full" /></div>
  }

  const photo = myPhoto(me, user)

  const save = async (e) => {
    e.preventDefault()
    setFormError('')
    const clean = name.trim()
    if (clean.length < 2 || clean.length > 60) return setFormError(t('val.name'))
    setSaving(true)
    try {
      const res = await api('/me', { method: 'PATCH', token: await getToken(), body: { name: clean, department: dept } })
      await updateName(clean)
      setMe(res.data)
      toast.success(t('profile.saved'))
    } catch (err) {
      setFormError(err.details?.name || err.details?.department || err.message)
    } finally {
      setSaving(false)
    }
  }

  const onPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhotoError('')
    setPhotoBusy(true)
    try {
      const blob = await squareAvatar(file)
      const fd = new FormData()
      fd.append('file', blob, 'avatar.jpg')
      const res = await apiUpload('/me/avatar', fd, { token: await getToken() })
      setMe(res.data)
      toast.success(t('profile.photoSaved'))
    } catch (err) {
      setPhotoError(err.status ? err.message : t('profile.photoBad'))
    } finally {
      setPhotoBusy(false)
    }
  }

  const removePhoto = async () => {
    setPhotoBusy(true)
    try {
      const res = await api('/me/avatar', { method: 'DELETE', token: await getToken() })
      setMe(res.data)
    } catch (err) {
      setPhotoError(err.message)
    } finally {
      setPhotoBusy(false)
    }
  }

  const faculties = facultiesOf(level)
  const programs = programsOf({ level, faculty })

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <Reveal className="relative overflow-hidden rounded-3xl p-6 text-white sm:p-8" style={{ background: 'linear-gradient(135deg, #0b3b37, #0f766e 70%, #14a89c)' }}>
        <div className="pointer-events-none absolute -right-10 -top-10 size-52 animate-blob rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <div className="relative">
            <Avatar name={me.name} src={photo} size={96} className="ring-4 ring-white/30" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={photoBusy}
              aria-label={t('profile.changePhoto')}
              className="absolute -bottom-1 -right-1 flex size-10 items-center justify-center rounded-full bg-white text-[#0b3b37] shadow-lg transition-transform press hover:scale-110 disabled:opacity-60"
            >
              <Camera className="size-5" aria-hidden="true" />
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPhoto} tabIndex={-1} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-3xl font-bold">{me.name}</h1>
            <p className="truncate text-white/80">{me.email}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Badge tone="accent"><Coins className="size-3.5" aria-hidden="true" />{t('points.chip', { n: formatNumber(me.points, lang) })}</Badge>
              {me.isAdmin && <Badge tone="brand">{t('nav.admin')}</Badge>}
              {initial && <Badge tone="neutral">{levelLabel(initial.level, lang)}</Badge>}
            </div>
          </div>
        </div>
      </Reveal>
      {(photoError || me.avatar) && (
        <div className="-mt-2 flex flex-wrap items-center gap-3 px-1">
          <FieldError>{photoError}</FieldError>
          {me.avatar && (
            <button type="button" onClick={removePhoto} disabled={photoBusy} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-danger hover:bg-danger-soft">
              <Trash2 className="size-4" aria-hidden="true" /> {t('profile.removePhoto')}
            </button>
          )}
        </div>
      )}
      <p className="px-1 text-xs text-muted">{t('profile.photoHint')}</p>

      <Reveal as="section" delay={60} className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7" aria-labelledby="details-h">
        <h2 id="details-h" className="font-display text-xl font-semibold">{t('profile.details')}</h2>
        <form onSubmit={save} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field className="sm:col-span-2" label={t('auth.name')} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" />
          <Field className="sm:col-span-2" label={t('auth.email')} value={me.email || ''} readOnly disabled hint={t('profile.emailHint')} />

          <p className="text-sm font-semibold sm:col-span-2">{t('profile.study')}</p>
          <Field as="select" label={t('filters.level')} value={level} onChange={(e) => { setLevel(e.target.value); setFaculty(''); setDept('') }}>
            <option value="">{t('profile.notSet')}</option>
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name[lang]}</option>)}
          </Field>
          <Field as="select" label={t('filters.faculty')} value={faculty} disabled={!level} onChange={(e) => { setFaculty(e.target.value); setDept('') }}>
            <option value="">{t('profile.notSet')}</option>
            {faculties.map((f) => <option key={f.id} value={f.id}>{f.name[lang]}</option>)}
          </Field>
          <Field as="select" className="sm:col-span-2" label={t('filters.department')} value={dept} disabled={!faculty} onChange={(e) => setDept(e.target.value)} hint={dept ? facultyLabel(programById(dept)?.faculty, lang) : undefined}>
            <option value="">{t('profile.notSet')}</option>
            {programs.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
          </Field>

          <div className="sm:col-span-2"><FieldError>{formError}</FieldError></div>
          <div className="sm:col-span-2"><Button type="submit" size="lg" loading={saving} className="w-full sm:w-auto">{t('common.save')}</Button></div>
        </form>
      </Reveal>

      <Reveal delay={100}><PointsCard /></Reveal>
    </div>
  )
}
