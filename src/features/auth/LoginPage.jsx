import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Info } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthShell from './AuthShell'
import { SOCIAL_PROVIDERS } from '../../config'
import SocialButtons from './SocialButtons'
import PasswordField from './PasswordField'
import { authErrorKey } from '../../context/authErrors'
import { FieldError } from '../../components/ui/Field'
import { Field } from '../../components/ui/Field'
import Button from '../../components/ui/Button'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'
import { isInAppBrowser, safeNext } from './safeNext'

const schema = z.object({
  email: z.string().trim().min(1, 'val.required').email('err.badEmail'),
  password: z.string().min(1, 'val.required'),
  remember: z.boolean().optional(),
})

export default function LoginPage() {
  const { t } = usePrefs()
  const { user, signInEmail } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const next = safeNext(location.state?.from)
  const [formError, setFormError] = useState('')
  useDocumentTitle(t('nav.signIn'))

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false },
  })

  const remember = useWatch({ control, name: 'remember' })

  if (user) return <Navigate to={next} replace />

  const onSubmit = async ({ email, password, remember }) => {
    setFormError('')
    try {
      await signInEmail(email, password, remember)
      toast.success(t('toast.signedIn'))
      navigate(next, { replace: true })
    } catch (err) {
      setFormError(t(authErrorKey(err) || 'err.generic'))
    }
  }

  return (
    <AuthShell
      title={t('auth.welcomeBack')}
      subtitle={t('auth.loginSubtitle')}
      footer={<>{t('auth.noAccount')} <Link to="/register" state={location.state} className="font-semibold text-brand-strong hover:underline">{t('nav.signUp')}</Link></>}
    >
      {isInAppBrowser() && (
        <div role="note" className="mb-5 flex items-start gap-2.5 rounded-xl bg-warn-soft p-3.5 text-sm font-medium text-warn">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t('auth.inAppBrowser')}
        </div>
      )}
      <SocialButtons remember={remember} onSuccess={() => navigate(next, { replace: true })} />
      {SOCIAL_PROVIDERS.length > 0 && (
        <div className="my-6 flex items-center gap-4 text-sm text-muted" aria-hidden="true">
          <span className="h-px flex-1 bg-line" /> {t('auth.or')} <span className="h-px flex-1 bg-line" />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label={t('auth.email')} type="email" autoComplete="email" inputMode="email" error={errors.email && t(errors.email.message)} {...register('email')} />
        <PasswordField label={t('auth.password')} autoComplete="current-password" error={errors.password && t(errors.password.message)} {...register('password')} />

        <div className="flex items-center justify-between gap-4">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
            <input type="checkbox" className="size-5 accent-[var(--brand)]" {...register('remember')} />
            <span>{t('auth.remember')}</span>
          </label>
          <Link to="/forgot-password" className="text-sm font-semibold text-brand-strong hover:underline">{t('auth.forgot')}</Link>
        </div>

        <FieldError>{formError}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>{t('nav.signIn')}</Button>
      </form>
      <p className="mt-4 text-center text-xs text-muted">{t('auth.sharedDevice')}</p>
    </AuthShell>
  )
}
