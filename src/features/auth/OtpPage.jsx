import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Loader2, MailCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthShell from './AuthShell'
import { safeNext } from './safeNext'
import Button from '../../components/ui/Button'
import { FieldError } from '../../components/ui/Field'
import { api } from '../../lib/api'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const LEN = 6
const maskLocal = (email = '') => {
  const [l = '', d = ''] = email.split('@')
  return `${l.slice(0, 2)}${'*'.repeat(Math.max(l.length - 2, 1))}@${d}`
}

/** Step 2 of sign-in: enter the 6-digit code we just emailed. */
export default function OtpPage() {
  const { t, lang } = usePrefs()
  const { user, me, loading, meReady, getToken, setMe, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const next = safeNext(location.state?.from)
  const [digits, setDigits] = useState(() => Array(LEN).fill(''))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sending, setSending] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [shake, setShake] = useState(0)
  const [sentTo, setSentTo] = useState('')
  const refs = useRef([])
  const startedFor = useRef(null)
  useDocumentTitle(t('otp.title'))

  const send = useCallback(async () => {
    setSending(true)
    setError('')
    try {
      const res = await api('/auth/otp/send', { method: 'POST', token: await getToken() })
      setSentTo(res.data.email)
      setCooldown(res.data.retryAfter)
    } catch (err) {
      if (err.code === 'OTP_COOLDOWN') setCooldown(err.retryAfter ?? 60) // a code was just sent — that's fine
      else setError(err.message)
    } finally {
      setSending(false)
    }
  }, [getToken])

  // Email the code automatically once per sign-in (a page refresh doesn't send another).
  useEffect(() => {
    if (!user || !meReady || !me?.otp?.required || me.otp.verified) return
    const sessionKey = `vb:otp:${user.uid}:${user.metadata?.lastSignInTime}`
    if (startedFor.current === sessionKey) return
    startedFor.current = sessionKey
    let alreadySent = false
    try {
      alreadySent = !!sessionStorage.getItem(sessionKey)
      sessionStorage.setItem(sessionKey, '1')
    } catch {
      /* private mode */
    }
    if (alreadySent) return
    send()
  }, [user, me, meReady, send])

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => clearInterval(id)
  }, [cooldown])

  const verify = async (code) => {
    setBusy(true)
    setError('')
    try {
      const res = await api('/auth/otp/verify', { method: 'POST', token: await getToken(), body: { code } })
      setMe(res.data)
      toast.success(t('otp.done'))
      navigate(next, { replace: true })
    } catch (err) {
      setError(err.message)
      setDigits(Array(LEN).fill(''))
      setShake((n) => n + 1)
      refs.current[0]?.focus()
    } finally {
      setBusy(false)
    }
  }

  const fill = (from, raw) => {
    const chars = raw.replace(/\D/g, '').slice(0, LEN - from).split('')
    if (!chars.length) return
    const nextDigits = [...digits]
    chars.forEach((c, k) => (nextDigits[from + k] = c))
    setDigits(nextDigits)
    const last = Math.min(from + chars.length, LEN - 1)
    refs.current[last]?.focus()
    if (nextDigits.every(Boolean)) verify(nextDigits.join(''))
  }

  const onKeyDown = (e, i) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      const d = [...digits]
      d[i - 1] = ''
      setDigits(d)
      refs.current[i - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    else if (e.key === 'ArrowRight' && i < LEN - 1) refs.current[i + 1]?.focus()
  }

  if (loading || (user && !meReady)) {
    return <div className="flex min-h-[50vh] items-center justify-center" role="status"><Loader2 className="size-8 animate-spin text-brand" aria-hidden="true" /></div>
  }
  if (!user) return <Navigate to="/login" replace />
  if (!me?.otp?.required || me.otp.verified) return <Navigate to={next} replace />

  const code = digits.join('')
  const target = sentTo || maskLocal(user.email)

  return (
    <AuthShell
      title={t('otp.title')}
      subtitle={t('otp.subtitle', { email: target })}
      footer={
        <button type="button" onClick={async () => { await logout(); navigate('/login') }} className="font-semibold text-brand-strong hover:underline">
          {t('otp.otherAccount')}
        </button>
      }
    >
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong"><MailCheck className="size-7" aria-hidden="true" /></span>

        <div key={shake} role="group" aria-label={t('otp.label')} className={`flex justify-center gap-2 sm:gap-3 ${shake ? 'shake' : ''}`} onPaste={(e) => { e.preventDefault(); fill(0, e.clipboardData.getData('text')) }}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              value={d}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={LEN}
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              autoFocus={i === 0}
              aria-label={`${t('otp.digit')} ${i + 1}`}
              disabled={busy}
              onChange={(e) => fill(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onFocus={(e) => e.target.select()}
              className={`size-11 rounded-xl border bg-surface text-center text-2xl font-bold tabular-nums transition-all focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/20 sm:size-14 ${d ? 'border-brand bg-brand-soft/50' : 'border-line'} ${error ? 'border-danger' : ''}`}
            />
          ))}
        </div>

        <div className="mt-3 min-h-6 text-center"><FieldError>{error}</FieldError></div>

        <Button className="mt-4 w-full" size="lg" loading={busy} disabled={code.length < LEN} onClick={() => verify(code)}>{t('otp.verify')}</Button>

        <p className="mt-5 text-center text-sm text-muted">
          {t('otp.noCode')}{' '}
          <button type="button" disabled={cooldown > 0 || sending} onClick={send} className="font-semibold text-brand-strong hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
            {sending ? t('otp.sending') : cooldown > 0 ? t('otp.resendIn', { s: cooldown.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US') }) : t('otp.resend')}
          </button>
        </p>
        <p className="mt-3 text-center text-xs text-muted">{t('otp.expires')}</p>
      </div>
    </AuthShell>
  )
}
