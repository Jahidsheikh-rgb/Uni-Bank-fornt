import { useWatch } from 'react-hook-form'
import { Field } from '../../components/ui/Field'
import usePrefs from '../../hooks/usePrefs'
import { EXAM_TYPES, LEVELS, SEMESTERS, TERMS, facultiesOf, programsOf, semesterLabel } from '../../lib/constants'

/** All paper-metadata inputs, shared by the upload form and the edit dialog. */
export default function PaperFields({ register, control, errors, setValue }) {
  const { t, lang } = usePrefs()
  const level = useWatch({ control, name: 'level' })
  const faculty = useWatch({ control, name: 'faculty' })
  const err = (k) => errors[k] && t(errors[k].message)

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={t('upload.courseName')} placeholder="Database Management Systems" error={err('courseName')} {...register('courseName')} />
      <Field label={t('upload.courseCode')} placeholder="CSE-312" autoCapitalize="characters" error={err('courseCode')} {...register('courseCode')} />

      <Field as="select" label={t('filters.level')} error={err('level')} {...register('level', { onChange: () => { setValue('faculty', ''); setValue('department', '') } })}>
        <option value="">{t('upload.choose')}</option>
        {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name[lang]}</option>)}
      </Field>
      <Field as="select" label={t('filters.faculty')} disabled={!level} error={err('faculty')} {...register('faculty', { onChange: () => setValue('department', '') })}>
        <option value="">{t('upload.choose')}</option>
        {facultiesOf(level).map((f) => <option key={f.id} value={f.id}>{f.name[lang]}</option>)}
      </Field>
      <Field as="select" className="sm:col-span-2" label={t('filters.department')} disabled={!faculty} error={err('department')} {...register('department')}>
        <option value="">{t('upload.choose')}</option>
        {programsOf({ level, faculty }).map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
      </Field>

      <Field as="select" label={t('filters.semester')} error={err('semester')} {...register('semester')}>
        <option value="">{t('upload.choose')}</option>
        {SEMESTERS.map((s) => <option key={s} value={s}>{semesterLabel(s, lang)}</option>)}
      </Field>
      <Field as="select" label={t('filters.term')} error={err('term')} {...register('term')}>
        <option value="">{t('upload.choose')}</option>
        {TERMS.map((x) => <option key={x.id} value={x.id}>{x.name[lang]}</option>)}
      </Field>

      <Field label={t('filters.year')} type="number" inputMode="numeric" min="2000" max={new Date().getFullYear() + 1} error={err('year')} {...register('year')} />
      <Field as="select" label={t('filters.examType')} error={err('examType')} {...register('examType')}>
        <option value="">{t('upload.choose')}</option>
        {EXAM_TYPES.map((e) => <option key={e.id} value={e.id}>{e.name[lang]}</option>)}
      </Field>
    </div>
  )
}
