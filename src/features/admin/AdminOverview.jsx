import { useMemo, useState } from 'react'
import { CalendarDays, ClipboardList, Download, FileUp, Inbox, ShieldCheck, UserCog, Users } from 'lucide-react'
import { AreaChart, BarList } from '../../components/ui/Charts'
import CountUp from '../../components/ui/CountUp'
import ErrorState from '../../components/ui/ErrorState'
import Reveal from '../../components/ui/Reveal'
import Segmented from '../../components/ui/Segmented'
import Skeleton from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import { LEVELS, departmentLabel, facultyLabel } from '../../lib/constants'
import { formatNumber } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

function Stat({ icon: Icon, label, value, tone = 'text-brand-strong bg-brand-soft', delay = 0 }) {
  return (
    <Reveal delay={delay} className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <span className={`mb-3 flex size-10 items-center justify-center rounded-xl ${tone}`}><Icon className="size-5" aria-hidden="true" /></span>
      <p className="font-display text-3xl font-bold tabular-nums"><CountUp value={value} /></p>
      <p className="text-sm text-muted">{label}</p>
    </Reveal>
  )
}

export default function AdminOverview() {
  const { t, lang } = usePrefs()
  const { getToken } = useAuth()
  const [range, setRange] = useState(30)
  const [level, setLevel] = useState('')

  const counts = useAsync(async (signal) => (await api('/admin/overview', { token: await getToken(), signal })).data, [])
  const stats = useAsync(async (signal) => (await api('/admin/stats', { token: await getToken(), signal })).data, [])

  const series = useMemo(() => (stats.data?.series ?? []).slice(-range).map((d) => ({ date: d.date, a: d.downloads, b: d.uploads })), [stats.data, range])
  const rows = useMemo(
    () =>
      (stats.data?.departments ?? [])
        .filter((d) => !level || d.level === level)
        .sort((x, y) => y.approved - x.approved || y.downloads - x.downloads)
        .map((d) => ({ key: d.department, label: departmentLabel(d.department, lang), sub: facultyLabel(d.faculty, lang), value: d.approved, value2: d.downloads })),
    [stats.data, level, lang],
  )
  const c = counts.data
  const sum = stats.data?.summary.downloads
  const n = (v) => formatNumber(v, lang)

  return (
    <div className="space-y-8">
      {counts.error ? <ErrorState message={counts.error.message} onRetry={counts.reload} /> : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {!c ? [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-32" />) : (
            <>
              <Stat icon={Inbox} label={t('status.pending')} value={c.pending} tone="text-warn bg-warn-soft" />
              <Stat icon={ShieldCheck} label={t('status.approved')} value={c.approved} tone="text-success bg-success-soft" delay={50} />
              <Stat icon={Users} label={t('admin.users')} value={c.users} delay={100} />
              <Stat icon={Download} label={t('home.stat.downloads')} value={c.downloads} tone="text-accent bg-accent-soft" delay={150} />
              <Stat icon={UserCog} label={t('admin.moderatorsStat')} value={c.moderators} delay={200} />
              <Stat icon={ClipboardList} label={t('admin.openTasks')} value={c.openTasks} tone="text-warn bg-warn-soft" delay={250} />
            </>
          )}
        </div>
      )}

      <section aria-labelledby="dl-h">
        <h2 id="dl-h" className="mb-3 font-display text-xl font-semibold">{t('admin.downloadsIn')}</h2>
        {stats.error ? <ErrorState message={stats.error.message} onRetry={stats.reload} /> : !sum ? <Skeleton className="h-28" /> : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              [t('admin.today'), sum.today],
              [t('admin.thisMonth'), sum.month],
              [t('admin.last6'), sum.last6m],
              [t('admin.last12'), sum.last12m],
            ].map(([label, v], i) => (
              <Reveal key={label} delay={i * 50} className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-muted"><CalendarDays className="size-4" aria-hidden="true" />{label}</p>
                <p className="mt-1 font-display text-3xl font-bold tabular-nums text-brand-strong"><CountUp value={v} /></p>
                <p className="text-xs text-muted">{t('admin.downloadsWord')}</p>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <Reveal as="section" className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6" aria-labelledby="chart-h">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="chart-h" className="font-display text-xl font-semibold">{t('admin.dayByDay')}</h2>
            <p className="text-sm text-muted">{t('admin.tz', { tz: stats.data?.timezone ?? '…' })}</p>
          </div>
          <Segmented
            label={t('admin.range')}
            value={range}
            onChange={setRange}
            options={[
              { value: 7, label: t('admin.r7') },
              { value: 30, label: t('admin.r30') },
              { value: 90, label: t('admin.r90') },
              { value: 365, label: t('admin.r365') },
            ]}
          />
        </div>
        {!stats.data ? <Skeleton className="h-64" /> : <AreaChart key={range} series={series} labelA={t('admin.downloadsWord')} labelB={t('admin.uploadsWord')} />}
      </Reveal>

      <Reveal as="section" className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6" aria-labelledby="dept-h">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="dept-h" className="font-display text-xl font-semibold">{t('admin.byDept')}</h2>
            <p className="text-sm text-muted">{t('admin.byDeptHint')}</p>
          </div>
          <Segmented label={t('filters.level')} value={level} onChange={setLevel} options={[{ value: '', label: t('filters.all') }, ...LEVELS.map((l) => ({ value: l.id, label: l.name[lang] }))]} />
        </div>
        {!stats.data ? <Skeleton className="h-64" /> : <BarList key={level} rows={rows} labelValue={t('admin.papersWord')} labelValue2={t('admin.downloadsWord')} />}
        {stats.data && <p className="mt-4 flex items-center gap-1.5 text-xs text-muted"><FileUp className="size-3.5" aria-hidden="true" />{t('admin.sumPapers', { n: n(rows.reduce((a, r) => a + r.value, 0)) })}</p>}
      </Reveal>
    </div>
  )
}
