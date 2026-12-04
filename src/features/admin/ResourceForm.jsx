import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { UploadCloud } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/ui/Button'
import { Field, FieldError } from '../../components/ui/Field'
import Dropzone from '../upload/Dropzone'
import { checkFile } from '../upload/uploadSchema'
import { apiUpload } from '../../lib/api'
import { PROGRAMS } from '../../lib/constants'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

const schema = z.object({
  title: z.string().trim().min(3, 'val.title').max(120, 'val.title'),
  author: z.string().trim().max(80, 'val.title').optional(),
  type: z.enum(['book', 'note'], { error: 'val.select' }),
  department: z.string().min(1, 'val.select'),
  courseCode: z.string().trim().refine((v) => v === '' || /^[A-Za-z]{2,6}[- ]?\d{2,4}[A-Za-z]?$/.test(v), 'val.courseCode').optional(),
  description: z.string().trim().max(300, 'val.title').optional(),
})
const EMPTY = { title: '', author: '', type: '', department: '', courseCode: '', description: '' }

/** Publish a book or notes. Used by admins (`/admin/resources`) and by moderators for a resource task (`/staff/resources` + taskId). */
export default function ResourceForm({ endpoint, extra = {}, onDone }) {
  const { t, lang } = usePrefs()
  const { getToken } = useAuth()
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [progress, setProgress] = useState(null)
  const [formError, setFormError] = useState('')
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY })
  const err = (k) => errors[k] && t(errors[k].message)

  const onFile = async (f) => {
    setFile(f)
    setFileError(f ? await checkFile(f).then((k) => (k ? t(k) : '')) : '')
  }

  const onSubmit = async (values) => {
    setFormError('')
    const key = await checkFile(file)
    if (key) return setFileError(t(key))
    const fd = new FormData()
    for (const [k, v] of Object.entries({ ...values, ...extra })) fd.append(k, v ?? '')
    fd.append('file', file)
    try {
      setProgress(0)
      const res = await apiUpload(endpoint, fd, { token: await getToken(), onProgress: setProgress })
      toast.success(t('admin.res.published'))
      reset(EMPTY)
      setFile(null)
      onDone?.(res.data)
    } catch (e) {
      if (e.details) for (const [f, msg] of Object.entries(e.details)) (f === 'file' ? setFileError(msg) : setError(f, { message: msg }))
      setFormError(e.message)
    } finally {
      setProgress(null)
    }
  }

  const uploading = progress !== null
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><UploadCloud className="size-5 text-brand" aria-hidden="true" /> {t('admin.res.new')}</h2>
      <fieldset disabled={uploading} className="space-y-4">
        <Dropzone file={file} onChange={onFile} error={fileError} disabled={uploading} />
        <Field label={t('admin.res.title')} error={err('title')} {...register('title')} />
        <Field label={t('admin.res.author')} error={err('author')} {...register('author')} />
        <Field as="select" label={t('res.type')} error={err('type')} {...register('type')}>
          <option value="">{t('upload.choose')}</option>
          <option value="book">{t('res.type.book')}</option>
          <option value="note">{t('res.type.note')}</option>
        </Field>
        <Field as="select" label={t('filters.department')} error={err('department')} {...register('department')}>
          <option value="">{t('upload.choose')}</option>
          <option value="general">{t('res.general')}</option>
          {PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
        </Field>
        <Field label={t('admin.res.code')} placeholder="CSE-312" error={err('courseCode')} {...register('courseCode')} />
        <Field as="textarea" rows={3} maxLength={300} label={t('admin.res.desc')} error={err('description')} {...register('description')} />
      </fieldset>
      {uploading && (
        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={t('upload.uploading')}>
          <div className="mb-1 flex justify-between text-sm font-medium"><span>{t('upload.uploading')}</span><span>{progress}%</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress}%` }} /></div>
        </div>
      )}
      <FieldError>{formError}</FieldError>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting || uploading}>{t('admin.res.publish')}</Button>
    </form>
  )
}
