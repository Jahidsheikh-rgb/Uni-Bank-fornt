import { useEffect, useRef, useState } from 'react'

/** True (once) after the element has scrolled into view. Falls back to "visible" without IntersectionObserver. */
export default function useInView({ rootMargin = '0px 0px -8% 0px', threshold = 0.05 } = {}) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const node = ref.current
    if (seen || !node) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin, threshold },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [seen, rootMargin, threshold])
  return [ref, seen]
}
