import { X } from 'lucide-react'
import { Field } from '../../components/ui/Field'
import usePrefs from '../../hooks/usePrefs'
import { EXAM_TYPES, LEVELS, SEMESTERS, TERMS, facultiesOf, programsOf, semesterLabel } from '../../lib/constants'
import { formatYear } from '../../lib/format'

const pill = (on) =>
  `min-h-10 rounded-xl border px-3 text-sm font-semibold transition-all press ${on ? 'border-brand bg-brand text-on-brand shadow-sm' : 'border-line bg-surface hover:border-brand/50 hover:bg-surface-2'}`

export default function FilterPanel({ filters, onChange, onClear, activeCount }) {
  const { t, lang } = usePrefs()
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: 12 }, (_, i) => thisYear - i)
  const set = (patch) => onChange({ ...filters, ...patch })
  const faculties = facultiesOf(filters.level)
  const programs = programsOf({ level: filters.level, faculty: filters.faculty })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{t('filters.title')}</h2>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-strong hover:bg-brand-soft">
            <X className="size-4" aria-hidden="true" /> {t('filters.clear')}
          </button>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t('filters.level')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" aria-pressed={filters.level === l.id} className={pill(filters.level === l.id)} onClick={() => set({ level: filters.level === l.id ? '' : l.id, faculty: '', department: '' })}>
              {l.name[lang]}
            </button>
          ))}
        </div>
      </fieldset>

      <Field as="select" label={t('filters.faculty')} value={filters.faculty} onChange={(e) => set({ faculty: e.target.value, department: '' })}>
        <option value="">{t('filters.all')}</option>
        {faculties.map((f) => <option key={f.id} value={f.id}>{f.name[lang]}</option>)}
      </Field>

      <Field as="select" label={t('filters.department')} value={filters.department} onChange={(e) => set({ department: e.target.value })}>
        <option value="">{t('filters.all')}</option>
        {programs.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t('filters.term')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {TERMS.map((x) => (
            <button key={x.id} type="button" aria-pressed={filters.term === x.id} className={pill(filters.term === x.id)} onClick={() => set({ term: filters.term === x.id ? '' : x.id })}>
              {x.name[lang]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t('filters.semester')}</legend>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-4 lg:grid-cols-4">
          {SEMESTERS.map((s) => (
            <button key={s} type="button" aria-pressed={filters.semester === s} aria-label={semesterLabel(s, lang)} className={pill(filters.semester === s)} onClick={() => set({ semester: filters.semester === s ? '' : s })}>
              {Number(s.split('-')[0]).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t('filters.examType')}</legend>
        <div className="flex flex-wrap gap-2">
          {EXAM_TYPES.map((e) => (
            <button key={e.id} type="button" aria-pressed={filters.examType === e.id} className={pill(filters.examType === e.id)} onClick={() => set({ examType: filters.examType === e.id ? '' : e.id })}>
              {e.name[lang]}
            </button>
          ))}
        </div>
      </fieldset>

      <Field as="select" label={t('filters.year')} value={filters.year} onChange={(e) => set({ year: e.target.value })}>
        <option value="">{t('filters.anyYear')}</option>
        {years.map((y) => <option key={y} value={y}>{formatYear(y, lang)}</option>)}
      </Field>
    </div>
  )
}
