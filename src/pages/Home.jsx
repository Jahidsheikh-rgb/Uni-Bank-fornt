import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpenCheck, Coins, Download, FileText, Gift, Search, ShieldCheck, Sparkles, Trophy, UploadCloud } from 'lucide-react'
import Button from '../components/ui/Button'
import CountUp from '../components/ui/CountUp'
import ErrorState from '../components/ui/ErrorState'
import Reveal from '../components/ui/Reveal'
import { CardSkeleton } from '../components/ui/Skeleton'
import NotificationPopup from '../features/ai/NotificationPopup'
import PaperCard from '../features/papers/PaperCard'
import { getStats, listPapers } from '../features/papers/papersApi'
import useAsync from '../hooks/useAsync'
import useAuth from '../hooks/useAuth'
import useDocumentTitle from '../hooks/useDocumentTitle'
import usePrefs from '../hooks/usePrefs'
import { FACULTIES } from '../lib/constants'

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="font-display text-3xl font-bold text-brand-strong sm:text-4xl"><CountUp value={value} /></p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  )
}

/** Decorative floating "paper" cards — pure CSS motion, hidden on small screens. */
function HeroVisual() {
  return (
    <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
      <div className="absolute -left-24 top-10 size-72 animate-blob rounded-full bg-brand/15 blur-3xl" />
      <div className="absolute -right-20 top-40 size-80 animate-blob rounded-full bg-accent/15 blur-3xl" style={{ animationDelay: '-6s' }} />
      <div className="absolute left-[4%] top-24 w-52 animate-float rounded-2xl border border-line bg-surface p-4 shadow-card" style={{ '--r': '-6deg' }}>
        <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs font-bold">CSE-312</span>
        <p className="mt-2 font-display text-sm font-semibold">Database Systems</p>
        <div className="mt-3 h-1.5 w-full rounded-full bg-surface-2"><div className="h-full w-3/4 rounded-full bg-brand" /></div>
        <p className="mt-2 flex items-center gap-1 text-xs text-muted"><FileText className="size-3" />Autumn 2025 · Final</p>
      </div>
      <div className="absolute right-[5%] top-20 w-48 animate-float-slow rounded-2xl border border-line bg-surface p-4 shadow-card" style={{ '--r': '5deg' }}>
        <p className="flex items-center gap-2 text-sm font-bold text-accent"><Coins className="size-4" />+10 points</p>
        <p className="mt-1 text-xs text-muted">Paper approved</p>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-success"><ShieldCheck className="size-3.5" />Verified by moderators</div>
      </div>
      <div className="absolute bottom-16 left-[9%] flex animate-float-slow items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold shadow-card" style={{ '--r': '3deg', animationDelay: '-3s' }}>
        <Download className="size-4 text-brand" />1,284
      </div>
      <div className="absolute bottom-24 right-[10%] flex animate-float items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold shadow-card" style={{ '--r': '-4deg', animationDelay: '-2s' }}>
        <Trophy className="size-4 text-accent" />#1
      </div>
    </div>
  )
}

export default function Home() {
  const { t, lang } = usePrefs()
  const { user, me } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  useDocumentTitle('')

  const stats = useAsync((signal) => getStats(signal).catch(() => null), [])
  const latest = useAsync((signal) => listPapers({ limit: 6, sort: 'newest' }, { signal }), [])

  const onSearch = (e) => {
    e.preventDefault()
    navigate(`/papers${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
  }
  const s = stats.data?.data
  const papers = latest.data?.data ?? []
  const signup = me?.costs?.signup ?? 10

  const steps = [
    { icon: Search, title: t('home.step1.title'), text: t('home.step1.text') },
    { icon: BookOpenCheck, title: t('home.step2.title'), text: t('home.step2.text', { n: me?.costs?.unlock ?? 5 }) },
    { icon: UploadCloud, title: t('home.step3.title'), text: t('home.step3.text', { n: me?.costs?.upload ?? 10 }) },
  ]

  return (
    <>
      <NotificationPopup />
      <section className="hero-bg relative overflow-hidden">
        <HeroVisual />
        <div className="relative z-10 mx-auto max-w-4xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pb-24 sm:pt-24">
          <p className="mx-auto mb-5 inline-flex animate-fade-up items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-sm font-medium text-muted backdrop-blur">
            <Sparkles className="size-4 text-accent" aria-hidden="true" /> {t('home.badge')}
          </p>
          <h1 className="animate-fade-up font-display text-4xl font-bold leading-[1.1] tracking-tight [animation-delay:80ms] sm:text-6xl">
            {t('home.title1')} <span className="bg-gradient-to-r from-brand to-brand-strong bg-clip-text text-transparent">{t('home.title2')}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg text-muted [animation-delay:160ms] sm:text-xl">{t('home.subtitle')}</p>

          <form onSubmit={onSearch} role="search" className="mx-auto mt-9 flex max-w-2xl animate-fade-up flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="hero-search" className="sr-only">{t('search.label')}</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input id="hero-search" type="search" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} placeholder={t('search.placeholder')} className="min-h-14 w-full rounded-2xl border border-line bg-surface pl-12 pr-4 text-base shadow-card transition-shadow placeholder:text-muted/70 focus:border-brand focus:shadow-pop focus:outline-none focus:ring-4 focus:ring-brand/15" />
            </div>
            <Button type="submit" size="lg" className="rounded-2xl">{t('search.button')}</Button>
          </form>

          <div className="mt-6 flex animate-fade-up flex-wrap items-center justify-center gap-2 [animation-delay:320ms]">
            <span className="text-sm text-muted">{t('home.browseBy')}</span>
            {FACULTIES.map((f) => (
              <Link key={f.id} to={`/papers?faculty=${f.id}`} className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3.5 text-sm font-medium transition-all press hover:-translate-y-0.5 hover:border-brand hover:bg-brand-soft hover:text-brand-strong">
                {f.name[lang]}
              </Link>
            ))}
          </div>

          {!user && (
            <Link to="/register" className="mx-auto mt-8 inline-flex animate-fade-up items-center gap-2.5 rounded-2xl border border-accent/30 bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition-transform [animation-delay:400ms] hover:scale-[1.02]">
              <Gift className="size-5" aria-hidden="true" /> {t('home.welcomeGift', { n: signup })} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      {s && s.papers > 0 && (
        <section aria-label={t('home.stats')} className="mx-auto -mt-8 max-w-4xl px-4 sm:px-6">
          <Reveal className="relative z-10 grid grid-cols-3 gap-4 rounded-2xl border border-line bg-surface p-6 shadow-card">
            <Stat value={s.papers} label={t('home.stat.papers')} />
            <Stat value={s.downloads} label={t('home.stat.downloads')} />
            <Stat value={s.contributors} label={t('home.stat.contributors')} />
          </Reveal>
        </section>
      )}

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6" aria-labelledby="how">
        <Reveal as="h2" id="how" className="text-center font-display text-3xl font-bold">{t('home.how')}</Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((st, i) => (
            <Reveal as="li" key={st.title} delay={i * 110} className="lift relative rounded-2xl border border-line bg-surface p-6 shadow-card">
              <span className="absolute right-5 top-4 font-display text-5xl font-bold text-surface-2" aria-hidden="true">{(i + 1).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}</span>
              <span className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"><st.icon className="size-6" aria-hidden="true" /></span>
              <h3 className="mt-4 font-display text-xl font-semibold">{st.title}</h3>
              <p className="mt-1.5 text-muted">{st.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6" aria-labelledby="latest">
        <div className="mb-6 flex items-end justify-between gap-4">
          <Reveal as="h2" id="latest" className="font-display text-3xl font-bold">{t('home.latest')}</Reveal>
          <Link to="/papers" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-strong underline-offset-4 hover:underline">{t('home.viewAll')} <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        {latest.error ? <ErrorState message={latest.error.message} onRetry={latest.reload} /> : latest.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)}</div>
        ) : papers.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-muted">{t('home.empty')}</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{papers.map((p, i) => <PaperCard key={p.id} paper={p} index={i} />)}</div>
        )}
      </section>

      <Reveal as="section" className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl p-8 text-on-brand sm:p-12" style={{ background: 'linear-gradient(135deg, var(--brand-strong), var(--brand))' }}>
          <div className="relative z-10 max-w-xl">
            <ShieldCheck className="mb-4 size-9 opacity-90" aria-hidden="true" />
            <h2 className="font-display text-3xl font-bold">{t('home.cta.title')}</h2>
            <p className="mt-3 text-lg opacity-90">{t('home.cta.text', { n: me?.costs?.upload ?? 10 })}</p>
            <Link to="/upload" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-[#0b3b37] shadow-sm transition-transform press hover:scale-[1.03]">
              <UploadCloud className="size-5" aria-hidden="true" /> {t('nav.upload')}
            </Link>
          </div>
          <div className="pointer-events-none absolute -right-16 -top-16 size-72 animate-blob rounded-full bg-white/10" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 right-24 size-60 animate-blob rounded-full bg-black/10 [animation-delay:-8s]" aria-hidden="true" />
        </div>
      </Reveal>
    </>
  )
}
