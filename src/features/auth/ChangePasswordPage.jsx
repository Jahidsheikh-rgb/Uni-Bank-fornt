import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthShell from './AuthShell'
import PasswordField from './PasswordField'
import Button from '../../components/ui/Button'
import { FieldError } from '../../components/ui/Field'
import { authErrorKey } from '../../context/authErrors'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const schema = z
  .object({
    password: z.string().min(10, 'val.password10').regex(/[A-Za-z\u0980-\u09FF]/, 'val.password10').regex(/\d/, 'val.password10'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'val.match' })

/** Accounts an admin created start with a temporary password. This step makes the owner choose a private one. */
export default function ChangePasswordPage() {
  const { t } = usePrefs()
  const { user, me, meReady, changePassword, isAdmin, isModerator, logout } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  useDocumentTitle(t('pwd.title'))
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '', confirm: '' } })

  if (!user) return <Navigate to="/login" replace />
  if (meReady && !me?.mustChangePassword) return <Navigate to="/" replace />

  const onSubmit = async ({ password }) => {
    setFormError('')
    try {
      await changePassword(password)
      toast.success(t('pwd.done'))
      navigate(isModerator && !isAdmin ? '/moderator' : '/', { replace: true })
    } catch (err) {
      setFormError(err.code ? t(authErrorKey(err)) : err.message)
    }
  }

  return (
    <AuthShell
      title={t('pwd.title')}
      subtitle={t('pwd.subtitle')}
      footer={<button type="button" onClick={async () => { await logout(); navigate('/login') }} className="font-semibold text-brand-strong hover:underline">{t('otp.otherAccount')}</button>}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <PasswordField label={t('pwd.new')} autoComplete="new-password" hint={t('val.password10')} error={errors.password && t(errors.password.message)} {...register('password')} />
        <PasswordField label={t('pwd.confirm')} autoComplete="new-password" error={errors.confirm && t(errors.confirm.message)} {...register('confirm')} />
        <FieldError>{formError}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}><KeyRound className="size-4" aria-hidden="true" /> {t('pwd.save')}</Button>
      </form>
    </AuthShell>
  )
}
