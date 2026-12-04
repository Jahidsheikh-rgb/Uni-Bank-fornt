import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Gauge, KeyRound, Languages, LogOut, MailCheck, Monitor, Moon, Palette, Shield, Sparkles, Sun } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import Reveal from '../../components/ui/Reveal'
import Segmented from '../../components/ui/Segmented'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const PROVIDER_LABEL = { 'google.com': 'Google', 'facebook.com': 'Facebook', 'apple.com': 'Apple', password: 'Email & password' }

function Section({ icon: Icon, title, children, delay = 0 }) {
  return (
    <Reveal as="section" delay={delay} className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <h2 className="flex items-center gap-2.5 font-display text-xl font-semibold">
        <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand-strong"><Icon className="size-[18px]" aria-hidden="true" /></span>
        {title}
      </h2>
      <div className="mt-5 space-y-6">{children}</div>
    </Reveal>
  )
}

const Row = ({ label, hint, children }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <p className="font-semibold">{label}</p>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
    </div>
    {children}
  </div>
)

export default function SettingsPage() {
  const { t, lang, setLang, themePref, setThemePref, motion, setMotion } = usePrefs()
  const { user, resetPassword, logout } = useAuth()
  const navigate = useNavigate()
  const [resetting, setResetting] = useState(false)
  useDocumentTitle(t('nav.settings'))

  const providers = (user?.providerData ?? []).map((p) => PROVIDER_LABEL[p.providerId] || p.providerId)
  const hasPassword = user?.providerData?.some((p) => p.providerId === 'password')

  const sendReset = async () => {
    setResetting(true)
    try {
      await resetPassword(user.email)
      toast.success(t('settings.resetSent'))
    } catch {
      toast.error(t('err.tooMany'))
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('nav.settings')}</h1>
        <p className="mt-1.5 text-muted">{t('settings.subtitle')}</p>
      </div>

      <Section icon={Palette} title={t('settings.appearance')}>
        <Row label={t('settings.theme')} hint={t('settings.themeHint')}>
          <Segmented
            label={t('settings.theme')}
            value={themePref}
            onChange={setThemePref}
            options={[
              { value: 'light', label: t('settings.light'), icon: Sun },
              { value: 'dark', label: t('settings.dark'), icon: Moon },
              { value: 'system', label: t('settings.system'), icon: Monitor },
            ]}
          />
        </Row>
        <Row label={t('settings.language')} hint={t('settings.languageHint')}>
          <Segmented
            label={t('settings.language')}
            value={lang}
            onChange={setLang}
            options={[
              { value: 'en', label: 'English', icon: Languages },
              { value: 'bn', label: 'বাংলা', icon: Languages },
            ]}
          />
        </Row>
        <Row label={t('settings.motion')} hint={t('settings.motionHint')}>
          <Segmented
            label={t('settings.motion')}
            value={motion}
            onChange={setMotion}
            options={[
              { value: 'auto', label: t('settings.motionAuto'), icon: Sparkles },
              { value: 'off', label: t('settings.motionOff'), icon: Gauge },
            ]}
          />
        </Row>
      </Section>

      <Section icon={Shield} title={t('settings.security')} delay={60}>
        <Row label={t('settings.signedInWith')} hint={user?.email}>
          <div className="flex flex-wrap gap-2">
            {providers.map((p) => <span key={p} className="rounded-full bg-surface-2 px-3 py-1 text-sm font-semibold">{p}</span>)}
          </div>
        </Row>
        <Row label={t('settings.twoStep')} hint={t('settings.twoStepHint')}>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success"><MailCheck className="size-4" aria-hidden="true" />{t('settings.on')}</span>
        </Row>
        {hasPassword && (
          <Row label={t('settings.password')} hint={t('settings.passwordHint')}>
            <Button variant="secondary" onClick={sendReset} loading={resetting}><KeyRound className="size-4" aria-hidden="true" /> {t('settings.sendReset')}</Button>
          </Row>
        )}
      </Section>

      <Section icon={LogOut} title={t('settings.account')} delay={100}>
        <Row label={t('nav.logout')} hint={t('settings.logoutHint')}>
          <Button variant="secondary" className="text-danger" onClick={async () => { await logout(); toast(t('toast.signedOut'), { icon: '👋' }); navigate('/') }}><LogOut className="size-4" aria-hidden="true" /> {t('nav.logout')}</Button>
        </Row>
        <p className="text-sm text-muted">
          {t('settings.privacyNote')}{' '}
          <Link to="/privacy" className="font-semibold text-brand-strong underline underline-offset-2">{t('footer.privacy')}</Link>
        </p>
      </Section>
    </div>
  )
}
