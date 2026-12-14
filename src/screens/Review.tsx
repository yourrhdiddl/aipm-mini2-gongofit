import { useRef, useState } from 'react'
import { COPY, EXTRA, EXTRA3 } from '../constants/copy'
import { DisclaimerBanner } from '../components/Banner'
import { Marked } from '../components/Marked'
import { hasWarning, type RuleResult } from '../lib/ruleCheck'
import { canApprove, currentText, warningsFor, type Card, type Decision } from '../lib/review'

interface Props {
  cards: Card[]
  decisions: Record<string, Decision>
  historyText: string
  known: string[]
  onChange: (itemId: string, d: Decision) => void
  onViewFinal: () => void
  onRetry: () => void
  onBack: () => void
}

function Warnings({ w }: { w: RuleResult }) {
  return (
    <div className="badge-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
      {w.numbers.length > 0 && (
        <p className="notice notice-err" role="alert">
          <span className="badge badge-err">▲ {EXTRA.warnBadge}</span> {COPY.C41} ({w.numbers.join(', ')})
        </p>
      )}
      {w.companies.length > 0 && (
        <p className="notice notice-err" role="alert">
          <span className="badge badge-err">▲ {EXTRA.warnBadge}</span> {COPY.C42} ({w.companies.join(', ')})
        </p>
      )}
      {w.titles.length > 0 && (
        <p className="notice notice-err" role="alert">
          <span className="badge badge-err">▲ {EXTRA.warnBadge}</span> {EXTRA3.warnTitle} ({w.titles.join(', ')})
        </p>
      )}
      {w.dates.length > 0 && (
        <p className="notice notice-err" role="alert">
          <span className="badge badge-err">▲ {EXTRA.warnBadge}</span> {COPY.C43} ({w.dates.join(', ')})
        </p>
      )}
    </div>
  )
}

function ReviewCard({ card, d, p }: { card: Card; d: Decision; p: Props }) {
  const [showOrig, setShowOrig] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const set = (patch: Partial<Decision>) => p.onChange(card.itemId, { ...d, ...patch })
  const text = currentText(card, d)
  const warn = warningsFor(p.historyText, text, p.known)
  const warned = hasWarning(warn)
  const ok = canApprove(card, d, p.historyText, p.known)
  const group = `sug-${card.itemId}`
  const cls = d.status === 'approved' ? 'card-approved' : d.status === 'rejected' ? 'card-rejected' : 'card-pending'

  return (
    <li id={`card-${card.itemId}`} style={{ border: 0, padding: 0 }}>
      <div className={`card ${cls}`}>
        <h2 tabIndex={-1} id={`card-h-${card.itemId}`} style={{ fontSize: 15 }}>
          {card.requirementText}
        </h2>
        <div className="badge-row">
          {d.status === 'approved' && <span className="badge badge-ok">✓ {EXTRA.statusApproved}</span>}
          {d.status === 'rejected' && <span className="badge badge-err">✕ {EXTRA.statusRejected}</span>}
          {d.status === 'pending' && <span className="badge badge-muted">{EXTRA.statusPending}</span>}
          {d.edited !== null && <span className="badge badge-line">{EXTRA.editedTag}</span>}
        </div>

        <div className="compare">
          <p className={'notice orig-block' + (showOrig ? ' is-open' : '')} aria-label={EXTRA.originalSentence}>
            <strong>{EXTRA.originalSentence}</strong>
            <br />
            <span className="sentence">{card.original}</span>
          </p>

        <fieldset className="sug-list">
          <legend className="hint">{d.selected === null && d.edited === null ? EXTRA.selectSuggestionHint : ''}</legend>
          {card.suggestions.map((s, i) => {
            const w = warningsFor(p.historyText, s.text, p.known)
            return (
              <div key={s.id}>
                <label className="sug" data-selected={d.selected === i && d.edited === null}>
                  <input
                    type="radio"
                    name={group}
                    checked={d.selected === i && d.edited === null}
                    onChange={() => set({ selected: i, edited: null, confirmed: false, status: 'pending' })}
                  />
                  <span className="sug-body">
                    <strong className="hint">{EXTRA.suggestionLabel(i + 1)}</strong>
                    <Marked original={card.original} text={s.text} />
                    {s.confidence === 'low' && <span className="badge badge-warn">{COPY.C33}</span>}
                    {hasWarning(w) && <Warnings w={w} />}
                  </span>
                </label>
              </div>
            )
          })}
        </fieldset>
        </div>

        {d.edited !== null && (
          <div className="sug" data-selected="true" style={{ cursor: 'default' }}>
            <span className="sug-body">
              <strong className="hint">{EXTRA.editedTag}</strong>
              <Marked original={card.original} text={d.edited} />
              {warned && <Warnings w={warn} />}
            </span>
          </div>
        )}

        {warned && (
          <label className="check">
            <input type="checkbox" checked={d.confirmed} onChange={(e) => set({ confirmed: e.target.checked })} />
            {COPY.C44}
          </label>
        )}

        {editing && (
          <div className="field">
            <label htmlFor={`ed-${card.itemId}`}>{EXTRA.editorLabel}</label>
            <textarea id={`ed-${card.itemId}`} className="textarea" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-sm btn-primary"
                disabled={!draft.trim()}
                onClick={() => {
                  set({ edited: draft.trim(), confirmed: false, status: 'pending' })
                  setEditing(false)
                }}
              >
                {EXTRA.editorSave}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setEditing(false)}>
                {EXTRA.cancelBtn}
              </button>
            </div>
          </div>
        )}

        <div className="btn-row">
          <button type="button" className="btn btn-primary btn-sm" disabled={!ok} onClick={() => set({ status: 'approved' })}>
            {COPY.C47.approve}
          </button>
          <button type="button" className="btn btn-sm" onClick={() => set({ status: 'rejected' })}>
            {COPY.C47.reject}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setDraft(text ?? card.original)
              setEditing(true)
            }}
          >
            {COPY.C47.edit}
          </button>
          <button type="button" className="btn btn-sm" aria-pressed={showOrig} onClick={() => setShowOrig((v) => !v)}>
            {COPY.C47.original}
          </button>
        </div>
      </div>
    </li>
  )
}

export function Review(p: Props) {
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const allRejected = p.cards.length > 0 && p.cards.every((c) => p.decisions[c.itemId]?.status === 'rejected')

  const viewFinal = () => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    p.onViewFinal()
    // 오버레이로 되돌아오는 경우를 위해 잠금은 짧게만 유지한다
    setTimeout(() => {
      busyRef.current = false
      setBusy(false)
    }, 400)
  }

  return (
    <>
      <DisclaimerBanner />
      <main className="screen screen-review" aria-labelledby="review-title">
        <div className="title-row">
          <h1 id="review-title">{EXTRA.reviewTitle}</h1>
          <button type="button" className="btn btn-sm" onClick={p.onBack}>
            {EXTRA.backToCheck}
          </button>
        </div>

        {p.cards.length === 0 ? (
          <p className="notice">{COPY.C46}</p>
        ) : (
          <ul className="final-list">
            {p.cards.map((c) => (
              <ReviewCard key={c.itemId} card={c} d={p.decisions[c.itemId]} p={p} />
            ))}
          </ul>
        )}

        {allRejected && (
          <div className="notice notice-warn" role="status">
            <p>{COPY.C45.text}</p>
            <button type="button" className="btn btn-sm" onClick={p.onRetry}>
              {COPY.C45.action}
            </button>
          </div>
        )}

        <button type="button" className="btn btn-primary btn-block" disabled={busy} onClick={viewFinal}>
          {COPY.C47.viewFinal}
        </button>
      </main>
    </>
  )
}
