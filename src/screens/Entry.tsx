import { useEffect, useRef, useState } from 'react'
import { COPY, EXTRA, EXTRA4 } from '../constants/copy'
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
  onSample: (index?: number) => void
  /** 마지막으로 채운 예시 번호(없으면 -1)와 예시 이름 목록 */
  sampleIdx: number
  sampleLabels: string[]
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
  const [histOpen, setHistOpen] = useState(true)
  const busyRef = useRef(false)
  const urlRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const histRef = useRef<HTMLTextAreaElement>(null)
  const savedRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!p.focusReq) return
    const map = { url: urlRef, body: bodyRef, history: histRef, saved: savedRef }
    if (p.focusReq.field === 'history') setHistOpen(true)
    const el = map[p.focusReq.field].current
    if (!el && p.focusReq.field === 'history') {
      setTimeout(() => histRef.current?.focus(), 0)
      return
    }
    if (el) {
      el.scrollIntoView?.({ block: 'center' })
      if (p.focusReq.field === 'saved') el.setAttribute('tabindex', '-1')
      ;(el as HTMLElement).focus({ preventScroll: true })
    }
  }, [p.focusReq])

  const nSentences = form.history.split('\n').filter((l) => l.trim()).length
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
    <main className="screen screen-entry" aria-labelledby="entry-title">
      <div className="title-row">
        <h1 id="entry-title">{COPY.C02}</h1>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => { setNotice(null); setUrlError(false); p.onNew() }}>
          {COPY.C03}
        </button>
      </div>

      <div className="pane pane-posting">
      <div className="field">
        <label htmlFor="f-url">{EXTRA.urlLabel}</label>
        <div className="input-wrap">
          <span className="input-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 11l6-6M6 5h5v5" /></svg>
          </span>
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
          {form.url && !busy && (
            <button type="button" className="input-clear" aria-label={EXTRA4.clearUrl} onClick={() => { set('url', ''); urlRef.current?.focus() }}>
              ✕
            </button>
          )}
        </div>
        <span className="sources">{EXTRA4.sources}</span>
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
      </div>

      <section className="card card-resume pane-resume" aria-labelledby="resume-title">
        <div className="file-chip">
          <span className="file-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 2h7l3 3v11H4z" /><path d="M7 9h5M7 12h5" /></svg>
          </span>
          <span className="file-meta">
            <strong id="resume-title">{EXTRA4.resumeTitle}</strong>
            <span className="hint">
              {nSentences > 0 ? EXTRA4.resumeFile + ' · ' + EXTRA4.resumeSentences(nSentences) : EXTRA4.resumeEmpty}
            </span>
          </span>
          <button type="button" className="btn btn-ghost btn-sm" aria-expanded={histOpen} aria-controls="f-history" disabled={busy} onClick={() => setHistOpen((v) => !v)}>
            {histOpen ? EXTRA4.resumeClose : EXTRA4.resumeOpen}
          </button>
        </div>
        {histOpen && (
          <div className="field">
            <label htmlFor="f-history">{EXTRA.historyLabel}</label>
            <textarea id="f-history" ref={histRef} className="textarea" rows={5} value={form.history} disabled={busy} aria-describedby="f-history-hint" onChange={(e) => set('history', e.target.value)} />
            <span id="f-history-hint" className="hint">
              {COPY.C12}. {EXTRA.historyHint}
            </span>
          </div>
        )}
      </section>

      {notice === 'empty' && (
        <p className="notice notice-warn" role="alert">
          {COPY.C10}
        </p>
      )}

      <div className="btn-row actions-row">
        <select
          className="sample-select"
          aria-label={EXTRA4.pickSample}
          disabled={busy}
          value={p.sampleIdx >= 0 ? String(p.sampleIdx) : ''}
          onChange={(e) => e.target.value !== '' && p.onSample(Number(e.target.value))}
        >
          <option value="" disabled>
            {EXTRA4.pickSample}
          </option>
          {p.sampleLabels.map((l, i) => (
            <option key={l} value={i}>
              {i + 1}. {l}
            </option>
          ))}
        </select>
        <button type="button" className="btn" disabled={busy} onClick={() => p.onSample()}>
          {COPY.C04}
        </button>
        <button type="button" className="btn btn-primary" disabled={busy} aria-busy={busy} onClick={start}>
          {COPY.C05}
        </button>
      </div>

      <p className="hint">{EXTRA4.startNote}</p>

      <ErrorToggle checked={p.errorMode} onChange={p.setErrorMode} disabled={busy} />

      <section ref={savedRef} className="section saved-section" aria-labelledby="saved-title">
        <h2 id="saved-title">{EXTRA4.recentTitle}</h2>
        <SavedList result={p.versions} onDelete={p.onDeleteVersion} />
      </section>

      <footer className="footer">
        <p>{COPY.C14}</p>
        <p>{EXTRA.demoNote}</p>
        <p>{EXTRA.storageNote}</p>
        <p>{EXTRA.contactNote}</p>
        <button type="button" className="btn-link" onClick={p.onResetTrial}>
          {EXTRA.resetTrial}
        </button>
      </footer>
    </main>
  )
}
