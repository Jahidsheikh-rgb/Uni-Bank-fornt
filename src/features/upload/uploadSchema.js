import { z } from 'zod'
import { EXAM_TYPES, FACULTIES, LEVELS, SEMESTERS, TERMS, programsOf } from '../../lib/constants'
import { LIMITS } from '../../config'

// Messages are i18n keys, translated where they are rendered.
// The API re-validates everything (and derives `level` itself) — this is only for fast feedback.
const thisYear = new Date().getFullYear()

export const uploadSchema = z
  .object({
    courseName: z.string().trim().min(3, 'val.courseName').max(80, 'val.courseName'),
    courseCode: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{2,6}[- ]?\d{2,4}[A-Za-z]?$/, 'val.courseCode'),
    level: z.enum(LEVELS.map((l) => l.id), { error: 'val.select' }),
    faculty: z.enum(FACULTIES.map((f) => f.id), { error: 'val.select' }),
    department: z.string().min(1, 'val.select'),
    semester: z.enum(SEMESTERS, { error: 'val.select' }),
    term: z.enum(TERMS.map((x) => x.id), { error: 'val.select' }),
    year: z.coerce.number({ error: 'val.year' }).int('val.year').min(2000, 'val.year').max(thisYear + 1, 'val.year'),
    examType: z.enum(EXAM_TYPES.map((e) => e.id), { error: 'val.select' }),
    tags: z.array(z.string().trim().min(1).max(LIMITS.tagMaxLength)).min(1, 'val.tags').max(LIMITS.maxTags),
  })
  .refine((v) => programsOf({ level: v.level, faculty: v.faculty }).some((p) => p.id === v.department), {
    path: ['department'],
    message: 'val.select',
  })

/** Client-side file checks. Returns an i18n key or null. */
export async function checkFile(file) {
  if (!file) return 'val.fileRequired'
  if (file.size > LIMITS.maxFileMB * 1024 * 1024) return 'val.fileSize'
  if (file.size < 100) return 'val.fileType'
  try {
    const head = await file.slice(0, 5).text()
    if (head !== '%PDF-') return 'val.fileType'
  } catch {
    return 'val.fileType'
  }
  return null
}
