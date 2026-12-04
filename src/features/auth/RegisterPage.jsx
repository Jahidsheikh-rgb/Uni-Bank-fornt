import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import AuthShell from './AuthShell'
import { SOCIAL_PROVIDERS } from '../../config'
import SocialButtons from './SocialButtons'
import PasswordField from './PasswordField'
import { authErrorKey } from '../../context/authErrors'
import toast from 'react-hot-toast'
import { Field, FieldError } from '../../components/ui/Field'
import Button from '../../components/ui/Button'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'
import { safeNext } from './safeNext'

const schema = z.object({
  name: z.string().trim().min(2, 'val.name').max(60, 'val.name'),
  email: z.string().trim().min(1, 'val.required').email('err.badEmail'),
  password: z
    .string()
    .min(8, 'val.password')
    .regex(/[A-Za-z\u0980-\u09FF]/, 'val.password')
    .regex(/\d/, 'val.password'),
  terms: z.literal(true, { error: 'val.terms' }),
})

function strength(pw) {
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(s, 4)
}

export default function RegisterPage() {
  const { t } = usePrefs()
  const { user, register: signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const next = safeNext(location.state?.from)
  const [formError, setFormError] = useState('')
  useDocumentTitle(t('nav.signUp'))

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', terms: false },
  })
  const pw = useWatch({ control, name: 'password' }) || ''
  const score = strength(pw)

  if (user) return <Navigate to={next} replace />

  const onSubmit = async (values) => {
    setFormError('')
    try {
      await signUp(values) // the app now sends a 6-digit code to this address and asks for it
      toast.success(t('toast.accountCreated'))
    } catch (err) {
      setFormError(t(authErrorKey(err) || 'err.generic'))
    }
  }

  const bars = ['bg-danger', 'bg-warn', 'bg-accent', 'bg-success']
  return (
    <AuthShell
      title={t('auth.createAccount')}
      subtitle={t('auth.registerSubtitle')}
      footer={<>{t('auth.haveAccount')} <Link to="/login" state={location.state} className="font-semibold text-brand-strong hover:underline">{t('nav.signIn')}</Link></>}
    >
      <SocialButtons googleLabel={t('auth.googleSignUp')} onSuccess={() => navigate(next, { replace: true })} />
      {SOCIAL_PROVIDERS.length > 0 && (
        <div className="my-6 flex items-center gap-4 text-sm text-muted" aria-hidden="true">
          <span className="h-px flex-1 bg-line" /> {t('auth.or')} <span className="h-px flex-1 bg-line" />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label={t('auth.name')} autoComplete="name" error={errors.name && t(errors.name.message)} {...register('name')} />
        <Field label={t('auth.email')} type="email" autoComplete="email" inputMode="email" error={errors.email && t(errors.email.message)} {...register('email')} />
        <div>
          <PasswordField label={t('auth.password')} autoComplete="new-password" hint={t('val.password')} error={errors.password && t(errors.password.message)} {...register('password')} />
          {pw && (
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < score ? bars[score - 1] : 'bg-surface-2'}`} />)}
            </div>
          )}
          {pw && <p className="mt-1 text-xs text-muted" aria-live="polite">{t(`auth.strength.${score}`)}</p>}
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--brand)]" aria-invalid={errors.terms ? 'true' : undefined} {...register('terms')} />
            <span>
              {t('auth.agree')} <Link to="/terms" target="_blank" className="font-semibold text-brand-strong underline underline-offset-2">{t('footer.terms')}</Link> {t('auth.and')} <Link to="/privacy" target="_blank" className="font-semibold text-brand-strong underline underline-offset-2">{t('footer.privacy')}</Link>
            </span>
          </label>
          <FieldError>{errors.terms && t(errors.terms.message)}</FieldError>
        </div>

        <FieldError>{formError}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>{t('auth.createAccount')}</Button>
      </form>
    </AuthShell>
  )
}
