import { Link } from 'react-router-dom'
import { BookOpenCheck, Bot, Coins, Gauge, GraduationCap, Languages, LifeBuoy, Lock, Search, ShieldCheck, Smartphone, UploadCloud, UsersRound } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import Reveal from '../../components/ui/Reveal'
import Skeleton from '../../components/ui/Skeleton'
import { api } from '../../lib/api'
import { publicPhoto } from '../../lib/avatar'
import useAsync from '../../hooks/useAsync'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const GROUPS = ['admin', 'moderator', 'help', 'other']
const FEATURES = [
  { icon: Search, k: 'search' }, { icon: Bot, k: 'ai' }, { icon: BookOpenCheck, k: 'reader' }, { icon: Coins, k: 'points' },
  { icon: ShieldCheck, k: 'safe' }, { icon: Smartphone, k: 'mobile' }, { icon: Languages, k: 'lang' }, { icon: Gauge, k: 'fast' },
]
const FAQ = ['free', 'points', 'upload', 'rejected', 'privacy', 'help']

function Member({ m }) {
  return (
    <Reveal as="li" className="lift flex flex-col items-center rounded-2xl border border-line bg-surface p-5 text-center shadow-card">
      <Avatar name={m.name} src={publicPhoto(m.photo)} size={88} className="ring-4 ring-brand-soft" />
      <p className="mt-3 font-display text-lg font-semibold">{m.name}</p>
      <p className="text-sm font-semibold text-brand-strong">{m.role}</p>
      {m.bio && <p className="mt-2 text-sm text-muted">{m.bio}</p>}
      {m.contact && <p className="mt-2 break-all text-xs text-muted">{m.contact}</p>}
    </Reveal>
  )
}

export default function AboutPage() {
  const { t } = usePrefs()
  useDocumentTitle(t('nav.about'))
  const team = useAsync((signal) => api('/team', { signal }).then((r) => r.data), [])
  const members = team.data ?? []

  return (
    <div>
      <section className="hero-bg overflow-hidden">
        <div className="relative z-10 mx-auto max-w-3xl px-4 pb-14 pt-14 text-center sm:px-6 sm:pb-20 sm:pt-20">
          <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-sm font-medium text-muted backdrop-blur"><GraduationCap className="size-4 text-brand" aria-hidden="true" />{t('about.badge')}</p>
          <h1 className="animate-fade-up font-display text-4xl font-bold leading-tight sm:text-5xl">{t('about.title')}</h1>
          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg text-muted [animation-delay:100ms]">{t('about.lead')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 animate-fade-up [animation-delay:180ms]">
            <Button to="/papers" size="lg">{t('nav.papers')}</Button>
            <Button to="/upload" size="lg" variant="secondary"><UploadCloud className="size-5" aria-hidden="true" /> {t('nav.upload')}</Button>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6" aria-labelledby="mission">
        <Reveal as="h2" id="mission" className="text-center font-display text-3xl font-bold">{t('about.missionTitle')}</Reveal>
        <Reveal as="p" delay={80} className="mx-auto mt-4 max-w-3xl text-center text-lg text-muted">{t('about.mission')}</Reveal>
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6" aria-labelledby="features">
        <Reveal as="h2" id="features" className="text-center font-display text-3xl font-bold">{t('about.featuresTitle')}</Reveal>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Reveal as="li" key={f.k} delay={(i % 4) * 70} className="lift rounded-2xl border border-line bg-surface p-5 shadow-card">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"><f.icon className="size-5" aria-hidden="true" /></span>
              <h3 className="mt-3 font-display text-lg font-semibold">{t(`about.f.${f.k}.t`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`about.f.${f.k}.d`)}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6" aria-labelledby="how">
        <Reveal as="h2" id="how" className="text-center font-display text-3xl font-bold">{t('about.howTitle')}</Reveal>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {['1', '2', '3', '4'].map((n, i) => (
            <Reveal as="li" key={n} delay={i * 80} className="relative rounded-2xl border border-line bg-surface p-5 shadow-card">
              <span className="absolute right-4 top-3 font-display text-4xl font-bold text-surface-2" aria-hidden="true">{n}</span>
              <h3 className="font-display text-lg font-semibold">{t(`about.how.${n}.t`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`about.how.${n}.d`)}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6" aria-labelledby="team">
        <Reveal as="h2" id="team" className="flex items-center justify-center gap-2 text-center font-display text-3xl font-bold"><UsersRound className="size-7 text-brand" aria-hidden="true" />{t('about.teamTitle')}</Reveal>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{t('about.teamText')}</p>
        {team.error ? <div className="mt-8"><ErrorState message={team.error.message} onRetry={team.reload} /></div> : team.loading && !team.data ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-52" />)}</div>
        ) : members.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-muted">{t('about.teamEmpty')}</p>
        ) : (
          GROUPS.map((g) => {
            const list = members.filter((m) => m.group === g)
            if (!list.length) return null
            return (
              <div key={g} className="mt-10">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted">{g === 'help' && <LifeBuoy className="size-4" aria-hidden="true" />}{t(`about.group.${g}`)}</h3>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((m) => <Member key={m.id} m={m} />)}</ul>
              </div>
            )
          })
        )}
      </section>

      <section className="mx-auto mt-14 max-w-3xl px-4 sm:px-6" aria-labelledby="faq">
        <Reveal as="h2" id="faq" className="text-center font-display text-3xl font-bold">{t('about.faqTitle')}</Reveal>
        <div className="mt-6 space-y-3">
          {FAQ.map((k) => (
            <details key={k} className="group rounded-2xl border border-line bg-surface px-5 py-4 shadow-card open:border-brand/40">
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold marker:hidden">
                {t(`about.faq.${k}.q`)}
                <span className="text-brand transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-muted">{t(`about.faq.${k}.a`)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-3xl px-4 text-center sm:px-6">
        <Lock className="mx-auto mb-3 size-8 text-brand" aria-hidden="true" />
        <p className="text-muted">{t('about.privacy')} <Link to="/privacy" className="font-semibold text-brand-strong underline underline-offset-2">{t('footer.privacy')}</Link> · <Link to="/terms" className="font-semibold text-brand-strong underline underline-offset-2">{t('footer.terms')}</Link></p>
      </section>
    </div>
  )
}
