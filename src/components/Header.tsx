import { COPY, EXTRA } from '../constants/copy'

export function Header() {
  return (
    <header className="topbar">
      <span className="brand">{COPY.C01}</span>
      <span className="draft-tag" aria-label="가안 버전">
        {EXTRA.draftTag}
      </span>
    </header>
  )
}
