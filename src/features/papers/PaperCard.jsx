import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Download, Eye, FileText } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import usePrefs from '../../hooks/usePrefs'
import { departmentLabel, examLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatBytes, formatNumber, formatYear } from '../../lib/format'

const EXAM_TONE = { final: 'success', mid: 'accent', quiz: 'brand' }

function PaperCard({ paper, index = 0 }) {
  const { t, lang } = usePrefs()
  const tags = paper.tags || []

  return (
    <article
      className="group lift relative flex animate-fade-up flex-col rounded-2xl border border-line bg-surface p-5 shadow-card hover:border-brand/40"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-lg bg-surface-2 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-ink">{paper.courseCode}</span>
        <Badge tone={EXAM_TONE[paper.examType] || 'neutral'}>{examLabel(paper.examType, lang)}</Badge>
      </div>

      <h3 className="mt-4 font-display text-xl font-semibold leading-snug">
        <Link to={`/papers/${paper.id}`} className="after:absolute after:inset-0 after:rounded-2xl hover:text-brand-strong focus-visible:outline-offset-4">
          {paper.courseName}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{departmentLabel(paper.department, lang)}</p>

      <p className="mt-4 text-sm font-medium">
        {termLabel(paper.term, lang)} {formatYear(paper.year, lang)} · {semesterLabel(paper.semester, lang)}
      </p>

      {tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t('paper.topics')}>
          {tags.slice(0, 3).map((tag) => (
            <li key={tag} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">#{tag}</li>
          ))}
          {tags.length > 3 && <li className="px-1 py-0.5 text-xs text-muted">+{formatNumber(tags.length - 3, lang)}</li>}
        </ul>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1"><FileText className="size-3.5" aria-hidden="true" />{formatBytes(paper.fileSize)}</span>
            <span className="inline-flex items-center gap-1" title={t('paper.downloads', { n: formatNumber(paper.downloads, lang) })}>
              <Download className="size-3.5" aria-hidden="true" />
              <span key={paper.downloads} className="animate-pop tabular-nums">{formatNumber(paper.downloads, lang)}</span>
            </span>
            <span className="inline-flex items-center gap-1"><Eye className="size-3.5" aria-hidden="true" />{formatNumber(paper.views, lang)}</span>
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-strong transition-transform group-hover:translate-x-0.5">
            {t('paper.open')} <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  )
}

export default memo(PaperCard)
