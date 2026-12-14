import { useState } from 'react'
import { COPY, EXTRA, EXTRA4 } from '../constants/copy'
import type { SavedVersion } from '../types'
import type { LoadResult } from '../lib/storage'

interface Props {
  result: LoadResult
  onDelete: (id: string) => void
}

function fmt(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function SavedList({ result, onDelete }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  if (!result.ok) return <p className="notice notice-err" role="alert">{COPY.C53}</p>
  if (result.versions.length === 0) return <p className="notice">{COPY.C11}</p>

  const groups = new Map<string, SavedVersion[]>()
  for (const v of result.versions) groups.set(v.applyTo, [...(groups.get(v.applyTo) ?? []), v])

  return (
    <div className="saved-group">
      {[...groups.entries()].map(([applyTo, list]) => (
        <section key={applyTo} className="card" aria-label={applyTo}>
          <h3>
            {applyTo} <span className="hint">{list[0].jobTitle}</span>
          </h3>
          {list.map((v, i) => (
            <div key={v.id} className="version-row">
              <div className="version-head">
                <span>
                  <strong>{EXTRA.versionLabel(i + 1)}</strong>{' '}
                  <span className="hint">
                    {EXTRA.savedAt(fmt(v.savedAt))} · {EXTRA.sentencesCount(v.sentences.length)}
                  </span>{' '}
                  {v.fit && <span className="badge badge-ok">{EXTRA4.fitRate(v.fit.met, v.fit.total)}</span>}
                </span>
                <span className="btn-row">
                  <button type="button" className="btn btn-sm" aria-expanded={openId === v.id} onClick={() => setOpenId(openId === v.id ? null : v.id)}>
                    {openId === v.id ? EXTRA.hideBtn : EXTRA.viewBtn}
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => setConfirmId(v.id)}>
                    {EXTRA.deleteBtn}
                  </button>
                </span>
              </div>
              {openId === v.id && (
                <ul className="final-list">
                  {v.sentences.map((s, k) => (
                    <li key={k}>{s.final}</li>
                  ))}
                </ul>
              )}
              {confirmId === v.id && (
                <div className="notice notice-err" role="alertdialog" aria-label={COPY.C52}>
                  <p>{COPY.C52}</p>
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => {
                        onDelete(v.id)
                        setConfirmId(null)
                      }}
                    >
                      {EXTRA.deleteConfirmBtn}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => setConfirmId(null)}>
                      {EXTRA.cancelBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
