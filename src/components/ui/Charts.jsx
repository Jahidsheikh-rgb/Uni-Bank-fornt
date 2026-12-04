import { useId, useMemo, useState } from 'react'
import usePrefs from '../../hooks/usePrefs'
import { formatNumber } from '../../lib/format'

const niceMax = (v) => {
  if (v <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(v))
  const n = v / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow
}

/**
 * Day-by-day line/area chart in plain SVG (no chart library): animated stroke, hover/touch tooltip,
 * keyboard-reachable table fallback for screen readers.
 * series: [{ date:'YYYY-MM-DD', a:number, b?:number }]
 */
export function AreaChart({ series, labelA, labelB, height = 260 }) {
  const { lang } = usePrefs()
  const uid = useId().replace(/:/g, '')
  const [hover, setHover] = useState(null)
  const W = 720
  const H = height
  const pad = { l: 40, r: 12, t: 14, b: 26 }
  const n = series.length

  const { ptsA, ptsB, ticksX, ticksY } = useMemo(() => {
    const maxV = niceMax(Math.max(1, ...series.map((d) => Math.max(d.a, d.b ?? 0))))
    const x = (i) => pad.l + (n <= 1 ? 0 : (i * (W - pad.l - pad.r)) / (n - 1))
    const y = (v) => H - pad.b - (v / maxV) * (H - pad.t - pad.b)
    const toPts = (key) => series.map((d, i) => [x(i), y(d[key] ?? 0)])
    const step = Math.max(1, Math.ceil(n / 6))
    return {
      ptsA: toPts('a'),
      ptsB: series.some((d) => d.b !== undefined) ? toPts('b') : null,
      ticksX: series.map((d, i) => ({ i, d })).filter(({ i }) => i % step === 0 || i === n - 1),
      ticksY: [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: Math.round(maxV * f), y: y(maxV * f) })),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, H])

  const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const area = (pts) => `${line(pts)} L${pts.at(-1)[0].toFixed(1)},${H - pad.b} L${pts[0][0].toFixed(1)},${H - pad.b} Z`
  const fmtDate = (d, opts) => new Date(`${d}T00:00:00`).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', opts)

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (n - 1))
    setHover(Math.min(n - 1, Math.max(0, i)))
  }
  const h = hover !== null ? series[hover] : null
  const total = (k) => series.reduce((a, d) => a + (d[k] ?? 0), 0)

  return (
    <figure className="w-full">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-pan-y select-none" role="img" aria-label={`${labelA}: ${total('a')}`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <defs>
            <linearGradient id={`ga${uid}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticksY.map((t) => (
            <g key={t.v}>
              <line x1={pad.l} x2={W - pad.r} y1={t.y} y2={t.y} stroke="var(--line)" strokeDasharray="3 4" />
              <text x={pad.l - 8} y={t.y + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{formatNumber(t.v, lang)}</text>
            </g>
          ))}
          {ticksX.map(({ i, d }) => (
            <text key={d.date} x={pad.l + (n <= 1 ? 0 : (i * (W - pad.l - pad.r)) / (n - 1))} y={H - 6} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} fontSize="11" fill="var(--muted)">
              {fmtDate(d.date, n > 120 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' })}
            </text>
          ))}
          <path d={area(ptsA)} fill={`url(#ga${uid})`} className="animate-fade-up" />
          <path d={line(ptsA)} fill="none" stroke="var(--brand)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" style={{ animation: 'draw 1.1s cubic-bezier(0.2,0.7,0.2,1) forwards' }} />
          {ptsB && <path d={line(ptsB)} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" style={{ animation: 'draw 1.3s 0.15s cubic-bezier(0.2,0.7,0.2,1) forwards' }} />}
          {hover !== null && (
            <g>
              <line x1={ptsA[hover][0]} x2={ptsA[hover][0]} y1={pad.t} y2={H - pad.b} stroke="var(--muted)" strokeDasharray="3 3" />
              <circle cx={ptsA[hover][0]} cy={ptsA[hover][1]} r="5" fill="var(--brand)" stroke="var(--surface)" strokeWidth="2" />
              {ptsB && <circle cx={ptsB[hover][0]} cy={ptsB[hover][1]} r="4" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />}
            </g>
          )}
        </svg>
        {h && (
          <div
            className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-pop"
            style={{ left: `${Math.min(Math.max((ptsA[hover][0] / W) * 100, 14), 86)}%`, transform: 'translateX(-50%)' }}
          >
            <p className="font-semibold">{fmtDate(h.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
            <p className="mt-1 flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />{labelA}: <b>{formatNumber(h.a, lang)}</b></p>
            {h.b !== undefined && <p className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent" />{labelB}: <b>{formatNumber(h.b, lang)}</b></p>}
          </div>
        )}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand" />{labelA} · {formatNumber(total('a'), lang)}</span>
        {ptsB && <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-accent" />{labelB} · {formatNumber(total('b'), lang)}</span>}
      </figcaption>
      <table className="sr-only">
        <caption>{labelA}</caption>
        <tbody>{series.map((d) => <tr key={d.date}><th scope="row">{d.date}</th><td>{d.a}</td>{d.b !== undefined && <td>{d.b}</td>}</tr>)}</tbody>
      </table>
    </figure>
  )
}

/** Horizontal bars with animated growth. rows: [{ key, label, sub?, value, value2? }] */
export function BarList({ rows, labelValue, labelValue2 }) {
  const { lang } = usePrefs()
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium" title={r.label}>{r.label}</span>
            <span className="shrink-0 tabular-nums text-muted">
              <b className="text-ink">{formatNumber(r.value, lang)}</b> {labelValue}
              {r.value2 !== undefined && <> · {formatNumber(r.value2, lang)} {labelValue2}</>}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full origin-left rounded-full bg-gradient-to-r from-brand to-brand-strong"
              style={{ width: `${(r.value / max) * 100}%`, animation: `grow-x 0.8s ${Math.min(i * 40, 600)}ms cubic-bezier(0.2,0.7,0.2,1) both` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
