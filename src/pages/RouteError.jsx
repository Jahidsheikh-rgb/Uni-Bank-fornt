import { useRouteError } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import usePrefs from '../hooks/usePrefs'

/** Catches render errors and failed lazy-chunk loads (common after a redeploy). */
export default function RouteError() {
  const error = useRouteError()
  const { t } = usePrefs()
  if (import.meta.env.DEV) console.error(error)
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center" role="alert">
      <TriangleAlert className="mx-auto mb-4 size-12 text-accent" aria-hidden="true" />
      <h1 className="font-display text-2xl font-bold">{t('error.title')}</h1>
      <p className="mt-2 text-muted">{t('error.text')}</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-brand px-5 font-semibold text-on-brand hover:bg-brand-strong">
        {t('error.reload')}
      </button>
    </div>
  )
}
