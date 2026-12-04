import { useState } from 'react'
import { BookMarked, FileText, Library, Trash2, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Skeleton from '../../components/ui/Skeleton'
import ResourceForm from './ResourceForm'
import { api } from '../../lib/api'
import { departmentLabel } from '../../lib/constants'
import { formatBytes, formatNumber } from '../../lib/format'
import useAsync from '../../hooks/useAsync'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

export default function AdminResources() {
  const { t, lang } = usePrefs()
  const { getToken } = useAuth()
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const list = useAsync((signal) => api(`/resources?limit=12&page=${page}`, { signal }), [page])
  const items = list.data?.data ?? []
  const meta = list.data?.meta

  const remove = async () => {
    setBusy(true)
    try {
      await api(`/admin/resources/${deleting.id}`, { method: 'DELETE', token: await getToken() })
      toast.success(t('mine.deleted'))
      setDeleting(null)
      list.reload()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-start">
      <div className="lg:sticky lg:top-24"><ResourceForm endpoint="/admin/resources" onDone={() => { setPage(1); list.reload() }} /></div>
      <div>
        <h2 className="mb-4 font-display text-xl font-semibold">{t('admin.res.list', { n: formatNumber(meta?.total ?? 0, lang) })}</h2>
        {list.error ? <ErrorState message={list.error.message} onRetry={list.reload} /> : !list.data ? <Skeleton className="h-48" /> : items.length === 0 ? (
          <EmptyState icon={Library} title={t('res.empty.title')}>{t('admin.res.emptyText')}</EmptyState>
        ) : (
          <ul className="space-y-3">
            {items.map((r) => {
              const Icon = r.type === 'book' ? BookMarked : FileText
              return (
                <li key={r.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-card">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-strong"><Icon className="size-5" aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{r.title}</p>
                    <p className="line-clamp-1 text-sm text-muted">{[r.author, departmentLabel(r.department, lang), formatBytes(r.fileSize)].filter(Boolean).join(' · ')}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted"><UserRound className="size-3" aria-hidden="true" />{t('admin.res.addedBy', { name: r.uploaderName })}</p>
                  </div>
                  <Badge tone={r.type === 'book' ? 'accent' : 'brand'} className="hidden sm:inline-flex">{t(`res.type.${r.type}`)}</Badge>
                  <Button variant="ghost" size="sm" className="text-danger" onClick={() => setDeleting(r)} aria-label={`${t('common.delete')}: ${r.title}`}><Trash2 className="size-4" aria-hidden="true" /></Button>
                </li>
              )
            })}
          </ul>
        )}
        {meta && <Pagination page={meta.page} pages={meta.pages} onChange={setPage} />}
      </div>

      <Modal open={!!deleting} onClose={() => setDeleting(null)} size="sm" title={t('mine.deleteTitle')} footer={<><Button variant="ghost" onClick={() => setDeleting(null)}>{t('common.cancel')}</Button><Button variant="danger" onClick={remove} loading={busy}>{t('common.delete')}</Button></>}>
        <p>{t('mine.deleteText', { name: deleting?.title ?? '' })}</p>
      </Modal>
    </div>
  )
}
