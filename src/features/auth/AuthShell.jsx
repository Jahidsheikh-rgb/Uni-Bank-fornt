import { Link } from 'react-router-dom'
import { BookOpenCheck, Download, ShieldCheck } from 'lucide-react'
import Logo from '../../components/ui/Logo'
import usePrefs from '../../hooks/usePrefs'

export default function AuthShell({ title, subtitle, children, footer }) {
  const { t } = usePrefs()
  const points = [
    { icon: BookOpenCheck, text: t('auth.point1') },
    { icon: Download, text: t('auth.point2') },
    { icon: ShieldCheck, text: t('auth.point3') },
  ]
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl lg:grid-cols-2">
      <aside
        className="relative m-4 hidden flex-col justify-between overflow-hidden rounded-3xl p-10 text-white lg:flex"
        style={{ background: 'linear-gradient(150deg, #0b3b37 0%, #0f766e 70%, #14a89c 100%)' }}
      >
        <p className="font-display text-3xl font-bold leading-tight">{t('auth.tagline')}</p>
        <ul className="space-y-5">
          {points.map((p) => (
            <li key={p.text} className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><p.icon className="size-5" aria-hidden="true" /></span>
              <span className="pt-1.5 text-lg/snug opacity-95">{p.text}</span>
            </li>
          ))}
        </ul>
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-white/10" aria-hidden="true" />
      </aside>

      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-center text-sm text-muted">{footer}</p>}
          <p className="mt-6 text-center text-xs text-muted">
            <Link to="/terms" className="underline underline-offset-4 hover:text-ink">{t('footer.terms')}</Link> · <Link to="/privacy" className="underline underline-offset-4 hover:text-ink">{t('footer.privacy')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
