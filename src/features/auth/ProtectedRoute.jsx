import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

/**
 * UI guard only. It improves UX by redirecting early, but real authorisation
 * is enforced by the API on every request (never trust the client for this).
 */
export default function ProtectedRoute({ children, admin = false, staff = false }) {
  const { user, isAdmin, isStaff, loading, meReady } = useAuth()
  const location = useLocation()

  if (loading || (user && !meReady)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="size-8 animate-spin text-brand" aria-hidden="true" />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (admin && !isAdmin) return <Navigate to="/" replace />
  if (staff && !isStaff) return <Navigate to="/" replace />
  return children
}
