import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { FieldError } from '../../components/ui/Field'
import PaperFields from '../upload/PaperFields'
import TagInput from '../upload/TagInput'
import { uploadSchema } from '../upload/uploadSchema'
import { api } from '../../lib/api'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

export default function EditPaperModal({ paper, onClose, onSaved }) {
  const { t } = usePrefs()
  const { getToken, isAdmin } = useAuth()
  const [formError, setFormError] = useState('')

  const { register, control, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      courseName: paper.courseName,
      courseCode: paper.courseCode,
      level: paper.level,
      faculty: paper.faculty,
      department: paper.department,
      semester: paper.semester,
      term: paper.term,
      year: String(paper.year),
      examType: paper.examType,
      tags: paper.tags || [],
    },
  })

  const onSubmit = async (values) => {
    setFormError('')
    try {
      const res = await api(`/questions/${paper.id}`, { method: 'PATCH', token: await getToken(), body: values })
      onSaved(res.data)
    } catch (err) {
      if (err.details) for (const [f, msg] of Object.entries(err.details)) setError(f, { message: msg })
      setFormError(err.message)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={t('mine.edit')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" form="edit-paper" loading={isSubmitting}>{t('common.save')}</Button>
        </>
      }
    >
      {!isAdmin && paper.status === 'approved' && (
        <p className="mb-5 rounded-xl bg-warn-soft p-3.5 text-sm font-medium text-warn">{t('mine.editNote')}</p>
      )}
      <form id="edit-paper" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <PaperFields register={register} control={control} errors={errors} setValue={setValue} />
        <div>
          <Controller name="tags" control={control} render={({ field }) => <TagInput tags={field.value} onChange={field.onChange} error={errors.tags && t(errors.tags.message || 'val.tags')} />} />
        </div>
        <FieldError>{formError}</FieldError>
      </form>
    </Modal>
  )
}
