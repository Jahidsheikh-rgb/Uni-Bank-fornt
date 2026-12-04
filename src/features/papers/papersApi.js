import { api, apiBlob } from '../../lib/api'

/** Build a clean query string, dropping empty values. */
export function toQuery(params) {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== '') sp.set(k, String(v).trim())
  }
  const s = sp.toString()
  return s ? `?${s}` : ''
}

export const listPapers = (params, { signal, token } = {}) => api(`/questions${toQuery(params)}`, { signal, token })
export const getPaper = (id, { signal, token } = {}) => api(`/questions/${encodeURIComponent(id)}`, { signal, token })
export const getStats = (signal) => api('/stats', { signal })
export const unlockPaper = (id, { token }) => api(`/questions/${encodeURIComponent(id)}/unlock`, { method: 'POST', token })

/** Papers and resources share the same file protocol; `base` is '/questions' or '/resources'. */
export const fetchFile = (base, id, { token, download = false, signal } = {}) =>
  apiBlob(`${base}/${encodeURIComponent(id)}/file${download ? '?download=1' : ''}`, { token, signal })

/** Trigger a browser download for a Blob. */
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
