import { ShieldBan } from 'lucide-react'
import Button from '../components/ui/Button'
import useAuth from '../hooks/useAuth'
import usePrefs from '../hooks/usePrefs'

/** Shown instead of the site when an admin has blocked the signed-in account. */
export default function Blocked({ message }) {
  const { t } = usePrefs()
  const { logout } = useAuth()
  return (
    <main className="flex min-h-dvh items-center justify-center px-4" role="alert">
      <div className="max-w-md text-center">
        <span className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-danger-soft text-danger"><ShieldBan className="size-8" aria-hidden="true" /></span>
        <h1 className="font-display text-3xl font-bold">{t('blocked.title')}</h1>
        <p className="mt-3 text-muted">{message || t('blocked.text')}</p>
        <Button className="mt-6" size="lg" variant="secondary" onClick={logout}>{t('nav.logout')}</Button>
      </div>
    </main>
  )
}
