import { Suspense, useEffect, useRef } from 'react'
import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import VerifyBanner from '../components/layout/VerifyBanner'
import Blocked from '../pages/Blocked'
import Skeleton from '../components/ui/Skeleton'
import useAuth from '../hooks/useAuth'
import usePrefs from '../hooks/usePrefs'

// Pages a signed-in user may open while their emailed code is still pending.
const OTP_EXEMPT = new Set(['/verify-otp', '/terms', '/privacy'])
const PWD_EXEMPT = new Set(['/change-password', '/terms', '/privacy'])

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-busy="true">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="mt-6 h-40 w-full" />
    </div>
  )
}

export default function Layout() {
  const { t } = usePrefs()
  const { pathname, search } = useLocation()
  const { needsOtp, needsPwdChange, blocked } = useAuth()
  const mainRef = useRef(null)
  const first = useRef(true)

  // Move focus to <main> after client-side navigation so keyboard and
  // screen-reader users land at the new content, not the old link.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  if (blocked) return <Blocked message={blocked} />
  if (needsPwdChange && !PWD_EXEMPT.has(pathname)) return <Navigate to="/change-password" replace />
  if (needsOtp && !OTP_EXEMPT.has(pathname)) {
    return <Navigate to="/verify-otp" replace state={{ from: pathname + search }} />
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-[70] rounded-lg bg-brand px-4 py-2 font-semibold text-on-brand focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        {t('nav.skip')}
      </a>
      <Navbar />
      <VerifyBanner />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageFallback />}>
          {/* Keyed by path: each page eases in when you navigate */}
          <div key={pathname} className="animate-route">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      <ScrollRestoration />
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 4000,
          style: { background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', boxShadow: 'var(--shadow-pop)' },
        }}
      />
    </div>
  )
}
