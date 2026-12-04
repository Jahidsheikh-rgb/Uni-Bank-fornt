import { useState } from 'react'
import toast from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'
import { authErrorKey } from '../../context/authErrors'
import { SOCIAL_PROVIDERS } from '../../config'

const GoogleG = () => (
  <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)
const FacebookF = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="#1877F2">
    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
  </svg>
)
const AppleLogo = () => (
  <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
)

const btn =
  'flex min-h-12 items-center justify-center gap-2.5 rounded-xl border border-line bg-surface font-semibold shadow-sm transition-all hover:bg-surface-2 hover:shadow-card press disabled:opacity-60'

/** Google (full width) + Facebook and Apple (side by side). */
export default function SocialButtons({ onSuccess, remember = false, googleLabel }) {
  const { signInSocial } = useAuth()
  const { t } = usePrefs()
  const [busy, setBusy] = useState(null)

  const go = async (kind) => {
    setBusy(kind)
    try {
      await signInSocial(kind, remember)
      toast.success(t('toast.signedIn'))
      onSuccess?.()
    } catch (err) {
      const key = authErrorKey(err)
      if (key) toast.error(t(key))
    } finally {
      setBusy(null)
    }
  }

  const has = (k) => SOCIAL_PROVIDERS.includes(k)
  const small = ['facebook', 'apple'].filter(has)
  if (!SOCIAL_PROVIDERS.length) return null

  return (
    <div className="space-y-3">
      {has('google') && (
        <button type="button" onClick={() => go('google')} disabled={!!busy} className={`${btn} w-full`}>
          <GoogleG /> {googleLabel || t('auth.google')}
        </button>
      )}
      {small.length > 0 && (
        <div className={`grid gap-3 ${small.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {has('facebook') && (
            <button type="button" onClick={() => go('facebook')} disabled={!!busy} className={btn} aria-label={t('auth.facebook')}>
              <FacebookF /> <span className="text-sm">Facebook</span>
            </button>
          )}
          {has('apple') && (
            <button type="button" onClick={() => go('apple')} disabled={!!busy} className={btn} aria-label={t('auth.apple')}>
              <AppleLogo /> <span className="text-sm">Apple</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
