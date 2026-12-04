import { API_BASE } from '../config'

export class ApiError extends Error {
  constructor(message, status = 0, details = null, code = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details // field errors from validation, if any
    this.code = code // machine-readable, e.g. OTP_REQUIRED, INSUFFICIENT_POINTS, NOT_UNLOCKED
  }
}

/** The server says this sign-in still needs its emailed code → tell the auth layer to re-check and redirect. */
function notifyIfOtp(code) {
  if (code === 'OTP_REQUIRED' && typeof window !== 'undefined') window.dispatchEvent(new Event('vb:otp-required'))
}

const DEFAULT_TIMEOUT = 20000

function withTimeout(signal, ms) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(new DOMException('Timeout', 'TimeoutError')), ms)
  if (signal) {
    if (signal.aborted) ctrl.abort(signal.reason)
    else signal.addEventListener('abort', () => ctrl.abort(signal.reason), { once: true })
  }
  return { signal: ctrl.signal, done: () => clearTimeout(timer) }
}

async function parseError(res) {
  let body = null
  try {
    body = await res.json()
  } catch {
    /* non-JSON error */
  }
  const fallback =
    res.status === 429 ? 'Too many requests — please wait a moment and try again.'
    : res.status >= 500 ? 'The server had a problem. Please try again shortly.'
    : 'Something went wrong.'
  notifyIfOtp(body?.code)
  const err = new ApiError(body?.message || fallback, res.status, body?.errors || null, body?.code || null)
  err.retryAfter = body?.retryAfter
  return err
}

/**
 * JSON request helper. `token` is a Firebase ID token (sent as Bearer — we use
 * no cookies, so there is no CSRF surface).
 */
export async function api(path, { method = 'GET', token, body, signal, timeout = DEFAULT_TIMEOUT } = {}) {
  const t = withTimeout(signal, timeout)
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      signal: t.signal,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) throw await parseError(res)
    return res.status === 204 ? null : await res.json()
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err?.name === 'AbortError' || err?.name === 'TimeoutError') {
      if (signal?.aborted) throw err // caller cancelled — let them ignore it
      throw new ApiError('The request timed out. Check your connection and try again.')
    }
    throw new ApiError('Cannot reach the server. Check your connection and try again.')
  } finally {
    t.done()
  }
}

/** Authenticated binary fetch (PDF preview/download). Returns { blob, filename }. */
export async function apiBlob(path, { token, signal, timeout = 60000 } = {}) {
  const t = withTimeout(signal, timeout)
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      signal: t.signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) throw await parseError(res)
    const cd = res.headers.get('Content-Disposition') || ''
    const m = /filename="?([^";]+)"?/i.exec(cd)
    return { blob: await res.blob(), filename: m?.[1] || 'question-paper.pdf' }
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (signal?.aborted) throw err
    throw new ApiError('Could not load the file. Check your connection and try again.')
  } finally {
    t.done()
  }
}

/** Multipart upload with progress (fetch cannot report upload progress). */
export function apiUpload(path, formData, { token, onProgress, signal, method = 'POST' } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(method, `${API_BASE}${path}`)
    xhr.setRequestHeader('Accept', 'application/json')
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.timeout = 5 * 60 * 1000
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      let body = null
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(body)
      const fallback = xhr.status === 429 ? 'Too many uploads — please try again later.' : 'Upload failed. Please try again.'
      notifyIfOtp(body?.code)
      reject(new ApiError(body?.message || fallback, xhr.status, body?.errors || null, body?.code || null))
    }
    xhr.onerror = () => reject(new ApiError('Network error during upload. Please try again.'))
    xhr.ontimeout = () => reject(new ApiError('The upload timed out. Try a smaller file or a better connection.'))
    xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal?.addEventListener('abort', () => xhr.abort(), { once: true })
    xhr.send(formData)
  })
}

export const isAbort = (err) => err?.name === 'AbortError'
