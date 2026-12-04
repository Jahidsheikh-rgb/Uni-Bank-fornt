import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Coins, Crown, Download, FileText, Medal, Trophy } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import CountUp from '../../components/ui/CountUp'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Reveal from '../../components/ui/Reveal'
import Skeleton from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import { myPhoto, publicPhoto } from '../../lib/avatar'
import { PROGRAMS } from '../../lib/constants'
import { formatNumber } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const PODIUM = [
  { place: 2, h: 'h-28', ring: 'ring-slate-300', tone: 'text-slate-500' },
  { place: 1, h: 'h-36', ring: 'ring-amber-400', tone: 'text-amber-500' },
  { place: 3, h: 'h-24', ring: 'ring-orange-300', tone: 'text-orange-500' },
]

/** "Your standing" — pinned at the left on desktop, on top on phones. */
function MyRankCard({ me, rows, loading }) {
  const { t, lang } = usePrefs()
  const { user, me: profile } = useAuth()
  const n = (v) => formatNumber(v, lang)

  if (!user) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center shadow-card">
        <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-strong"><Trophy className="size-6" aria-hidden="true" /></span>
        <h2 className="font-display text-lg font-semibold">{t('lb.guestTitle')}</h2>
        <p className="mt-1.5 text-sm text-muted">{t('lb.guestText')}</p>
        <div className="mt-4 grid gap-2"><Button to="/login" state={{ from: '/leaderboard' }}>{t('nav.signIn')}</Button><Button to="/register" variant="secondary">{t('nav.signUp')}</Button></div>
      </div>
    )
  }
  if (!me) return loading ? <Skeleton className="h-72 w-full" /> : null

  const photo = myPhoto(profile, user)
  const ranked = me.rank !== null
  const above = ranked && me.rank > 1 && me.rank <= rows.length ? rows[me.rank - 2] : null
  const gap = above ? above.score - me.score + 1 : 0

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <div className="px-5 pb-5 pt-6 text-center text-white" style={{ background: 'linear-gradient(150deg, #0b3b37, #0f766e 75%, #14a89c)' }}>
        <Avatar name={me.name} src={photo} size={72} className="mx-auto ring-4 ring-white/30" />
        <p className="mt-3 truncate font-display text-lg font-bold">{me.name}</p>
        <p className="text-xs font-semibold uppercase tracking-wider text-white/75">{t('lb.yourRank')}</p>
        {ranked ? (
          <p className="mt-1 font-display text-5xl font-bold tabular-nums"><span className="text-2xl opacity-75">#</span><CountUp value={me.rank} /></p>
        ) : (
          <p className="mt-2 text-sm text-white/85">{t('lb.notRanked')}</p>
        )}
        {ranked && <p className="text-xs text-white/75">{t('lb.outOf', { n: n(me.total) })}</p>}
      </div>

      <dl className="grid grid-cols-3 divide-x divide-line border-b border-line text-center">
        {[
          { icon: Trophy, label: t('lb.score'), v: me.score },
          { icon: FileText, label: t('lb.uploads'), v: me.uploads },
          { icon: Download, label: t('lb.downloads'), v: me.downloads },
        ].map((s) => (
          <div key={s.label} className="px-2 py-3.5">
            <dt className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted"><s.icon className="size-3" aria-hidden="true" />{s.label}</dt>
            <dd className="mt-0.5 font-display text-xl font-bold tabular-nums">{n(s.v)}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-3 p-4">
        <Link to="/profile#points" className="flex items-center justify-between rounded-xl bg-accent-soft px-4 py-3 text-accent transition-transform press hover:scale-[1.01]">
          <span className="inline-flex items-center gap-2 text-sm font-semibold"><Coins className="size-5" aria-hidden="true" />{t('points.balance')}</span>
          <span className="font-display text-xl font-bold tabular-nums">{n(me.points)}</span>
        </Link>
        {gap > 0 && <p className="flex items-start gap-2 rounded-xl bg-brand-soft px-3 py-2.5 text-sm font-medium text-brand-strong"><ArrowUpRight className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{t('lb.toNext', { n: n(gap), rank: n(me.rank - 1) })}</p>}
        {!ranked && <Button to="/upload" className="w-full">{t('nav.upload')}</Button>}
      </div>
    </div>
  )
}

export default function LeaderboardPage() {
  const { t, lang } = usePrefs()
  const { user, getToken } = useAuth()
  const [dept, setDept] = useState('')
  useDocumentTitle(t('nav.leaderboard'))

  const { data, error, loading, reload } = useAsync(
    async (signal) => api(`/leaderboard${dept ? `?department=${dept}` : ''}`, { signal, token: await getToken() }),
    [dept, user?.uid],
  )
  const rows = data?.data ?? []
  const top = rows.slice(0, 3)
  const n = (v) => formatNumber(v, lang)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="text-center">
        <span className="mx-auto mb-4 flex size-14 animate-float items-center justify-center rounded-2xl bg-accent-soft text-accent"><Trophy className="size-7" aria-hidden="true" /></span>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('lb.title')}</h1>
        <p className="mx-auto mt-2 max-w-xl text-muted">{t('lb.subtitle')}</p>
      </div>

      <div className="mt-8 flex justify-center">
        <select aria-label={t('filters.department')} value={dept} onChange={(e) => setDept(e.target.value)} className="min-h-11 w-full max-w-md rounded-xl border border-line bg-surface px-4 text-sm font-semibold">
          <option value="">{t('filters.allPrograms')}</option>
          {PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
        </select>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[19rem_1fr] lg:items-start">
        <aside aria-label={t('lb.yourRank')} className="lg:sticky lg:top-24">
          <MyRankCard me={data?.me ?? null} rows={rows} loading={loading} />
        </aside>

        <div className="min-w-0">
          {error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : loading && !data ? (
            <Skeleton className="h-72 w-full" />
          ) : rows.length === 0 ? (
            <EmptyState icon={Medal} title={t('lb.empty.title')} action={<Button to="/upload">{t('nav.upload')}</Button>}>{t('lb.empty.text')}</EmptyState>
          ) : (
            <>
              {top.length >= 3 && (
                <ol className="mb-8 grid grid-cols-3 items-end gap-3 sm:gap-6" aria-label={t('lb.podium')}>
                  {PODIUM.map((slot, i) => {
                    const r = top[slot.place - 1]
                    return (
                      <li key={slot.place} className="flex animate-fade-up flex-col items-center text-center" style={{ animationDelay: `${i * 120}ms` }}>
                        {slot.place === 1 && <Crown className="mb-1 size-6 animate-float text-amber-500" aria-hidden="true" />}
                        <span className={`rounded-full ring-4 ${slot.ring}`}><Avatar name={r.name} src={r.isYou ? myPhoto(null, user) || publicPhoto(r.avatar) : publicPhoto(r.avatar)} size={slot.place === 1 ? 72 : 56} /></span>
                        <p className="mt-2 w-full truncate text-sm font-semibold sm:text-base">{r.name}{r.isYou && ` (${t('lb.you')})`}</p>
                        <p className="text-xs text-muted">{t('lb.pts', { n: n(r.score) })}</p>
                        <div className={`mt-2 flex w-full origin-bottom items-start justify-center rounded-t-2xl bg-brand-soft pt-2 font-display text-3xl font-bold ${slot.tone} ${slot.h}`} style={{ animation: `grow-y 0.7s ${i * 120 + 200}ms cubic-bezier(0.2,0.7,0.2,1) both` }}>{n(slot.place)}</div>
                      </li>
                    )
                  })}
                </ol>
              )}

              <Reveal className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <caption className="sr-only">{t('lb.title')}</caption>
                    <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
                      <tr>
                        <th scope="col" className="px-4 py-3">{t('lb.rank')}</th>
                        <th scope="col" className="px-4 py-3">{t('lb.student')}</th>
                        <th scope="col" className="hidden px-4 py-3 text-right sm:table-cell">{t('lb.uploads')}</th>
                        <th scope="col" className="hidden px-4 py-3 text-right sm:table-cell">{t('lb.downloads')}</th>
                        <th scope="col" className="px-4 py-3 text-right">{t('lb.score')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {rows.map((r) => (
                        <tr key={r.rank} className={`transition-colors hover:bg-surface-2/60 ${r.isYou ? 'bg-brand-soft/60' : ''}`}>
                          <td className="px-4 py-3 font-display text-lg font-bold tabular-nums">{n(r.rank)}</td>
                          <td className="px-4 py-3">
                            <span className="flex items-center gap-3">
                              <Avatar name={r.name} src={r.isYou ? myPhoto(null, user) || publicPhoto(r.avatar) : publicPhoto(r.avatar)} size={36} />
                              <span className="min-w-0 truncate font-semibold">{r.name}</span>
                              {r.isYou && <Badge tone="brand">{t('lb.you')}</Badge>}
                            </span>
                          </td>
                          <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">{n(r.uploads)}</td>
                          <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">{n(r.downloads)}</td>
                          <td className="px-4 py-3 text-right font-bold tabular-nums text-brand-strong">{n(r.score)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>
              <p className="mt-4 text-center text-sm text-muted">{t('lb.how')}</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
