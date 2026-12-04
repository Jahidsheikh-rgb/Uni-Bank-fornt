import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Clock, Coins, MailWarning } from 'lucide-react'
import toast from 'react-hot-toast'
import Dropzone from './Dropzone'
import TagInput from './TagInput'
import { checkFile, uploadSchema } from './uploadSchema'
import Button from '../../components/ui/Button'
import { FieldError } from '../../components/ui/Field'
import PaperFields from './PaperFields'
import { apiUpload } from '../../lib/api'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const EMPTY = { courseName: '', courseCode: '', level: '', faculty: '', department: '', semester: '', term: '', year: String(new Date().getFullYear()), examType: '', tags: [] }

export default function UploadPage() {
  const { t } = usePrefs()
  const { user, me, getToken, refreshUser } = useAuth()
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [progress, setProgress] = useState(null)
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [checking, setChecking] = useState(false)
  useDocumentTitle(t('upload.title'))

  const { register, control, handleSubmit, setValue, setError, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(uploadSchema),
    defaultValues: EMPTY,
  })

  // The API refuses uploads from unverified emails (spam control); mirror that here.
  if (!(me?.emailVerified ?? user.emailVerified)) {
    const check = async () => {
      setChecking(true)
      try {
        const u = await refreshUser()
        if (!u?.emailVerified) toast(t('verify.notYet'))
      } finally {
        setChecking(false)
      }
    }
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <MailWarning className="mx-auto mb-4 size-12 text-accent" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold">{t('upload.verifyTitle')}</h1>
        <p className="mt-3 text-muted">{t('upload.verifyText', { email: user.email })}</p>
        <Button className="mt-6" size="lg" onClick={check} loading={checking}>{t('verify.check')}</Button>
      </div>
    )
  }

  const onFile = async (f) => {
    setFile(f)
    setFileError(f ? await checkFile(f).then((k) => (k ? t(k) : '')) : '')
  }

  const onSubmit = async (values) => {
    setFormError('')
    const key = await checkFile(file)
    if (key) return setFileError(t(key))

    const fd = new FormData()
    for (const [k, v] of Object.entries(values)) fd.append(k, k === 'tags' ? JSON.stringify(v) : String(v))
    fd.append('file', file)

    try {
      setProgress(0)
      await apiUpload('/questions', fd, { token: await getToken(), onProgress: setProgress })
      toast.success(t('toast.uploaded'))
      setSubmitted(true)
    } catch (err) {
      if (err.details) {
        for (const [field, msg] of Object.entries(err.details)) {
          if (field === 'file') setFileError(msg)
          else setError(field, { message: msg })
        }
      }
      setFormError(err.message)
    } finally {
      setProgress(null)
    }
  }

  const another = () => {
    reset(EMPTY)
    setFile(null)
    setFileError('')
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <span className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-success-soft text-success"><CheckCircle2 className="size-9" aria-hidden="true" /></span>
        <h1 className="font-display text-3xl font-bold">{t('upload.doneTitle')}</h1>
        <p className="mt-3 flex items-start justify-center gap-2 text-muted"><Clock className="mt-1 size-4 shrink-0" aria-hidden="true" /> {t('upload.doneText', { n: me?.costs?.upload ?? 10 })}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={another}>{t('upload.another')}</Button>
          <Button to="/my-uploads" variant="secondary">{t('nav.myUploads')}</Button>
        </div>
      </div>
    )
  }

  const uploading = progress !== null
  const section = 'rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7'
  const heading = 'mb-5 font-display text-xl font-semibold'

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('upload.title')}</h1>
      <p className="mt-2 text-muted">{t('upload.subtitle')}</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-6">
        <fieldset className={section} disabled={uploading}>
          <legend className="sr-only">{t('upload.step1')}</legend>
          <h2 className={heading}>1 · {t('upload.step1')}</h2>
          <Dropzone file={file} onChange={onFile} error={fileError} disabled={uploading} />
        </fieldset>

        <fieldset className={section} disabled={uploading}>
          <legend className="sr-only">{t('upload.step2')}</legend>
          <h2 className={heading}>2 · {t('upload.step2')}</h2>
          <PaperFields register={register} control={control} errors={errors} setValue={setValue} />
        </fieldset>

        <fieldset className={section} disabled={uploading}>
          <legend className="sr-only">{t('upload.step3')}</legend>
          <h2 className={heading}>3 · {t('upload.step3')}</h2>
          <Controller name="tags" control={control} render={({ field }) => <TagInput tags={field.value} onChange={field.onChange} error={errors.tags && t(errors.tags.message || 'val.tags')} />} />
        </fieldset>

        <p className="flex items-start gap-2 rounded-xl bg-accent-soft p-4 text-sm font-medium text-accent"><Coins className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{t('upload.earn', { n: me?.costs?.upload ?? 10 })}</p>

        <p className="rounded-xl bg-brand-soft p-4 text-sm font-medium text-brand-strong">{t('upload.reviewNote')} <Link to="/terms" className="underline underline-offset-2">{t('footer.terms')}</Link></p>

        {uploading && (
          <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={t('upload.uploading')}>
            <div className="mb-1.5 flex justify-between text-sm font-medium"><span>{t('upload.uploading')}</span><span>{progress}%</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        <FieldError>{formError}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || uploading}>{t('upload.submit')}</Button>
      </form>
    </div>
  )
}
