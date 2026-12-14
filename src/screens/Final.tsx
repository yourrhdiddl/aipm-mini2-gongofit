import { useRef, useState } from 'react'
import { COPY, EXTRA } from '../constants/copy'
import { DisclaimerBanner } from '../components/Banner'
import { Marked } from '../components/Marked'
import type { SavedSentence } from '../types'

interface Props {
  sentences: SavedSentence[]
  originalMode: boolean
  /** 저장 성공 여부를 돌려준다 */
  onSave: (applyTo: string) => boolean
  onCopy: () => void
  onBack: () => void
}

const TAG: Record<SavedSentence['status'], string> = {
  approved: EXTRA.tagApproved,
  edited: EXTRA.tagEdited,
  rejected: EXTRA.tagRejected,
  original: EXTRA.tagOriginal,
}

export function Final({ sentences, originalMode, onSave, onCopy, onBack }: Props) {
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const changed = sentences.some((s) => s.status === 'approved' || s.status === 'edited')

  const save = () => {
    if (busyRef.current) return
    if (!name.trim()) {
      setNameError(true)
      return
    }
    busyRef.current = true
    setBusy(true)
    const ok = onSave(name.trim())
    if (!ok) {
      setSaveError(true)
      busyRef.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <main className="screen screen-final" aria-labelledby="final-title">
        <div className="title-row">
          <h1 id="final-title">{EXTRA.finalTitle}</h1>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={onBack}>
            {originalMode ? EXTRA.backToCheck : EXTRA.backToReview}
          </button>
        </div>

        <div className="col-main">
        {(originalMode || !changed) && <p className="notice notice-warn">{COPY.C45.text}</p>}

        <ul className="final-list" aria-label={EXTRA.finalTitle}>
          {sentences.map((s, i) => (
            <li key={i}>
              <span className={`badge ${s.status === 'approved' || s.status === 'edited' ? 'badge-ok' : 'badge-muted'}`} style={{ alignSelf: 'flex-start' }}>
                {TAG[s.status]}
              </span>
              {s.status === 'approved' || s.status === 'edited' ? <Marked original={s.original} text={s.final} /> : <span className="sentence">{s.final}</span>}
            </li>
          ))}
        </ul>
        </div>

        <aside className="side-panel" aria-label={EXTRA.applyToLabel}>
        <div className="field">
          <label htmlFor="apply-to">{EXTRA.applyToLabel}</label>
          <input
            id="apply-to"
            className="input"
            value={name}
            placeholder={EXTRA.applyToPlaceholder}
            aria-invalid={nameError}
            aria-describedby={nameError ? 'apply-err' : undefined}
            disabled={busy}
            onChange={(e) => {
              setName(e.target.value)
              setNameError(false)
            }}
          />
          {nameError && (
            <p id="apply-err" className="msg-err" role="alert">
              {COPY.C54}
            </p>
          )}
        </div>

        {saveError && (
          <p className="notice notice-err" role="alert">
            {COPY.C53}
          </p>
        )}

        <p className="hint">{COPY.C51}</p>
        <div className="btn-row">
          <button type="button" className="btn btn-primary" disabled={busy} aria-busy={busy} onClick={save}>
            {COPY.C55}
          </button>
          <button type="button" className="btn" onClick={onCopy}>
            {EXTRA.copyBtn}
          </button>
        </div>
        </aside>
      </main>
      <DisclaimerBanner position="bottom" />
    </>
  )
}
