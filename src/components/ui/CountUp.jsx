import { useEffect, useRef, useState } from 'react'
import useInView from '../../hooks/useInView'
import usePrefs from '../../hooks/usePrefs'
import { formatNumber } from '../../lib/format'

const easeOut = (t) => 1 - (1 - t) ** 3

/** Animates a number from its previous value to `value` (once visible). Jumps instantly when motion is off. */
export default function CountUp({ value = 0, duration = 1100, className = '' }) {
  const { lang, motion } = usePrefs()
  const [ref, seen] = useInView()
  const [shown, setShown] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    if (!seen) return undefined
    const reduce = motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = from.current
    const end = Number(value) || 0
    if (reduce || start === end) {
      from.current = end
      const id = requestAnimationFrame(() => setShown(end))
      return () => cancelAnimationFrame(id)
    }
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1)
      setShown(Math.round(start + (end - start) * easeOut(p)))
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = end
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value, duration, motion])

  return (
    <span ref={ref} className={className}>
      {formatNumber(shown, lang)}
    </span>
  )
}
