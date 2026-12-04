import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BookMarked, Download, FileText, Lock, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import PdfReader from '../reader/PdfReader'
import useFileSource from '../papers/useFileSource'
import { fetchFile, saveBlob } from '../papers/papersApi'
import { api } from '../../lib/api'
import { departmentLabel } from '../../lib/constants'
import { formatBytes, formatDate, formatNumber } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

export default function ResourceDetailPage() {
  const { id } = useParams()
  const { t, lang } = usePrefs()
  const navigate = useNavigate()
  const { user, loading: authLoading, getToken } = useAuth()
  const [busy, setBusy] = useState(false)

  const { data: res, error, reload, setData } = useAsync(async (signal) => (await api(`/resources/${encodeURIComponent(id)}`, { signal })).data, [id])
  useDocumentTitle(res?.title)

  const { fetchBlob, getSource } = useFileSource('/resources', id)

  const download = async () => {
    if (!user) return navigate('/login', { state: { from: `/resources/${id}` } })
    setBusy(true)
    const tid = toast.loading(t('toast.downloading'))
    try {
      const { blob, filename } = await fetchFile('/resources', id, { token: await getToken(), download: true })
      saveBlob(blob, filename)
      setData((r) => (r ? { ...r, downloads: r.downloads + 1 } : r))
      toast.success(t('paper.downloaded'), { id: tid })
    } catch (err) {
      toast.error(err.message, { id: tid })
    } finally {
      setBusy(false)
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error.status === 404 ? t('res.notFound') : error.message} onRetry={error.status === 404 ? undefined : reload} />
        <p className="mt-6 text-center"><Link to="/resources" className="font-semibold text-brand-strong hover:underline">{t('res.back')}</Link></p>
      </div>
    )
  }
  if (!res) return <div className="mx-auto max-w-5xl px-4 py-10" aria-busy="true"><Skeleton className="h-8 w-1/2" /><Skeleton className="mt-8 h-64 w-full" /></div>

  const Icon = res.type === 'book' ? BookMarked : FileText
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to="/resources" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-strong"><ArrowLeft className="size-4" aria-hidden="true" /> {t('res.back')}</Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand-strong"><Icon className="size-5" aria-hidden="true" /></span>
            <Badge tone={res.type === 'book' ? 'accent' : 'brand'}>{t(`res.type.${res.type}`)}</Badge>
            {res.courseCode && <span className="rounded-lg bg-surface-2 px-2.5 py-1 font-mono text-sm font-bold">{res.courseCode}</span>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{res.title}</h1>
          {res.author && <p className="mt-1 text-lg text-muted">{res.author}</p>}
          {res.description && <p className="mt-3 max-w-2xl">{res.description}</p>}
        </div>
        <Button size="lg" onClick={download} loading={busy} className="w-full shrink-0 sm:w-auto">{!busy && <Download className="size-5" aria-hidden="true" />} {t('paper.download')}</Button>
      </header>

      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
        <span>{departmentLabel(res.department, lang)}</span>
        <span>PDF · {formatBytes(res.fileSize)}</span>
        <span className="inline-flex items-center gap-1"><Download className="size-3.5" aria-hidden="true" /><span key={res.downloads} className="animate-pop tabular-nums">{formatNumber(res.downloads, lang)}</span></span>
        <span className="inline-flex items-center gap-1"><UserRound className="size-3.5" aria-hidden="true" />{res.uploaderName} · {formatDate(res.createdAt, lang)}</span>
      </p>

      <section className="mt-8" aria-label={t('viewer.title')}>
        {authLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : user ? (
          <PdfReader fetchBlob={fetchBlob} getSource={getSource} size={res.fileSize} storageKey={`res:${res.id}:${user.uid}`} title={res.title} onDownload={download} downloading={busy} />
        ) : (
          <div className="animate-scale-in rounded-2xl border border-line bg-surface p-8 text-center shadow-card sm:p-12">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-strong"><Lock className="size-6" aria-hidden="true" /></span>
            <h2 className="font-display text-2xl font-semibold">{t('res.locked.title')}</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">{t('res.locked.text')}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button to="/login" state={{ from: `/resources/${res.id}` }} size="lg">{t('nav.signIn')}</Button>
              <Button to="/register" state={{ from: `/resources/${res.id}` }} variant="secondary" size="lg">{t('nav.signUp')}</Button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
