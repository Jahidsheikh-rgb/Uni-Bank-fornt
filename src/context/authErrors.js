// Firebase error codes → i18n keys. Login failures are deliberately merged into one
// message so the form cannot be used to discover which emails have accounts.
const ERROR_KEYS = {
  'auth/invalid-credential': 'err.badLogin',
  'auth/wrong-password': 'err.badLogin',
  'auth/user-not-found': 'err.badLogin',
  'auth/invalid-email': 'err.badEmail',
  'auth/user-disabled': 'err.disabled',
  'auth/email-already-in-use': 'err.emailUsed',
  'auth/weak-password': 'err.weakPassword',
  'auth/too-many-requests': 'err.tooMany',
  'auth/network-request-failed': 'err.network',
  'auth/popup-blocked': 'err.popupBlocked',
  'auth/operation-not-supported-in-this-environment': 'err.popupBlocked',
  'auth/unauthorized-domain': 'err.domain',
  'auth/account-exists-with-different-credential': 'err.otherProvider',
  'auth/operation-not-allowed': 'err.providerOff',
  'auth/requires-recent-login': 'err.recentLogin',
}
const SILENT = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request'])

/** Returns an i18n key, or null when the error should not be shown (user closed the popup). */
export const authErrorKey = (err) => (SILENT.has(err?.code) ? null : ERROR_KEYS[err?.code] || 'err.generic')
