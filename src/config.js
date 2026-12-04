// Central runtime configuration. Nothing secret lives here — all values are
// public by design (Firebase web config identifies the project, it does not
// authorise anything; the API verifies every token server-side).

// Accepts "", "http://localhost:5000" or a scheme-less "localhost:5000" (a common .env slip).
function apiOrigin(raw = '') {
  const v = raw.trim().replace(/\/+$/, '')
  if (!v || /^https?:\/\//i.test(v)) return v
  const local = /^(localhost|127\.0\.0\.1)(:|$)/i.test(v)
  return `${local ? 'http' : 'https'}://${v.replace(/^\/\//, '')}`
}

export const API_BASE = apiOrigin(import.meta.env.VITE_API_URL) + '/api/v1'

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  appId: import.meta.env.VITE_APP_ID,
}

export const missingFirebaseKeys = Object.entries(firebaseConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k)

export const LIMITS = {
  maxFileMB: Number(import.meta.env.VITE_MAX_FILE_MB) || 100, // keep in step with MAX_FILE_MB on the server
  streamAboveMB: 20, // bigger PDFs are read page-by-page instead of downloaded whole
  maxAvatarKB: 300,
  maxTags: 8,
  tagMaxLength: 30,
}

// Which sign-in buttons to show. Hide a provider until you've set it up in the Firebase console.
export const SOCIAL_PROVIDERS = (import.meta.env.VITE_SOCIAL_PROVIDERS || 'google,facebook,apple')
  .split(',')
  .map((x) => x.trim().toLowerCase())
  .filter((x) => ['google', 'facebook', 'apple'].includes(x))
