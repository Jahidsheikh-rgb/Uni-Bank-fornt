import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Coins, LockOpen, Upload } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { FieldError } from '../../components/ui/Field'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'
import { formatNumber } from '../../lib/format'
import { unlockPaper } from './papersApi'

/** Confirms spending points once per paper. After that, reading and downloading are free. */
export default function UnlockDialog({ open, paperId, cost, balance, onClose, onUnlocked }) {
  const { t, lang } = usePrefs()
  const { getToken, refreshMe } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const enough = balance >= cost
  const n = (v) => formatNumber(v, lang)

  const go = async () => {
    setBusy(true)
    setError('')
    try {
      const res = await unlockPaper(paperId, { token: await getToken() })
      await refreshMe()
      onUnlocked(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={enough ? t('unlock.title') : t('unlock.noPointsTitle')}
      footer={
        enough ? (
          <>
            <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
            <Button onClick={go} loading={busy} data-autofocus><LockOpen className="size-4" aria-hidden="true" /> {t('unlock.confirm', { n: n(cost) })}</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>{t('common.close')}</Button>
            <Button to="/upload"><Upload className="size-4" aria-hidden="true" /> {t('nav.upload')}</Button>
          </>
        )
      }
    >
      <div className="flex items-center justify-center gap-3 rounded-2xl bg-accent-soft py-5 text-accent">
        <Coins className="size-8" aria-hidden="true" />
        <div className="text-center">
          <p className="font-display text-3xl font-bold tabular-nums">{n(balance)}</p>
          <p className="text-xs font-semibold uppercase tracking-wide">{t('points.balance')}</p>
        </div>
      </div>
      <p className="mt-4 text-sm">{enough ? t('unlock.text', { n: n(cost), left: n(balance - cost) }) : t('unlock.noPointsText', { n: n(cost) })}</p>
      {!enough && <p className="mt-2 text-sm text-muted">{t('unlock.earn')} <Link to="/profile#points" onClick={onClose} className="font-semibold text-brand-strong underline underline-offset-2">{t('unlock.rules')}</Link></p>}
      <FieldError>{error}</FieldError>
    </Modal>
  )
}
