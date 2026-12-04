import { Link } from 'react-router-dom'
import { LogoMark } from '../ui/Logo'
import usePrefs from '../../hooks/usePrefs'

export default function Footer() {
  const { t, lang } = usePrefs()
  const year = new Date().getFullYear().toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { useGrouping: false })
  const col = 'space-y-2.5 text-sm'
  const a = 'text-muted hover:text-brand-strong hover:underline underline-offset-4'
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="font-display text-lg font-bold">UniBank</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted">{t('footer.about')}</p>
        </div>
        <nav aria-label={t('footer.explore')}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink">{t('footer.explore')}</h2>
          <ul className={col}>
            <li><Link className={a} to="/papers">{t('nav.papers')}</Link></li>
            <li><Link className={a} to="/resources">{t('nav.resources')}</Link></li>
            <li><Link className={a} to="/leaderboard">{t('nav.leaderboard')}</Link></li>
            <li><Link className={a} to="/ask">{t('nav.ask')}</Link></li>
            <li><Link className={a} to="/about">{t('nav.about')}</Link></li>
            <li><Link className={a} to="/upload">{t('nav.upload')}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t('footer.legal')}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink">{t('footer.legal')}</h2>
          <ul className={col}>
            <li><Link className={a} to="/terms">{t('footer.terms')}</Link></li>
            <li><Link className={a} to="/privacy">{t('footer.privacy')}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {year} UniBank · {t('footer.tagline')}
      </div>
    </footer>
  )
}
