import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import {
  ChevronDown, ChevronUp, Download, Eraser, ExternalLink, Eye, FileWarning, Hand, Highlighter, Loader2, Maximize, Minimize,
  Moon, MoveHorizontal, PenLine, RotateCw, Sun, Trash2, Type, Undo2, ZoomIn, ZoomOut,
} from 'lucide-react'
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import Button from '../../components/ui/Button'
import ErrorState from '../../components/ui/ErrorState'
import usePrefs from '../../hooks/usePrefs'
import { formatNumber } from '../../lib/format'
import { LIMITS } from '../../config'
import PdfPage from './PdfPage'
import { loadAnnotations, saveAnnotations } from './annotations'

const COLORS = ['#e11d48', '#2563eb', '#16a34a', '#111827', '#f59e0b', '#fde047']
const MIN = 0.4
const MAX = 4

let pdfjsPromise
const loadPdfjs = () =>
  (pdfjsPromise ??= import('pdfjs-dist/legacy/build/pdf.mjs').then((lib) => {
    lib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
    return lib
  }))

const tbtn = (on) =>
  `inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors press disabled:opacity-40 ${on ? 'bg-brand text-on-brand shadow-sm' : 'text-ink hover:bg-surface-2'}`

/**
 * In-page reader built on pdf.js (works on phones too, where browsers can't embed PDFs).
 * Tools: zoom, fit-to-width, rotate, night mode, page jump, expand, plus pen / highlighter /
 * text note / eraser / undo. Marks live on this device only; the PDF itself is never altered.
 *
 * Props: fetchBlob(signal) → Promise<{blob}>, storageKey, title, onDownload, downloading, autoStart,
 *        size (bytes) + getSource() → { url, headers } to read big files page-by-page (HTTP Range) instead of downloading them whole,
 *        initialPage (jump here once loaded). Imperative: ref.current.goToPage(n)
 */
const PdfReader = forwardRef(function PdfReader({ fetchBlob, getSource, size = 0, storageKey, title, onDownload, downloading = false, autoStart = false, initialPage = 1 }, ref) {
  const { t, lang } = usePrefs()
  const [status, setStatus] = useState('idle') // idle | loading | ready | error | fallback
  const [error, setError] = useState(null)
  const [pdf, setPdf] = useState(null)
  const [base, setBase] = useState(null) // page-1 size at scale 1, rotation 0
  const [fallbackUrl, setFallbackUrl] = useState(null)

  const [fit, setFit] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [night, setNight] = useState(false)
  const [tool, setTool] = useState('hand')
  const [color, setColor] = useState(COLORS[0])
  const [expanded, setExpanded] = useState(false)
  const [pageNow, setPageNow] = useState(1)
  const [armClear, setArmClear] = useState(false)
  const [width, setWidth] = useState(0)

  const [ann, setAnn] = useState(() => loadAnnotations(storageKey))
  const [history, setHistory] = useState([]) // { op:'add'|'remove', page, item }
  const [saveWarn, setSaveWarn] = useState(false)

  const scroller = useRef(null)
  const urlRef = useRef(null)
  const ctrlRef = useRef(null)
  const docRef = useRef(null)
  const statusRef = useRef('idle')
  const pendingPage = useRef(initialPage) // a page to jump to as soon as the document is ready

  // ── loading ────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    ctrlRef.current?.abort()
    const ctrl = new AbortController()
    ctrlRef.current = ctrl
    setStatus('loading')
    setError(null)
    try {
      // Big files (default > 20 MB) are fetched in small ranges as you scroll, so a 100 MB paper opens in a second
      // and never has to fit in a phone's memory. Small files are downloaded once and kept as a blob.
      const stream = !!getSource && size > LIMITS.streamAboveMB * 1024 * 1024
      let blob = null
      if (!stream) ({ blob } = await fetchBlob(ctrl.signal))
      if (ctrl.signal.aborted) return
      try {
        const lib = await loadPdfjs()
        const params = { isEvalSupported: false } // no eval, no scripting
        if (stream) {
          const src = await getSource()
          Object.assign(params, { url: src.url, httpHeaders: src.headers, rangeChunkSize: 1 << 20, disableAutoFetch: true, disableStream: false })
        } else {
          params.data = new Uint8Array(await blob.arrayBuffer())
        }
        const doc = await lib.getDocument(params).promise
        if (ctrl.signal.aborted) return doc.destroy()
        const p1 = await doc.getPage(1)
        const vp = p1.getViewport({ scale: 1, rotation: p1.rotate })
        docRef.current = doc
        setBase({ w: vp.width, h: vp.height })
        setPdf(doc)
        setStatus('ready')
      } catch (renderErr) {
        // pdf.js couldn't start (very old browser, blocked worker…): fall back to the browser's own viewer.
        console.warn('pdf.js unavailable, falling back', renderErr)
        if (!blob) ({ blob } = await fetchBlob(ctrl.signal))
        const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
        if (urlRef.current) URL.revokeObjectURL(urlRef.current)
        urlRef.current = url
        setFallbackUrl(url)
        setStatus('fallback')
      }
    } catch (err) {
      if (ctrl.signal.aborted) return
      setError(err)
      setStatus('error')
    }
  }, [fetchBlob, getSource, size])

  useEffect(() => {
    if (!autoStart) return undefined
    const id = setTimeout(load, 0)
    return () => clearTimeout(id)
  }, [autoStart, load])

  useEffect(
    () => () => {
      ctrlRef.current?.abort()
      docRef.current?.destroy?.()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  // ── fit-to-width needs the scroller's width ───────────────────────────────
  useEffect(() => {
    const node = scroller.current
    if (!node || typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(() => setWidth(node.clientWidth))
    ro.observe(node)
    return () => ro.disconnect()
  }, [status, expanded])

  const rotated = rotation % 180 !== 0
  const baseW = base ? (rotated ? base.h : base.w) : 612
  const fitScale = Math.min(MAX, Math.max(MIN, (width - 24) / baseW))
  const scale = Math.round((fit ? fitScale : zoom) * 100) / 100
  const estimate = base ? { w: (rotated ? base.h : base.w) * scale, h: (rotated ? base.w : base.h) * scale } : null

  const zoomBy = (factor) => {
    setZoom(Math.min(MAX, Math.max(MIN, scale * factor)))
    setFit(false)
  }

  // ── current page indicator + jumping ──────────────────────────────────────
  const onScroll = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const top = el.getBoundingClientRect().top + 60
    for (const child of el.querySelectorAll('[data-page]')) {
      if (child.getBoundingClientRect().bottom > top) {
        setPageNow(Number(child.dataset.page))
        return
      }
    }
  }, [])
  const goTo = (n) => {
    const target = Math.min(pdf?.numPages ?? 1, Math.max(1, n))
    scroller.current?.querySelector(`[data-page="${target}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    setPageNow(target)
  }

  useEffect(() => {
    statusRef.current = status
  })

  // Parents (the AI panel, search results) can open the reader and jump to a page; safe to call at any time.
  useImperativeHandle(
    ref,
    () => ({
      goToPage: (n) => {
        if (statusRef.current === 'ready') goTo(n)
        else {
          pendingPage.current = n
          if (statusRef.current === 'idle' || statusRef.current === 'error') load()
        }
      },
    }),
    [load], // eslint-disable-line react-hooks/exhaustive-deps
  )

  // Once the document is on screen, honour a requested page (e.g. from an AI-search result).
  useEffect(() => {
    if (status !== 'ready' || !pdf || pendingPage.current <= 1) return undefined
    const id = setTimeout(() => {
      goTo(pendingPage.current)
      pendingPage.current = 1
    }, 350)
    return () => clearTimeout(id)
  }, [status, pdf]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── annotations ───────────────────────────────────────────────────────────
  useEffect(() => {
    const id = setTimeout(() => setSaveWarn(!saveAnnotations(storageKey, ann)), 400)
    return () => clearTimeout(id)
  }, [ann, storageKey])

  const annRef = useRef(ann)
  useEffect(() => {
    annRef.current = ann
  })

  const addItem = useCallback((page, item) => {
    setAnn((a) => ({ ...a, pages: { ...a.pages, [page]: [...(a.pages[page] ?? []), item] } }))
    setHistory((h) => [...h.slice(-49), { op: 'add', page, item }])
  }, [])
  const removeItem = useCallback((page, id) => {
    const item = annRef.current.pages[page]?.find((x) => x.id === id)
    if (!item) return // already erased (the eraser fires on every pointer move)
    annRef.current = { ...annRef.current, pages: { ...annRef.current.pages, [page]: annRef.current.pages[page].filter((x) => x.id !== id) } }
    setHistory((h) => [...h.slice(-49), { op: 'remove', page, item }])
    setAnn(annRef.current)
  }, [])
  const undo = () => {
    const last = history.at(-1)
    if (!last) return
    setHistory((h) => h.slice(0, -1))
    setAnn((a) => {
      const list = a.pages[last.page] ?? []
      const next = last.op === 'add' ? list.filter((x) => x.id !== last.item.id) : [...list, last.item]
      return { ...a, pages: { ...a.pages, [last.page]: next } }
    })
  }
  const clearAll = () => {
    if (!armClear) {
      setArmClear(true)
      setTimeout(() => setArmClear(false), 3000)
      return
    }
    setAnn({ pages: {} })
    setHistory([])
    setArmClear(false)
  }
  const markCount = useMemo(() => Object.values(ann.pages).reduce((n, a) => n + a.length, 0), [ann])

  // Esc leaves the expanded view.
  useEffect(() => {
    if (!expanded) return undefined
    const onKey = (e) => e.key === 'Escape' && setExpanded(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [expanded])

  // ── states other than ready ───────────────────────────────────────────────
  if (status === 'error') return <ErrorState message={error?.message} onRetry={load} />
  if (status === 'idle') {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center shadow-card sm:p-12">
        <span className="mx-auto mb-4 flex size-14 animate-float items-center justify-center rounded-2xl bg-brand-soft text-brand-strong"><Eye className="size-7" aria-hidden="true" /></span>
        <p className="mx-auto mb-5 max-w-sm text-muted">{t('reader.idle')}</p>
        <Button size="lg" onClick={load}><Eye className="size-5" aria-hidden="true" /> {t('reader.open')}</Button>
      </div>
    )
  }
  if (status === 'loading') {
    return (
      <div role="status" aria-live="polite" className="flex h-[50vh] flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface">
        <Loader2 className="size-9 animate-spin text-brand" aria-hidden="true" />
        <p className="text-sm font-medium text-muted">{t('viewer.loading')}</p>
      </div>
    )
  }
  if (status === 'fallback') {
    const canEmbed = typeof navigator !== 'undefined' && navigator.pdfViewerEnabled !== false
    return canEmbed ? (
      <div className="overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-card">
        <iframe title={title} src={fallbackUrl} className="h-[75vh] min-h-[28rem] w-full bg-white" />
      </div>
    ) : (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <FileWarning className="mx-auto mb-3 size-9 text-accent" aria-hidden="true" />
        <p className="font-semibold">{t('viewer.noInline')}</p>
        <Button className="mt-5" href={fallbackUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" aria-hidden="true" /> {t('viewer.open')}</Button>
      </div>
    )
  }

  const n = (v) => formatNumber(v, lang)
  const tools = [
    { id: 'hand', icon: Hand, label: t('reader.tool.hand') },
    { id: 'pen', icon: PenLine, label: t('reader.tool.pen') },
    { id: 'hl', icon: Highlighter, label: t('reader.tool.hl') },
    { id: 'text', icon: Type, label: t('reader.tool.text') },
    { id: 'eraser', icon: Eraser, label: t('reader.tool.eraser') },
  ]
  const sep = <span className="mx-1 hidden h-6 w-px shrink-0 bg-line sm:block" aria-hidden="true" />

  return (
    <div
      className={`flex flex-col overflow-hidden border border-line bg-surface shadow-card ${expanded ? 'fixed inset-0 z-[55] h-dvh rounded-none' : 'h-[80dvh] min-h-[26rem] rounded-2xl'}`}
      role="region"
      aria-label={t('reader.region', { title })}
    >
      {/* toolbar: scrolls sideways on narrow screens instead of wrapping into a mess */}
      <div className="no-scrollbar flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-line bg-surface px-2 py-1.5">
        <button type="button" className={tbtn(false)} onClick={() => goTo(pageNow - 1)} disabled={pageNow <= 1} aria-label={t('reader.prev')}><ChevronUp className="size-5" aria-hidden="true" /></button>
        <span className="min-w-14 shrink-0 text-center text-sm font-semibold tabular-nums" aria-live="polite">{n(pageNow)} / {n(pdf?.numPages ?? 1)}</span>
        <button type="button" className={tbtn(false)} onClick={() => goTo(pageNow + 1)} disabled={pageNow >= (pdf?.numPages ?? 1)} aria-label={t('reader.next')}><ChevronDown className="size-5" aria-hidden="true" /></button>
        {sep}
        <button type="button" className={tbtn(false)} onClick={() => zoomBy(1 / 1.2)} aria-label={t('reader.zoomOut')}><ZoomOut className="size-5" aria-hidden="true" /></button>
        <span className="w-12 shrink-0 text-center text-xs font-semibold tabular-nums text-muted">{n(Math.round(scale * 100))}%</span>
        <button type="button" className={tbtn(false)} onClick={() => zoomBy(1.2)} aria-label={t('reader.zoomIn')}><ZoomIn className="size-5" aria-hidden="true" /></button>
        <button type="button" className={tbtn(fit)} onClick={() => setFit(true)} aria-pressed={fit} aria-label={t('reader.fit')} title={t('reader.fit')}><MoveHorizontal className="size-5" aria-hidden="true" /></button>
        <button type="button" className={tbtn(false)} onClick={() => setRotation((r) => (r + 90) % 360)} aria-label={t('reader.rotate')} title={t('reader.rotate')}><RotateCw className="size-5" aria-hidden="true" /></button>
        <button type="button" className={tbtn(night)} onClick={() => setNight((v) => !v)} aria-pressed={night} aria-label={t('reader.night')} title={t('reader.night')}>{night ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}</button>
        {sep}
        <div role="radiogroup" aria-label={t('reader.tools')} className="flex shrink-0 gap-0.5">
          {tools.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={tool === x.id} className={tbtn(tool === x.id)} onClick={() => { setTool(x.id); if (x.id === 'hl' && !['#fde047', '#f59e0b'].includes(color)) setColor('#fde047') }} aria-label={x.label} title={x.label}>
              <x.icon className="size-5" aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="mx-1 flex shrink-0 items-center gap-1" role="radiogroup" aria-label={t('reader.color')}>
          {COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)} className={`size-6 rounded-full border-2 transition-transform ${color === c ? 'scale-125 border-ink' : 'border-transparent hover:scale-110'}`} style={{ background: c }} />
          ))}
        </div>
        <button type="button" className={tbtn(false)} onClick={undo} disabled={!history.length} aria-label={t('reader.undo')} title={t('reader.undo')}><Undo2 className="size-5" aria-hidden="true" /></button>
        <button type="button" className={`${tbtn(false)} ${armClear ? '!w-auto gap-1 bg-danger-soft px-2 text-xs font-bold text-danger' : ''}`} onClick={clearAll} disabled={!markCount} aria-label={t('reader.clear')} title={t('reader.clear')}>
          <Trash2 className="size-5" aria-hidden="true" />{armClear && t('reader.confirmClear')}
        </button>
        {sep}
        <button type="button" className={tbtn(expanded)} onClick={() => setExpanded((v) => !v)} aria-pressed={expanded} aria-label={expanded ? t('reader.collapse') : t('reader.expand')} title={expanded ? t('reader.collapse') : t('reader.expand')}>
          {expanded ? <Minimize className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}
        </button>
        {onDownload && (
          <Button size="sm" className="ml-1 shrink-0" onClick={onDownload} loading={downloading}>
            {!downloading && <Download className="size-4" aria-hidden="true" />} <span className="hidden sm:inline">{t('paper.download')}</span>
          </Button>
        )}
      </div>

      <div ref={scroller} onScroll={onScroll} className={`min-h-0 flex-1 overflow-auto overscroll-contain px-2 py-1 ${night ? 'bg-neutral-900' : 'bg-surface-2'}`} tabIndex={0} aria-label={t('reader.pages')}>
        {Array.from({ length: pdf?.numPages ?? 0 }, (_, i) => (
          <PdfPage
            key={i + 1}
            pdf={pdf}
            pageNumber={i + 1}
            scale={scale}
            rotation={rotation}
            night={night}
            tool={tool}
            color={color}
            items={ann.pages[i + 1] ?? []}
            estimate={estimate}
            onAdd={addItem}
            onRemove={removeItem}
            textLabel={t('reader.textLabel')}
          />
        ))}
      </div>

      <p className="shrink-0 border-t border-line bg-surface px-3 py-1.5 text-center text-xs text-muted">
        {saveWarn ? t('reader.saveFull') : t('reader.localNote')}
      </p>
    </div>
  )
}
)

export default PdfReader
