import { useRef, useState } from 'react'
import { FileText, UploadCloud, X } from 'lucide-react'
import { FieldError } from '../../components/ui/Field'
import usePrefs from '../../hooks/usePrefs'
import { LIMITS } from '../../config'
import { formatBytes } from '../../lib/format'

/** Keyboard-accessible drag-and-drop PDF picker (native file input underneath). */
export default function Dropzone({ file, onChange, error, disabled }) {
  const { t } = usePrefs()
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const take = (list) => {
    const f = list?.[0]
    if (f) onChange(f)
  }
  const clear = (e) => {
    e.preventDefault()
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <label
        htmlFor="paper-file"
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled) take(e.dataTransfer.files) }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:ring-4 focus-within:ring-brand/20 ${
          error ? 'border-danger bg-danger-soft' : drag ? 'border-brand bg-brand-soft' : file ? 'border-brand bg-brand-soft/50' : 'border-line bg-surface hover:border-brand/60 hover:bg-surface-2'
        } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          id="paper-file"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={disabled}
          aria-describedby={error ? 'paper-file-err' : 'paper-file-hint'}
          onChange={(e) => take(e.target.files)}
        />
        {file ? (
          <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-strong"><FileText className="size-6" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{file.name}</span>
              <span className="block text-sm text-muted">{formatBytes(file.size)} · {t('upload.replace')}</span>
            </span>
            <button type="button" onClick={clear} aria-label={t('upload.removeFile')} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-danger">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            <UploadCloud className="mb-3 size-10 text-brand" aria-hidden="true" />
            <p className="font-semibold">{t('upload.drop')}</p>
            <p id="paper-file-hint" className="mt-1 text-sm text-muted">{t('upload.dropHint', { mb: LIMITS.maxFileMB })}</p>
          </>
        )}
      </label>
      <FieldError id="paper-file-err">{error}</FieldError>
    </div>
  )
}
