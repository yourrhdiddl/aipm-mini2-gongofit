import { useRef, useState } from 'react'
import { COPY, EXTRA, EXTRA2, EXTRA3 } from '../constants/copy'
import { ErrorToggle } from '../components/ErrorToggle'
import type { Requirement } from '../types'

interface Props {
  reqs: Requirement[]
  hasHistory: boolean
  rechecking: Record<string, boolean>
  rechecked: Record<string, string>
  errorMode: boolean
  setErrorMode: (v: boolean) => void
  onRecheck: (id: string) => void
  onEdit: (id: string, text: string) => void
  onDelete: (id: string) => void
  onAdd: (text: string) => void
  onNext: () => void
  onHome: () => void
  onGoHistory: () => void
}

function StatusBadge({ r }: { r: Requirement }) {
  if (r.status === 'met') return <span className="badge badge-ok">✓ {EXTRA.statusMet}</span>
  if (r.status === 'lacking') return <span className="badge badge-warn">▲ {EXTRA.statusLacking}</span>
  return <span className="badge badge-muted">? {EXTRA.statusCheck}</span>
}

export function Check(p: Props) {
  const [editing, setEditing] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [adding, setAdding] = useState(false)
  const [addText, setAddText] = useState('')
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)

  const lacking = p.reqs.filter((r) => r.status === 'lacking').length
  const check = p.reqs.filter((r) => r.status === 'check').length
  const met = p.reqs.filter((r) => r.status === 'met').length
  const firstGap = p.reqs.find((r) => r.status === 'lacking') ?? p.reqs.find((r) => r.status === 'check')
  const canNext = p.hasHistory && lacking + check > 0

  const next = () => {
    if (busyRef.current || !canNext) return
    busyRef.current = true
    setBusy(true)
    p.onNext()
  }

  return (
    <main className="screen screen-check" aria-labelledby="check-title">
      <div className="title-row">
        <h1 id="check-title">{EXTRA.reqSectionTitle}</h1>
        <button type="button" className="btn btn-sm" disabled={busy} onClick={p.onHome}>
          {EXTRA.backHome}
        </button>
      </div>
      <aside className="side-panel" aria-label={EXTRA3.summaryHead}>
      {p.hasHistory && p.reqs.length > 0 && (
        <section className="notice" aria-label={EXTRA3.summaryHead} data-testid="summary3">
          <h2 style={{ fontSize: 14 }}>{EXTRA3.summaryHead}</h2>
          <ol style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            <li>{EXTRA3.summaryCounts(met, lacking, check)}</li>
            <li>{firstGap ? EXTRA3.summaryFirst(firstGap.text) : EXTRA3.summaryNone}</li>
            <li>{firstGap ? EXTRA3.summaryNext : EXTRA3.summaryDone}</li>
          </ol>
        </section>
      )}

      {p.hasHistory && p.reqs.length > 0 && (
        <div className="summary" aria-label="요약">
          {lacking > 0 && <span className="badge badge-warn">{COPY.C35(lacking)}</span>}
          <span className="badge badge-ok">{EXTRA.summaryMet(met)}</span>
          {check > 0 && <span className="badge badge-muted">{EXTRA.summaryCheck(check)}</span>}
        </div>
      )}

      <ErrorToggle checked={p.errorMode} onChange={p.setErrorMode} disabled={busy} />

      <button type="button" className="btn btn-primary btn-block cta" disabled={!canNext || busy} aria-busy={busy} onClick={next}>
        {COPY.C36}
      </button>
      </aside>

      <div className="col-main">
      {!p.hasHistory && (
        <div className="notice notice-warn">
          <p>{COPY.C31.text}</p>
          <button type="button" className="btn btn-sm" onClick={p.onGoHistory}>
            {COPY.C31.action}
          </button>
        </div>
      )}

      {p.reqs.length === 0 && (
        <div className="notice notice-warn">
          <p>{COPY.C32.text}</p>
          {!adding && (
            <button type="button" className="btn btn-sm" onClick={() => setAdding(true)}>
              {COPY.C32.action}
            </button>
          )}
        </div>
      )}

      <ul className="final-list" aria-label={EXTRA.reqSectionTitle}>
        {p.reqs.map((r) => {
          const showStatus = p.hasHistory
          const cls = !showStatus ? 'card-pending' : r.status === 'met' ? 'card-met' : r.status === 'lacking' ? 'card-lacking' : 'card-check'
          const low = showStatus && (r.confidence === 'low' || r.status === 'check')
          return (
            <li key={r.id} style={{ border: 0, padding: 0 }}>
              <div className={`card ${cls}`}>
                <div className="req-head">
                  {editing === r.id ? (
                    <input
                      className="input"
                      aria-label={EXTRA.editReq}
                      value={editText}
                      autoFocus
                      onChange={(e) => setEditText(e.target.value)}
                    />
                  ) : (
                    <span className="req-text">{r.text}</span>
                  )}
                  <span className="req-actions">
                    {editing === r.id ? (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          if (editText.trim()) p.onEdit(r.id, editText.trim())
                          setEditing(null)
                        }}
                      >
                        {EXTRA.saveEdit}
                      </button>
                    ) : (
                      <>
                        <button type="button" className="icon-btn" aria-label={`${EXTRA.editReq}: ${r.text}`} onClick={() => { setEditing(r.id); setEditText(r.text) }}>
                          ✎
                        </button>
                        <button type="button" className="icon-btn" aria-label={`${EXTRA.deleteReq}: ${r.text}`} onClick={() => p.onDelete(r.id)}>
                          ✕
                        </button>
                      </>
                    )}
                  </span>
                </div>
                <div className="badge-row">
                  {showStatus && <StatusBadge r={r} />}
                  {r.custom ? (
                    <span className="badge badge-line">{EXTRA2.customTag}</span>
                  ) : (
                    <span className="badge badge-line">{EXTRA.sourceLine(r.sourceLine)}</span>
                  )}
                  {low && <span className="badge badge-warn">{COPY.C33}</span>}
                </div>
                {showStatus && r.status === 'met' && r.evidence && (
                  <p className="evidence">
                    {EXTRA.evidencePrefix}: {r.evidence}
                  </p>
                )}
                {showStatus && r.status !== 'met' && (
                  <p className="evidence">{r.evidence ? `${EXTRA.evidencePrefix}: ${r.evidence}` : EXTRA.noEvidence}</p>
                )}
                {p.rechecking[r.id] && (
                  <div aria-live="polite">
                    <p className="hint">{EXTRA.rechecking}</p>
                    <div className="skeleton sk-line" style={{ width: '80%' }} />
                  </div>
                )}
                {p.rechecked[r.id] && !p.rechecking[r.id] && (
                  <p className="notice">
                    <strong>{EXTRA2.recheckResult}</strong> {p.rechecked[r.id]}
                  </p>
                )}
                {low && (
                  <button type="button" className="btn btn-sm" disabled={!!p.rechecking[r.id]} onClick={() => p.onRecheck(r.id)}>
                    {COPY.C34}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {adding ? (
        <div className="field">
          <input
            className="input"
            aria-label={EXTRA2.addReqBtn}
            placeholder={EXTRA.addReqPlaceholder}
            value={addText}
            autoFocus
            onChange={(e) => setAddText(e.target.value)}
          />
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                if (addText.trim()) p.onAdd(addText.trim())
                setAddText('')
                setAdding(false)
              }}
            >
              {EXTRA.addReqSave}
            </button>
            <button type="button" className="btn btn-sm" onClick={() => { setAdding(false); setAddText('') }}>
              {EXTRA.cancelBtn}
            </button>
          </div>
        </div>
      ) : (
        p.reqs.length > 0 && (
          <button type="button" className="btn btn-sm" onClick={() => setAdding(true)}>
            + {EXTRA2.addReqBtn}
          </button>
        )
      )}

      {p.hasHistory && p.reqs.length > 0 && lacking + check === 0 && <p className="notice notice-ok">{EXTRA.noGapNote}</p>}
      </div>
    </main>
  )
}
