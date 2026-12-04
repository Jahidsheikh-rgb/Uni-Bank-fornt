import { memo, useEffect, useRef, useState } from 'react'
import { fromScreen, hits, newId, refWidth, simplify, toScreen, TOOL_STYLE } from './annotations'

/** One PDF page: a canvas rendered by pdf.js (only while near the viewport) plus an ink layer on top. */
function PdfPage({ pdf, pageNumber, scale, rotation, night, tool, color, items, estimate, onAdd, onRemove, textLabel }) {
  const wrapRef = useRef(null)
  const pageCanvas = useRef(null)
  const inkCanvas = useRef(null)
  const draft = useRef(null)
  const raf = useRef(0)
  const [visible, setVisible] = useState(false)
  const [rendered, setRendered] = useState(null) // { w, h, key }
  const [textEdit, setTextEdit] = useState(null)

  const viewKey = `${scale}|${rotation}`
  const size = rendered?.key === viewKey ? rendered : estimate
  const dpr = Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, 2)

  // Render only pages near the viewport; free the bitmap when they scroll far away (memory on phones).
  useEffect(() => {
    const node = wrapRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver((e) => setVisible(e.some((x) => x.isIntersecting)), { rootMargin: '1400px 0px' })
    io.observe(node)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const canvas = pageCanvas.current
    if (!visible) {
      if (canvas) canvas.width = 0
      return undefined
    }
    let cancelled = false
    let task = null
    ;(async () => {
      const page = await pdf.getPage(pageNumber)
      if (cancelled) return
      // pdf.js `rotation` replaces the page's own /Rotate, so add them.
      const viewport = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 })
      canvas.width = Math.floor(viewport.width * dpr)
      canvas.height = Math.floor(viewport.height * dpr)
      canvas.style.width = `${viewport.width}px`
      canvas.style.height = `${viewport.height}px`
      setRendered({ w: viewport.width, h: viewport.height, key: viewKey })
      task = page.render({ canvasContext: canvas.getContext('2d'), viewport, transform: dpr === 1 ? undefined : [dpr, 0, 0, dpr, 0, 0] })
      await task.promise
    })().catch((err) => {
      if (err?.name !== 'RenderingCancelledException') console.warn('pdf page render failed', err)
    })
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [pdf, pageNumber, scale, rotation, visible, viewKey, dpr])

  // Ink layer: redraw every mark (and the stroke being drawn) from page space.
  const redraw = () => {
    const c = inkCanvas.current
    if (!c || !size) return
    c.width = Math.floor(size.w * dpr)
    c.height = Math.floor(size.h * dpr)
    const ctx = c.getContext('2d')
    ctx.scale(dpr, dpr)
    const ref = refWidth(rotation, size.w, size.h)
    const all = draft.current ? [...items, draft.current] : items
    for (const it of all) {
      ctx.save()
      if (it.t === 'text') {
        const [x, y] = toScreen(it.u, it.v, rotation, size.w, size.h)
        ctx.font = `600 ${it.s * ref}px system-ui, sans-serif`
        ctx.fillStyle = it.c
        ctx.textBaseline = 'top'
        ctx.fillText(it.text, x, y)
      } else {
        ctx.globalAlpha = TOOL_STYLE[it.t]?.alpha ?? 1
        ctx.strokeStyle = it.c
        ctx.fillStyle = it.c
        ctx.lineWidth = it.w * ref
        ctx.lineCap = it.t === 'hl' ? 'butt' : 'round'
        ctx.lineJoin = 'round'
        const pts = it.pts.map(([u, v]) => toScreen(u, v, rotation, size.w, size.h))
        if (pts.length === 1) {
          ctx.beginPath()
          ctx.arc(pts[0][0], pts[0][1], (it.w * ref) / 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.beginPath()
          pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
          ctx.stroke()
        }
      }
      ctx.restore()
    }
  }
  useEffect(redraw)

  const point = (e) => {
    const r = inkCanvas.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * size.w
    const y = ((e.clientY - r.top) / r.height) * size.h
    return { x, y, uv: fromScreen(x, y, rotation, size.w, size.h) }
  }
  const aspect = rotation % 180 === 0 ? size.h / size.w : size.w / size.h

  const erase = (uv) => {
    for (const it of items) if (hits(it, uv[0], uv[1], 0.012, aspect)) onRemove(pageNumber, it.id)
  }

  const down = (e) => {
    if (!size) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const { x, y, uv } = point(e)
    if (tool === 'text') return setTextEdit({ x, y, uv, value: '' })
    if (tool === 'eraser') return erase(uv)
    const st = TOOL_STYLE[tool]
    if (st) {
      draft.current = { id: newId(), t: tool, c: color, w: st.w, pts: [uv] }
      redraw()
    }
  }
  const move = (e) => {
    if (!size) return
    if (tool === 'eraser' && e.buttons) return erase(point(e).uv)
    if (!draft.current) return
    draft.current.pts.push(point(e).uv)
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(redraw)
  }
  const up = () => {
    const d = draft.current
    draft.current = null
    if (d) onAdd(pageNumber, { ...d, pts: simplify(d.pts) })
  }

  const commitText = () => {
    if (textEdit?.value.trim()) onAdd(pageNumber, { id: newId(), t: 'text', c: color, u: textEdit.uv[0], v: textEdit.uv[1], s: 0.022, text: textEdit.value.trim().slice(0, 120) })
    setTextEdit(null)
  }

  const drawing = tool !== 'hand'
  return (
    <div
      ref={wrapRef}
      data-page={pageNumber}
      className="relative mx-auto my-3 shrink-0 overflow-hidden rounded-sm bg-white shadow-card"
      style={{ width: size?.w, height: size?.h }}
    >
      <canvas ref={pageCanvas} className="block" style={{ filter: night ? 'invert(0.92) hue-rotate(180deg)' : undefined }} />
      <canvas
        ref={inkCanvas}
        className="absolute inset-0"
        style={{ width: size?.w, height: size?.h, mixBlendMode: night ? 'normal' : 'multiply', pointerEvents: drawing ? 'auto' : 'none', touchAction: drawing ? 'none' : 'auto', cursor: tool === 'text' ? 'text' : drawing ? 'crosshair' : 'default' }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-hidden="true"
      />
      {textEdit && (
        <input
          autoFocus
          value={textEdit.value}
          maxLength={120}
          aria-label={textLabel}
          onChange={(e) => setTextEdit({ ...textEdit, value: e.target.value })}
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitText()
            if (e.key === 'Escape') setTextEdit(null)
          }}
          className="absolute z-10 min-w-32 rounded border border-brand bg-white/95 px-1.5 py-0.5 text-sm text-black shadow outline-none"
          style={{ left: Math.min(textEdit.x, (size?.w ?? 200) - 140), top: textEdit.y, color }}
        />
      )}
      <span className="pointer-events-none absolute bottom-1 right-2 rounded bg-black/40 px-1.5 text-[10px] font-semibold text-white">{pageNumber}</span>
    </div>
  )
}

export default memo(PdfPage)
