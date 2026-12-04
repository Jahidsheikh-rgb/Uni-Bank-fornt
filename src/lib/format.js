export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const v = bytes / 1024 ** i
  return `${v >= 10 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`
}

export const formatNumber = (n, lang = 'en') =>
  Number(n || 0).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')

export function formatDate(iso, lang = 'en') {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const initials = (name = '') =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || 'U'

/** Only allow http(s) links — blocks javascript:/data: URLs coming from data files. */
export function safeHttpUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

/** Years should not get thousands separators ("2026", not "2,026"). */
export const formatYear = (y, lang = 'en') =>
  Number(y).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { useGrouping: false })

/** Time left until `iso` as { days, hours, over } (for the "auto-deletes in …" countdowns). */
export function timeLeft(iso, now = Date.now()) {
  const ms = new Date(iso).getTime() - now
  if (!Number.isFinite(ms)) return { days: 0, hours: 0, over: true }
  if (ms <= 0) return { days: 0, hours: 0, over: true }
  return { days: Math.floor(ms / 86_400_000), hours: Math.floor((ms % 86_400_000) / 3_600_000), over: false }
}
