import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ClipboardList, Coins, Languages, LayoutDashboard, LogOut, Menu, Moon, Settings, ShieldCheck, Sun, Upload, UserRound, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Logo from '../ui/Logo'
import Avatar from '../ui/Avatar'
import Button from '../ui/Button'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'
import { myPhoto } from '../../lib/avatar'
import { formatNumber } from '../../lib/format'

const linkCls = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-brand-soft text-brand-strong' : 'text-muted hover:bg-surface-2 hover:text-ink'}`

function PointsChip({ points }) {
  const { t, lang } = usePrefs()
  // Re-keying on the value replays the "pop" animation whenever the balance changes.
  return (
    <Link
      to="/profile#points"
      title={t('points.chipHint')}
      className="hidden h-11 items-center gap-1.5 rounded-xl px-2.5 text-sm font-bold text-accent hover:bg-accent-soft sm:inline-flex"
      aria-label={t('points.chip', { n: formatNumber(points, lang) })}
    >
      <Coins className="size-[18px]" aria-hidden="true" />
      <span key={points} className="animate-pop tabular-nums">{formatNumber(points, lang)}</span>
    </Link>
  )
}

export default function Navbar() {
  const { t, lang, toggleLang, theme, toggleTheme } = usePrefs()
  const { user, me, isAdmin, isModerator, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Menus remember the path they were opened on, so navigating closes them without an effect.
  const [menuAt, setMenuAt] = useState(null)
  const [mobileAt, setMobileAt] = useState(null)
  const menuOpen = menuAt === pathname
  const mobileOpen = mobileAt === pathname
  const setMenuOpen = (v) => setMenuAt((cur) => ((typeof v === 'function' ? v(cur === pathname) : v) ? pathname : null))
  const setMobileOpen = (v) => setMobileAt((cur) => ((typeof v === 'function' ? v(cur === pathname) : v) ? pathname : null))
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onDown = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuAt(null)
    const onKey = (e) => e.key === 'Escape' && setMenuAt(null)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const handleLogout = async () => {
    await logout()
    setMenuAt(null)
    toast(t('toast.signedOut'), { icon: '👋' })
    navigate('/')
  }

  const links = [
    { to: '/papers', label: t('nav.papers') },
    { to: '/ask', label: t('nav.ask') },
    { to: '/resources', label: t('nav.resources') },
    { to: '/leaderboard', label: t('nav.leaderboard') },
    { to: '/about', label: t('nav.about') },
  ]
  const iconBtn = 'inline-flex size-11 items-center justify-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink press'
  const displayName = me?.name || user?.displayName || user?.email || ''
  const photo = myPhoto(me, user)
  const item = 'flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-surface-2'

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="safe-x mx-auto flex h-16 max-w-7xl items-center gap-1 sm:gap-2 sm:px-6">
        <Logo />
        <nav aria-label={t('nav.main')} className="ml-6 hidden items-center gap-1 xl:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <button type="button" onClick={toggleLang} className={`${iconBtn} w-auto gap-1.5 px-2.5 text-sm font-semibold sm:px-3`} aria-label={t('nav.switchLang')} lang={lang === 'en' ? 'bn' : 'en'}>
            <Languages className="size-[18px]" aria-hidden="true" />
            <span className="hidden min-[400px]:inline">{lang === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>
          <button type="button" onClick={toggleTheme} className={iconBtn} aria-label={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}>
            {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
          </button>

          {user && me && <PointsChip points={me.points} />}

          <Button to="/upload" size="sm" className="ml-1 hidden md:inline-flex">
            <Upload className="size-4" aria-hidden="true" /> {t('nav.upload')}
          </Button>

          {user ? (
            <div className="relative ml-0.5" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={t('nav.account')}
                className="flex size-11 items-center justify-center rounded-full transition-transform press hover:scale-105"
              >
                <Avatar name={displayName} src={photo} size={38} ring={menuOpen} />
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-line bg-surface shadow-pop">
                  <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
                    <Avatar name={displayName} src={photo} size={44} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{displayName || t('nav.student')}</p>
                      <p className="truncate text-sm text-muted">{user.email}</p>
                    </div>
                  </div>
                  {me && (
                    <Link to="/profile#points" className="flex items-center justify-between gap-3 border-b border-line bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent">
                      <span className="inline-flex items-center gap-2"><Coins className="size-4" aria-hidden="true" />{t('points.balance')}</span>
                      <span className="tabular-nums">{formatNumber(me.points, lang)}</span>
                    </Link>
                  )}
                  <div className="p-1.5 text-sm font-medium">
                    <Link role="menuitem" to="/profile" className={item}><UserRound className="size-4" aria-hidden="true" /> {t('nav.profile')}</Link>
                    <Link role="menuitem" to="/settings" className={item}><Settings className="size-4" aria-hidden="true" /> {t('nav.settings')}</Link>
                    <Link role="menuitem" to="/my-uploads" className={item}><LayoutDashboard className="size-4" aria-hidden="true" /> {t('nav.myUploads')}</Link>
                    {isModerator && !isAdmin && <Link role="menuitem" to="/moderator" className={item}><ClipboardList className="size-4" aria-hidden="true" /> {t('nav.moderator')}</Link>}
                    {isAdmin && <Link role="menuitem" to="/admin" className={item}><ShieldCheck className="size-4" aria-hidden="true" /> {t('nav.admin')}</Link>}
                    <button role="menuitem" type="button" onClick={handleLogout} className={`${item} w-full text-danger hover:!bg-danger-soft`}>
                      <LogOut className="size-4" aria-hidden="true" /> {t('nav.logout')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-1 hidden items-center gap-1 sm:flex">
              <Button to="/login" variant="ghost" size="sm">{t('nav.signIn')}</Button>
              <Button to="/register" variant="secondary" size="sm">{t('nav.signUp')}</Button>
            </div>
          )}

          <button type="button" className={`${iconBtn} xl:hidden`} onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} aria-controls="mobile-nav" aria-label={t('nav.menu')}>
            {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" aria-label={t('nav.main')} className="safe-x safe-b max-h-[calc(100dvh-4rem)] animate-fade-up overflow-y-auto border-t border-line bg-surface pb-4 pt-2 xl:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={(s) => `${linkCls(s)} min-h-11 content-center text-base`}>{l.label}</NavLink>
            ))}
            <NavLink to="/upload" className={(s) => `${linkCls(s)} min-h-11 content-center text-base`}>{t('nav.upload')}</NavLink>
            {user && me && (
              <Link to="/profile#points" className="mt-1 flex min-h-11 items-center justify-between rounded-lg bg-accent-soft px-3 text-base font-semibold text-accent">
                <span className="inline-flex items-center gap-2"><Coins className="size-5" aria-hidden="true" />{t('points.balance')}</span>
                <span className="tabular-nums">{formatNumber(me.points, lang)}</span>
              </Link>
            )}
          </div>
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button to="/login" variant="secondary">{t('nav.signIn')}</Button>
              <Button to="/register">{t('nav.signUp')}</Button>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
