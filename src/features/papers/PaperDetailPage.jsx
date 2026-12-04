import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Calendar, Coins, Download, Eye, FileText, GraduationCap, Lock, LockOpen, ShieldAlert, Upload, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import AiPanel from '../ai/AiPanel'
import PdfReader from '../reader/PdfReader'
import UnlockDialog from './UnlockDialog'
import useFileSource from './useFileSource'
import { fetchFile, getPaper, saveBlob } from './papersApi'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'
import { departmentLabel, examLabel, facultyLabel, levelLabel, semesterLabel, termLabel } from '../../lib/constants'
import { formatBytes, formatDate, formatNumber, formatYear } from '../../lib/format'

function Meta({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-strong">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
        <dd className="font-medium">{children}</dd>
      </div>
    </div>
  )
}

export default function PaperDetailPage() {
  const { id } = useParams()
  const { t, lang } = usePrefs()
  const navigate = useNavigate()
  const { user, loading: authLoading, getToken } = useAuth()
  const [unlockOpen, setUnlockOpen] = useState(false)
  const [justUnlocked, setJustUnlocked] = useState(false)
  const [busy, setBusy] = useState(false)
  const wantsDownload = useRef(false)
  const readerRef = useRef(null)
  const [sp] = useSearchParams()
  const initialPage = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1) // from an AI-search result

  const { data: paper, error, reload, setData } = useAsync(
    async (signal) => (await getPaper(id, { signal, token: await getToken() })).data,
    [id, user?.uid],
  )
  useDocumentTitle(paper?.courseName)

  const { fetchBlob, getSource } = useFileSource('/questions', id)

  const runDownload = useCallback(async () => {
    setBusy(true)
    const tid = toast.loading(t('toast.downloading'))
    try {
      const { blob, filename } = await fetchFile('/questions', id, { token: await getToken(), download: true })
      saveBlob(blob, filename)
      // The server has counted it — mirror that here immediately so the number visibly ticks up.
      setData((p) => (p && !p.access?.free ? { ...p, downloads: p.downloads + 1 } : p))
      toast.success(t('paper.downloaded'), { id: tid })
    } catch (err) {
      toast.error(err.message, { id: tid })
    } finally {
      setBusy(false)
    }
  }, [id, getToken, setData, t])

  const onDownloadClick = () => {
    if (!user) {
      toast(t('paper.signInToDownload'), { icon: '🔒' })
      return navigate('/login', { state: { from: `/papers/${id}` } })
    }
    if (!paper.access?.unlocked) {
      wantsDownload.current = true
      return setUnlockOpen(true)
    }
    return runDownload()
  }

  const onUnlocked = (res) => {
    setUnlockOpen(false)
    setJustUnlocked(true)
    setData((p) => ({ ...p, access: { ...p.access, unlocked: true, balance: res.balance } }))
    toast.success(res.charged ? t('unlock.done', { n: formatNumber(res.charged, lang) }) : t('unlock.alreadyOpen'))
    if (wantsDownload.current) {
      wantsDownload.current = false
      runDownload()
    }
  }

  if (error) {
    const missing = error.status === 404
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={missing ? t('paper.notFound') : error.message} onRetry={missing ? undefined : reload} />
        <p className="mt-6 text-center"><Link to="/papers" className="font-semibold text-brand-strong hover:underline">{t('paper.back')}</Link></p>
      </div>
    )
  }

  if (!paper) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6" aria-busy="true">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-6 h-10 w-2/3" />
        <Skeleton className="mt-8 h-64 w-full" />
      </div>
    )
  }

  const access = paper.access
  const statusTone = { pending: 'warn', rejected: 'danger' }[paper.status]
  const enough = access && access.balance >= access.cost
  const n = (v) => formatNumber(v, lang)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/papers" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-brand-strong">
        <ArrowLeft className="size-4" aria-hidden="true" /> {t('paper.back')}
      </Link>

      {paper.status !== 'approved' && (
        <div role="status" className={`mt-3 flex items-start gap-3 rounded-xl p-4 text-sm font-medium ${paper.status === 'rejected' ? 'bg-danger-soft text-danger' : 'bg-warn-soft text-warn'}`}>
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{t(`status.${paper.status}.note`)}{paper.status === 'rejected' && paper.rejectionReason ? ` — ${paper.rejectionReason}` : ''}</p>
        </div>
      )}

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-surface-2 px-2.5 py-1 font-mono text-sm font-bold tracking-wider">{paper.courseCode}</span>
            <Badge tone="brand">{examLabel(paper.examType, lang)}</Badge>
            <Badge tone="neutral">{levelLabel(paper.level, lang)}</Badge>
            {statusTone && <Badge tone={statusTone}>{t(`status.${paper.status}`)}</Badge>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{paper.courseName}</h1>
        </div>
        <Button size="lg" onClick={onDownloadClick} loading={busy} className="w-full shrink-0 sm:w-auto">
          {!busy && (access && !access.unlocked ? <Coins className="size-5" aria-hidden="true" /> : <Download className="size-5" aria-hidden="true" />)}
          {access && !access.unlocked ? t('paper.downloadCost', { n: n(access.cost) }) : t('paper.download')}
        </Button>
      </header>

      <dl className="mt-8 grid gap-5 rounded-2xl border border-line bg-surface p-5 shadow-card sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        <Meta icon={GraduationCap} label={t('filters.department')}>{departmentLabel(paper.department, lang)}<span className="block text-sm font-normal text-muted">{facultyLabel(paper.faculty, lang)}</span></Meta>
        <Meta icon={Calendar} label={t('paper.session')}>{termLabel(paper.term, lang)} {formatYear(paper.year, lang)}<span className="block text-sm font-normal text-muted">{semesterLabel(paper.semester, lang)}</span></Meta>
        <Meta icon={FileText} label={t('paper.file')}>PDF · {formatBytes(paper.fileSize)}</Meta>
        <Meta icon={Download} label={t('paper.popularity')}>
          <span className="inline-flex items-center gap-3">
            <span><span key={paper.downloads} className="inline-block animate-pop tabular-nums">{n(paper.downloads)}</span> {t('paper.downloadsWord')}</span>
            <span className="inline-flex items-center gap-1 text-sm font-normal text-muted"><Eye className="size-3.5" aria-hidden="true" />{n(paper.views)}</span>
          </span>
        </Meta>
        <Meta icon={UserRound} label={t('paper.sharedBy')}>{paper.uploaderName || t('nav.student')}<span className="block text-sm font-normal text-muted">{formatDate(paper.createdAt, lang)}</span></Meta>
      </dl>

      {paper.tags?.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={t('paper.topics')}>
          {paper.tags.map((tag) => <li key={tag} className="rounded-lg bg-surface-2 px-2.5 py-1 text-sm text-muted">#{tag}</li>)}
        </ul>
      )}

      <section className="mt-8" aria-label={t('viewer.title')}>
        {authLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : !user ? (
          <div className="animate-scale-in rounded-2xl border border-line bg-surface p-8 text-center shadow-card sm:p-12">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-strong"><Lock className="size-6" aria-hidden="true" /></span>
            <h2 className="font-display text-2xl font-semibold">{t('paper.locked.title')}</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">{t('paper.locked.text')}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button to="/login" state={{ from: `/papers/${paper.id}` }} size="lg">{t('nav.signIn')}</Button>
              <Button to="/register" state={{ from: `/papers/${paper.id}` }} variant="secondary" size="lg">{t('nav.signUp')}</Button>
            </div>
          </div>
        ) : !access ? (
          <Skeleton className="h-48 w-full" />
        ) : !access.unlocked ? (
          <div className="animate-scale-in rounded-2xl border border-line bg-surface p-8 text-center shadow-card sm:p-12">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent"><Coins className="size-6" aria-hidden="true" /></span>
            <h2 className="font-display text-2xl font-semibold">{t('unlock.cardTitle')}</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">{t('unlock.cardText', { n: n(access.cost) })}</p>
            <p className="mt-3 text-sm font-semibold text-accent">{t('points.chip', { n: n(access.balance) })}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {enough ? (
                <Button size="lg" onClick={() => setUnlockOpen(true)}><LockOpen className="size-5" aria-hidden="true" /> {t('unlock.button', { n: n(access.cost) })}</Button>
              ) : (
                <Button to="/upload" size="lg"><Upload className="size-5" aria-hidden="true" /> {t('unlock.needMore')}</Button>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="mb-3 flex items-center gap-2 text-sm text-muted"><BookOpen className="size-4" aria-hidden="true" /> {t('reader.hint')}</p>
            <PdfReader
              ref={readerRef}
              fetchBlob={fetchBlob}
              getSource={getSource}
              size={paper.fileSize}
              initialPage={initialPage}
              storageKey={`paper:${paper.id}:${user.uid}`}
              title={`${paper.courseCode} — ${paper.courseName}`}
              onDownload={onDownloadClick}
              downloading={busy}
              autoStart={justUnlocked || initialPage > 1}
            />
            <AiPanel paperId={paper.id} onJump={(n) => readerRef.current?.goToPage(n)} />
          </>
        )}
      </section>

      {access && !access.unlocked && (
        <UnlockDialog open={unlockOpen} paperId={paper.id} cost={access.cost} balance={access.balance} onClose={() => { setUnlockOpen(false); wantsDownload.current = false }} onUnlocked={onUnlocked} />
      )}
    </div>
  )
}
