import { Clock } from 'lucide-react'
import usePrefs from '../../hooks/usePrefs'
import { formatNumber, timeLeft } from '../../lib/format'

/** "Deletes automatically in 2 days 5 h" — turns amber under a day, red when about to go. */
export default function Countdown({ deleteAt, className = '' }) {
  const { t, lang } = usePrefs()
  const { days, hours, over } = timeLeft(deleteAt)
  const urgent = days < 1
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${urgent ? 'text-danger' : 'text-warn'} ${className}`}>
      <Clock className="size-3.5" aria-hidden="true" />
      {over ? t('queue.deletingSoon') : t('queue.deletesIn', { d: formatNumber(days, lang), h: formatNumber(hours, lang) })}
    </span>
  )
}
