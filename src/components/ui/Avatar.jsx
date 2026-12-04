import { useState } from 'react'
import { initials } from '../../lib/format'

const HUES = [172, 199, 262, 330, 24, 142, 48]
const hueOf = (s = '') => HUES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length]

/** Photo when we have one (falls back to initials if it fails to load); initials otherwise. */
export default function Avatar({ name = '', src = null, size = 36, className = '', ring = false }) {
  const [failed, setFailed] = useState(null)
  const h = hueOf(name)
  const show = src && failed !== src
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold ${ring ? 'ring-2 ring-brand/60 ring-offset-2 ring-offset-surface' : ''} ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `hsl(${h} 55% 88%)`,
        color: `hsl(${h} 60% 24%)`,
      }}
    >
      {show ? (
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  )
}
