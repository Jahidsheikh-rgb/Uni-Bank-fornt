import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../lib/firebase'
import { api } from '../lib/api'
import { AuthContext } from './AuthContext'

function makeProvider(kind) {
  if (kind === 'facebook') {
    const p = new FacebookAuthProvider()
    p.addScope('email')
    p.addScope('public_profile')
    return p
  }
  if (kind === 'apple') {
    const p = new OAuthProvider('apple.com')
    p.addScope('email')
    p.addScope('name')
    return p
  }
  const p = new GoogleAuthProvider()
  p.setCustomParameters({ prompt: 'select_account' })
  return p
}

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, isAdmin: false, loading: !!auth })
  const [me, setMe] = useState(null) // our server-side record: points, avatar, department, otp status…
  const [meReady, setMeReady] = useState(!auth)
  const [blocked, setBlocked] = useState('') // message shown when an admin has blocked this account

  const refreshMe = useCallback(async () => {
    const u = auth?.currentUser
    if (!u) {
      setMe(null)
      return null
    }
    try {
      const res = await api('/me', { token: await u.getIdToken() })
      setBlocked('')
      setMe(res.data)
      return res.data
    } catch (err) {
      if (err.code === 'ACCOUNT_BLOCKED') setBlocked(err.message)
      return null // otherwise the server is unreachable: the site still works for browsing
    }
  }, [])

  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setBlocked('')
        setMe(null)
        setState({ user: null, isAdmin: false, loading: false })
        setMeReady(true)
        return
      }
      let isAdmin = false
      try {
        // Roles are signed custom claims set by an operator (see server/scripts/make-admin.js).
        // This only decides which UI to show — the API re-checks on every request.
        isAdmin = (await user.getIdTokenResult()).claims.admin === true
      } catch {
        /* treat as non-admin */
      }
      setMeReady(false)
      setState({ user, isAdmin, loading: false })
      await refreshMe()
      setMeReady(true)
    })
  }, [refreshMe])

  // The API answered "OTP_REQUIRED" somewhere (e.g. a restored session) → re-read /me so the app can redirect.
  useEffect(() => {
    window.addEventListener('vb:otp-required', refreshMe)
    return () => window.removeEventListener('vb:otp-required', refreshMe)
  }, [refreshMe])

  const getToken = useCallback(async (forceRefresh = false) => {
    const u = auth?.currentUser
    return u ? u.getIdToken(forceRefresh) : null
  }, [])

  const setPersist = (remember) => setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)

  const signInEmail = useCallback(async (email, password, remember = false) => {
    await setPersist(remember)
    return signInWithEmailAndPassword(auth, email.trim(), password)
  }, [])

  /** kind: 'google' | 'facebook' | 'apple' */
  const signInSocial = useCallback(async (kind, remember = false) => {
    await setPersist(remember)
    return signInWithPopup(auth, makeProvider(kind))
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    await setPersist(false)
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(cred.user, { displayName: name.trim() })
    return cred
  }, [])

  const updateName = useCallback(async (name) => {
    if (auth?.currentUser) await updateProfile(auth.currentUser, { displayName: name.trim() })
  }, [])

  const resendVerification = useCallback(() => sendEmailVerification(auth.currentUser), [])
  const resetPassword = useCallback((email) => sendPasswordResetEmail(auth, email.trim()), [])

  const refreshUser = useCallback(async () => {
    const u = auth?.currentUser
    if (!u) return null
    await u.reload()
    await u.getIdToken(true) // pick up email_verified / role changes
    const isAdmin = (await u.getIdTokenResult()).claims.admin === true
    setState((s) => ({ ...s, user: auth.currentUser, isAdmin }))
    await refreshMe()
    return auth.currentUser
  }, [refreshMe])

  /** Used by the forced "choose your own password" step for accounts an admin created. */
  const changePassword = useCallback(async (password) => {
    await updatePassword(auth.currentUser, password)
    const res = await api('/me/password-changed', { method: 'POST', token: await auth.currentUser.getIdToken() })
    setMe(res.data)
    return res.data
  }, [])

  const logout = useCallback(() => signOut(auth), [])

  const needsOtp = !!state.user && !!me?.otp?.required && !me?.otp?.verified
  const needsPwdChange = !!state.user && !needsOtp && !!me?.mustChangePassword
  const isModerator = me?.role === 'moderator'
  const isStaff = state.isAdmin || isModerator

  const value = useMemo(
    () => ({
      ...state, me, meReady, needsOtp, needsPwdChange, isModerator, isStaff, blocked, setMe, refreshMe, getToken, changePassword,
      signInEmail, signInSocial, register, updateName, resendVerification, resetPassword, refreshUser, logout,
    }),
    [state, me, meReady, needsOtp, needsPwdChange, isModerator, isStaff, blocked, refreshMe, getToken, changePassword, signInEmail, signInSocial, register, updateName, resendVerification, resetPassword, refreshUser, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
