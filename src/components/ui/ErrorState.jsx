import { CloudOff } from 'lucide-react'
import Button from './Button'
import usePrefs from '../../hooks/usePrefs'

export default function ErrorState({ message, onRetry }) {
  const { t } = usePrefs()
  return (
    <div role="alert" className="rounded-2xl border border-danger/30 bg-danger-soft px-6 py-10 text-center">
      <CloudOff className="mx-auto mb-3 size-8 text-danger" aria-hidden="true" />
      <p className="font-semibold text-danger">{message || t('err.generic')}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  )
}
