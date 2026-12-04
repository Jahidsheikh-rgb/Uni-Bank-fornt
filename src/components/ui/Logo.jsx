import { Link } from 'react-router-dom'
import usePrefs from '../../hooks/usePrefs'

/** Square "UB" mark — used where space is tight (phones, footer, auth screens). */
export function LogoMark({ className = 'size-9' }) {
  return <img src="/logo-ub.svg" alt="" width="64" height="64" className={`${className} rounded-[25%]`} decoding="async" />
}

/**
 * Navbar logo: the full UNIBANK lockup from sm upwards, the compact UB mark on phones.
 * Two lockup files exist so the wordmark has the right contrast in light and dark themes.
 */
export default function Logo() {
  const { theme } = usePrefs()
  return (
    <Link to="/" className="flex shrink-0 items-center rounded-lg" aria-label="UniBank — home">
      <img src="/logo-ub.svg" alt="" width="40" height="40" className="size-10 rounded-[25%] sm:hidden" decoding="async" fetchPriority="high" />
      <img
        src={theme === 'dark' ? '/logo-unibank-dark.svg' : '/logo-unibank.svg'}
        alt=""
        width="204"
        height="48"
        className="hidden h-10 w-auto sm:block"
        decoding="async"
        fetchPriority="high"
      />
    </Link>
  )
}
