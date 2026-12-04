import { useSearchParams } from 'react-router-dom'
import { BarChart3, Gift, Inbox, Library, ShieldCheck, UsersRound } from 'lucide-react'
import AdminOverview from './AdminOverview'
import AdminQueue from './AdminQueue'
import AdminResources from './AdminResources'
import AdminStaff from './AdminStaff'
import AdminTeam from './AdminTeam'
import AdminUsers from './AdminUsers'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import usePrefs from '../../hooks/usePrefs'

const TABS = [
  { id: 'overview', icon: BarChart3, key: 'admin.tab.overview', C: AdminOverview },
  { id: 'review', icon: Inbox, key: 'admin.tab.review', C: AdminQueue },
  { id: 'users', icon: Gift, key: 'admin.tab.users', C: AdminUsers },
  { id: 'staff', icon: ShieldCheck, key: 'admin.tab.staff', C: AdminStaff },
  { id: 'resources', icon: Library, key: 'admin.tab.resources', C: AdminResources },
  { id: 'team', icon: UsersRound, key: 'admin.tab.team', C: AdminTeam },
]

export default function AdminPage() {
  const { t } = usePrefs()
  const [sp, setSp] = useSearchParams()
  useDocumentTitle(t('nav.admin'))
  const active = TABS.find((x) => x.id === sp.get('tab')) ?? TABS[0]
  const Panel = active.C

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{t('nav.admin')}</h1>
      <p className="mt-1.5 text-muted">{t('admin.subtitle')}</p>

      {/* Scrolls sideways on small phones instead of wrapping */}
      <div role="tablist" aria-label={t('nav.admin')} className="no-scrollbar -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        {TABS.map((x) => (
          <button
            key={x.id}
            role="tab"
            type="button"
            id={`tab-${x.id}`}
            aria-selected={active.id === x.id}
            aria-controls="admin-panel"
            onClick={() => setSp(x.id === 'overview' ? {} : { tab: x.id }, { replace: true })}
            className={`-mb-px inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors ${active.id === x.id ? 'border-brand text-brand-strong' : 'border-transparent text-muted hover:text-ink'}`}
          >
            <x.icon className="size-4" aria-hidden="true" /> {t(x.key)}
          </button>
        ))}
      </div>

      <div id="admin-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`} key={active.id} className="mt-8 animate-route">
        <Panel />
      </div>
    </div>
  )
}
