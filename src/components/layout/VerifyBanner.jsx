import { useState } from 'react'
import { MailWarning } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

/** Shown to email/password users until they confirm their address. */
export default function VerifyBanner() {
  const { user, me, resendVerification, refreshUser } = useAuth()
  const { t } = usePrefs()
  const [busy, setBusy] = useState(false)
  // With email codes switched on, the code itself proves the address, so this link-based banner isn't needed.
  if (!user || user.emailVerified || !me || me.otp.required) return null

  const resend = async () => {
    setBusy(true)
    try {
      await resendVerification()
      toast.success(t('verify.sent'))
    } catch {
      toast.error(t('err.tooMany'))
    } finally {
      setBusy(false)
    }
  }
  const check = async () => {
    setBusy(true)
    try {
      const u = await refreshUser()
      if (u?.emailVerified) toast.success(t('verify.done'))
      else toast(t('verify.notYet'))
    } finally {
      setBusy(false)
    }
  }
  const btn = 'rounded-lg px-3 py-1.5 font-semibold underline underline-offset-4 hover:bg-warn/10 disabled:opacity-50'
  return (
    <div role="status" className="border-b border-warn/25 bg-warn-soft text-warn">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm sm:px-6">
        <MailWarning className="size-4 shrink-0" aria-hidden="true" />
        <p className="font-medium">{t('verify.banner', { email: user.email })}</p>
        <div className="flex gap-1">
          <button type="button" className={btn} onClick={resend} disabled={busy}>{t('verify.resend')}</button>
          <button type="button" className={btn} onClick={check} disabled={busy}>{t('verify.check')}</button>
        </div>
      </div>
    </div>
  )
}
