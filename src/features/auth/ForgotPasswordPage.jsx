import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import AuthShell from './AuthShell'
import { Field } from '../../components/ui/Field'
import Button from '../../components/ui/Button'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

export default function ForgotPasswordPage() {
  const { t } = usePrefs()
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  useDocumentTitle(t('auth.forgot'))

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true)
    try {
      await resetPassword(email)
    } catch {
      /* Show the same message either way so this form can't reveal which emails are registered. */
    }
    setBusy(false)
    setSent(true)
  }

  return (
    <AuthShell title={t('auth.resetTitle')} subtitle={sent ? undefined : t('auth.resetSubtitle')} footer={<Link to="/login" className="font-semibold text-brand-strong hover:underline">{t('auth.backToLogin')}</Link>}>
      {sent ? (
        <div role="status" className="rounded-2xl border border-line bg-surface p-6 text-center shadow-card">
          <MailCheck className="mx-auto mb-3 size-10 text-brand" aria-hidden="true" />
          <p>{t('auth.resetSent')}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label={t('auth.email')} type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" size="lg" className="w-full" loading={busy}>{t('auth.sendReset')}</Button>
        </form>
      )}
    </AuthShell>
  )
}
