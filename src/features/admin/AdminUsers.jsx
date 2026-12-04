import { Fragment, useEffect, useState } from 'react'
import { ClipboardList, Coins, Gift, Search, ShieldBan, ShieldCheck, ShieldOff, UserX } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../../components/ui/Avatar'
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
import { publicPhoto } from '../../lib/avatar'
import { LEVELS, departmentLabel, facultiesOf, facultyLabel, programsOf } from '../../lib/constants'
import { formatDate, formatNumber } from '../../lib/format'
import { toQuery } from '../papers/papersApi'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDebounce from '../../hooks/useDebounce'
import usePrefs from '../../hooks/usePrefs'

const sel = 'min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-semibold'

export default function AdminUsers() {
  const { t, lang } = usePrefs()
  const { getToken, me, refreshMe } = useAuth()
  const [role, setRole] = useState('all')
  const [qInput, setQInput] = useState('')
  const q = useDebounce(qInput, 350)
  const [level, setLevel] = useState('')
  const [faculty, setFaculty] = useState('')
  const [department, setDepartment] = useState('')
  const [sort, setSort] = useState('joined')
  const [page, setPage] = useState(1)
  const [gift, setGift] = useState(null)
  const [amount, setAmount] = useState('10')
  const [note, setNote] = useState('')
  const [giftError, setGiftError] = useState('')
  const [busy, setBusy] = useState(false)
  const [blocking, setBlocking] = useState(null)
  const [blockReason, setBlockReason] = useState('')
  const [roleFor, setRoleFor] = useState(null)

  useEffect(() => {
    const id = setTimeout(() => setPage(1), 0)
    return () => clearTimeout(id)
  }, [q, role, level, faculty, department, sort])

  const { data, error, loading, reload, setData } = useAsync(
    async (signal) => api(`/admin/users${toQuery({ q, role, level, faculty, department, sort, page, limit: 15 })}`, { token: await getToken(), signal }),
    [q, role, level, faculty, department, sort, page],
  )
  const users = data?.data ?? []
  const meta = data?.meta

  const submitGift = async (e) => {
    e.preventDefault()
    setGiftError('')
    const value = Number(amount)
    if (!Number.isInteger(value) || value < 1 || value > 1000) return setGiftError(t('admin.giftRange'))
    setBusy(true)
    try {
      const res = await api(`/admin/users/${encodeURIComponent(gift.uid)}/points`, { method: 'POST', token: await getToken(), body: { amount: value, note: note.trim() } })
      setData((d) => ({ ...d, data: d.data.map((u) => (u.uid === gift.uid ? { ...u, points: res.data.balance } : u)) }))
      if (gift.uid === me?.uid) refreshMe()
      toast.success(t('admin.gifted', { n: formatNumber(value, lang), name: gift.name }))
      setGift(null)
      setNote('')
    } catch (err) {
      setGiftError(err.details?.amount || err.message)
    } finally {
      setBusy(false)
    }
  }

  const doBlock = async (u, blocked, reason = '') => {
    setBusy(true)
    try {
      await api(`/admin/users/${encodeURIComponent(u.uid)}/block`, { method: 'POST', token: await getToken(), body: { blocked, reason } })
      setData((d) => ({ ...d, data: d.data.map((x) => (x.uid === u.uid ? { ...x, blocked, blockedReason: reason } : x)) }))
      toast.success(blocked ? t('admin.blockedDone', { name: u.name }) : t('admin.unblockedDone', { name: u.name }))
      setBlocking(null)
      setBlockReason('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }
  const doRole = async (u) => {
    setBusy(true)
    const makeMod = u.role !== 'moderator'
    try {
      await api(`/admin/users/${encodeURIComponent(u.uid)}/role`, { method: 'POST', token: await getToken(), body: { role: makeMod ? 'moderator' : 'user' } })
      setData((d) => ({ ...d, data: d.data.map((x) => (x.uid === u.uid ? { ...x, role: makeMod ? 'moderator' : 'user' } : x)) }))
      toast.success(makeMod ? t('admin.nowModerator', { name: u.name }) : t('admin.noLongerModerator', { name: u.name }))
      setRoleFor(null)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label={t('admin.role')} value={role} onChange={setRole} options={[{ value: 'all', label: t('admin.roleAll') }, { value: 'user', label: t('admin.roleUsers') }, { value: 'moderator', label: t('admin.roleMods') }, { value: 'admin', label: t('admin.roleAdmins') }]} />
        <p className="text-sm text-muted" aria-live="polite">{meta ? t('admin.usersCount', { n: formatNumber(meta.total, lang) }) : ''}</p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-4">
          <label htmlFor="user-q" className="sr-only">{t('admin.searchUsers')}</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="user-q" type="search" value={qInput} maxLength={60} onChange={(e) => setQInput(e.target.value)} placeholder={t('admin.searchUsers')} className="min-h-11 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-base focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15" />
        </div>
        <select aria-label={t('filters.level')} className={sel} value={level} onChange={(e) => { setLevel(e.target.value); setFaculty(''); setDepartment('') }}>
          <option value="">{t('filters.level')}: {t('filters.all')}</option>
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name[lang]}</option>)}
        </select>
        <select aria-label={t('filters.faculty')} className={sel} value={faculty} onChange={(e) => { setFaculty(e.target.value); setDepartment('') }}>
          <option value="">{t('filters.faculty')}: {t('filters.all')}</option>
          {facultiesOf(level).map((f) => <option key={f.id} value={f.id}>{f.name[lang]}</option>)}
        </select>
        <select aria-label={t('filters.department')} className={sel} value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">{t('filters.allPrograms')}</option>
          {programsOf({ level, faculty }).map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
        </select>
        <select aria-label={t('admin.sortBy')} className={sel} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="joined">{t('admin.sort.joined')}</option>
          <option value="department">{t('admin.sort.department')}</option>
          <option value="points">{t('admin.sort.points')}</option>
          <option value="name">{t('admin.sort.name')}</option>
        </select>
      </div>

      <div className="mt-6" aria-busy={loading}>
        {error ? <ErrorState message={error.message} onRetry={reload} /> : !data && loading ? (
          <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
        ) : users.length === 0 ? <EmptyState icon={UserX} title={t('admin.noUsers')} /> : (
          <ul className={`space-y-2.5 transition-opacity ${loading ? 'opacity-60' : ''}`}>
            {users.map((u, i) => {
              // When sorted by department, a small heading marks each new program group.
              const header = sort === 'department' && (i === 0 || (users[i - 1].department || '—') !== (u.department || '—'))
              return (
                <Fragment key={u.uid}>
                  {header && (
                    <li className="px-1 pt-3 text-xs font-bold uppercase tracking-wide text-muted" aria-hidden="true">
                      {u.department ? `${facultyLabel(u.faculty, lang)} · ${departmentLabel(u.department, lang)}` : t('admin.noProgram')}
                    </li>
                  )}
                  <li className="animate-fade-up rounded-2xl border border-line bg-surface p-3.5 shadow-card sm:p-4" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                      <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
                        <Avatar name={u.name} src={publicPhoto(u.avatar)} size={44} />
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 font-semibold"><span className="truncate">{u.name}</span>{u.role === 'admin' && <Badge tone="brand"><ShieldCheck className="size-3" aria-hidden="true" />{t('nav.admin')}</Badge>}{u.role === 'moderator' && <Badge tone="accent"><ClipboardList className="size-3" aria-hidden="true" />{t('nav.moderatorRole')}</Badge>}{u.blocked && <Badge tone="danger"><ShieldBan className="size-3" aria-hidden="true" />{t('admin.blocked')}</Badge>}</p>
                          <p className="truncate text-sm text-muted">{u.email}</p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted">{u.department ? departmentLabel(u.department, lang) : t('admin.noProgram')} · {t('admin.joined', { d: formatDate(u.createdAt, lang) })}</p>
                        </div>
                      </div>
                      <dl className="flex items-center gap-5 text-center">
                        <div><dt className="text-[11px] font-semibold uppercase text-muted">{t('lb.uploads')}</dt><dd className="font-display text-lg font-bold tabular-nums">{formatNumber(u.uploads, lang)}<span className="text-xs font-normal text-muted">/{formatNumber(u.submitted, lang)}</span></dd></div>
                        <div><dt className="text-[11px] font-semibold uppercase text-muted">{t('points.balance')}</dt><dd className="inline-flex items-center gap-1 font-display text-lg font-bold tabular-nums text-accent"><Coins className="size-4" aria-hidden="true" />{formatNumber(u.points, lang)}</dd></div>
                      </dl>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="soft" onClick={() => { setGift(u); setGiftError('') }} aria-label={`${t('admin.gift')}: ${u.name}`}><Gift className="size-4" aria-hidden="true" /> {t('admin.gift')}</Button>
                        {u.role !== 'admin' && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => setRoleFor(u)}><ClipboardList className="size-4" aria-hidden="true" /> {u.role === 'moderator' ? t('admin.removeModerator') : t('admin.makeModerator')}</Button>
                            {u.blocked ? (
                              <Button size="sm" variant="secondary" loading={busy} onClick={() => doBlock(u, false)}><ShieldOff className="size-4" aria-hidden="true" /> {t('admin.unblock')}</Button>
                            ) : (
                              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setBlocking(u)}><ShieldBan className="size-4" aria-hidden="true" /> {t('admin.block')}</Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                </Fragment>
              )
            })}
          </ul>
        )}
        {meta && <Pagination page={meta.page} pages={meta.pages} onChange={setPage} />}
      </div>

      <Modal open={!!gift} onClose={() => setGift(null)} size="sm" title={t('admin.giftTitle', { name: gift?.name ?? '' })} footer={<><Button variant="ghost" onClick={() => setGift(null)}>{t('common.cancel')}</Button><Button type="submit" form="gift-form" loading={busy}><Gift className="size-4" aria-hidden="true" /> {t('admin.giftSend')}</Button></>}>
        <form id="gift-form" onSubmit={submitGift} noValidate className="space-y-4">
          <p className="rounded-xl bg-accent-soft px-3 py-2 text-sm font-medium text-accent">{t('admin.giftBalance', { n: formatNumber(gift?.points ?? 0, lang) })}</p>
          <Field label={t('admin.giftAmount')} type="number" inputMode="numeric" min="1" max="1000" data-autofocus value={amount} onChange={(e) => setAmount(e.target.value)} error={giftError} />
          <Field label={t('admin.giftNote')} maxLength={100} value={note} onChange={(e) => setNote(e.target.value)} hint={t('admin.giftNoteHint')} />
        </form>
      </Modal>

      <Modal open={!!blocking} onClose={() => setBlocking(null)} size="sm" title={t('admin.blockTitle', { name: blocking?.name ?? '' })} footer={<><Button variant="ghost" onClick={() => setBlocking(null)}>{t('common.cancel')}</Button><Button variant="danger" loading={busy} onClick={() => doBlock(blocking, true, blockReason.trim())}><ShieldBan className="size-4" aria-hidden="true" /> {t('admin.block')}</Button></>}>
        <p className="mb-4 text-sm text-muted">{t('admin.blockText')}</p>
        <Field label={t('admin.blockReason')} maxLength={200} data-autofocus value={blockReason} onChange={(e) => setBlockReason(e.target.value)} />
      </Modal>

      <Modal open={!!roleFor} onClose={() => setRoleFor(null)} size="sm" title={roleFor?.role === 'moderator' ? t('admin.removeModerator') : t('admin.makeModerator')} footer={<><Button variant="ghost" onClick={() => setRoleFor(null)}>{t('common.cancel')}</Button><Button loading={busy} onClick={() => doRole(roleFor)}>{t('admin.confirm')}</Button></>}>
        <p>{roleFor?.role === 'moderator' ? t('admin.removeModText', { name: roleFor?.name ?? '' }) : t('admin.makeModText', { name: roleFor?.name ?? '' })}</p>
      </Modal>
    </div>
  )
}
