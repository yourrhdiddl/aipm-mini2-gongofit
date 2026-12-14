import { useEffect, useRef, useState } from 'react'
import { COPY, EXTRA } from '../constants/copy'
import { ErrorToggle } from '../components/ErrorToggle'
import { SavedList } from '../components/SavedList'
import type { LoadResult } from '../lib/storage'
import type { FormState } from '../types'

export type FocusField = 'url' | 'body' | 'history' | 'saved'

interface Props {
  form: FormState
  setForm: (f: FormState) => void
  errorMode: boolean
  setErrorMode: (v: boolean) => void
  versions: LoadResult
  focusReq: { field: FocusField; n: number } | null
  /** 체험을 이미 썼으면 true (OV-04를 App이 띄운다) */
  trialBlocked: () => boolean
  onStart: () => void
  onSample: () => void
  onNew: () => void
  onDeleteVersion: (id: string) => void
  onResetTrial: () => void
}

function isValidUrl(s: string): boolean {
  try {
    const u = new URL(s)
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.')
  } catch {
    return false
  }
}

export function Entry(p: Props) {
  const { form, setForm } = p
  const [notice, setNotice] = useState<'empty' | null>(null)
  const [urlError, setUrlError] = useState(false)
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const urlRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const histRef = useRef<HTMLTextAreaElement>(null)
  const savedRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!p.focusReq) return
    const map = { url: urlRef, body: bodyRef, history: histRef, saved: savedRef }
    const el = map[p.focusReq.field].current
    if (el) {
      el.scrollIntoView?.({ block: 'center' })
      if (p.focusReq.field === 'saved') el.setAttribute('tabindex', '-1')
      ;(el as HTMLElement).focus({ preventScroll: true })
    }
  }, [p.focusReq])

  const start = () => {
    if (busyRef.current) return
    if (p.trialBlocked()) return
    const url = form.url.trim()
    const body = form.body.trim()
    if (!url && !body) {
      setNotice('empty')
      return
    }
    if (url && !isValidUrl(url) && !body) {
      setUrlError(true)
      urlRef.current?.focus()
      return
    }
    busyRef.current = true
    setBusy(true)
    setNotice(null)
    setUrlError(false)
    p.onStart()
  }

  const set = (k: keyof FormState, v: string) => {
    setForm({ ...form, [k]: v })
    if (k === 'url') setUrlError(false)
    setNotice(null)
  }

  return (
    <main className="screen" aria-labelledby="entry-title">
      <div className="title-row">
        <h1 id="entry-title">{COPY.C02}</h1>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => { setNotice(null); setUrlError(false); p.onNew() }}>
          {COPY.C03}
        </button>
      </div>

      <div className="field">
        <label htmlFor="f-url">{EXTRA.urlLabel}</label>
        <input
          id="f-url"
          ref={urlRef}
          className="input"
          type="url"
          inputMode="url"
          placeholder={EXTRA.urlPlaceholder}
          value={form.url}
          aria-invalid={urlError}
          aria-describedby={urlError ? 'f-url-err' : undefined}
          disabled={busy}
          onChange={(e) => set('url', e.target.value)}
        />
        {urlError && (
          <p id="f-url-err" className="msg-err" role="alert">
            {COPY.C13}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="f-body">{EXTRA.bodyLabel}</label>
        <textarea id="f-body" ref={bodyRef} className="textarea" rows={4} value={form.body} disabled={busy} onChange={(e) => set('body', e.target.value)} />
        <span className="hint">{EXTRA.bodyHint}</span>
      </div>

      <div className="field">
        <label htmlFor="f-history">{EXTRA.historyLabel}</label>
        <textarea id="f-history" ref={histRef} className="textarea" rows={5} value={form.history} disabled={busy} aria-describedby="f-history-hint" onChange={(e) => set('history', e.target.value)} />
        <span id="f-history-hint" className="hint">
          {COPY.C12}. {EXTRA.historyHint}
        </span>
      </div>

      {notice === 'empty' && (
        <p className="notice notice-warn" role="alert">
          {COPY.C10}
        </p>
      )}

      <div className="btn-row">
        <button type="button" className="btn" disabled={busy} onClick={p.onSample}>
          {COPY.C04}
        </button>
        <button type="button" className="btn btn-primary" disabled={busy} aria-busy={busy} onClick={start}>
          {COPY.C05}
        </button>
      </div>

      <ErrorToggle checked={p.errorMode} onChange={p.setErrorMode} disabled={busy} />

      <section ref={savedRef} aria-labelledby="saved-title" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 id="saved-title">{EXTRA.savedListTitle}</h2>
        <SavedList result={p.versions} onDelete={p.onDeleteVersion} />
      </section>

      <footer className="footer">
        <p>{COPY.C14}</p>
        <p>{EXTRA.demoNote}</p>
        <button type="button" className="btn-link" onClick={p.onResetTrial}>
          {EXTRA.resetTrial}
        </button>
      </footer>
    </main>
  )
}
