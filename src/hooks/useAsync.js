import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbort } from '../lib/api'

/**
 * Runs `fn(signal)` whenever `deps` change (deps must be primitives), cancelling the
 * previous request. Previous data stays available while a new request is in flight so
 * lists don't flash empty. Returns { data, error, loading, reload, setData }.
 */
export default function useAsync(fn, deps) {
  const [tick, setTick] = useState(0)
  const key = `${JSON.stringify(deps)}#${tick}`
  const [state, setState] = useState({ data: null, error: null, key: null })
  const fnRef = useRef(fn)
  useEffect(() => {
    fnRef.current = fn
  })

  useEffect(() => {
    const ctrl = new AbortController()
    fnRef
      .current(ctrl.signal)
      .then((data) => !ctrl.signal.aborted && setState({ data, error: null, key }))
      .catch((error) => {
        if (ctrl.signal.aborted || isAbort(error)) return
        setState((s) => ({ ...s, error, key }))
      })
    return () => ctrl.abort()
  }, [key])

  const reload = useCallback(() => setTick((n) => n + 1), [])
  // Lets callers patch the loaded data locally (e.g. bump a download counter) without refetching.
  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), [])
  const settled = state.key === key
  return { data: state.data, error: settled ? state.error : null, loading: !settled, reload, setData }
}
