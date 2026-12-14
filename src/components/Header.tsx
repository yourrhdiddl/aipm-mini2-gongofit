import { COPY, EXTRA4 } from '../constants/copy'

export function Header() {
  return (
    <header className="topbar">
      <span className="logo">
        <svg className="seal" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="9" fill="currentColor" />
          <circle cx="16" cy="16" r="9.5" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" />
          <path d="M11.5 16.4l3.3 3.3 6-7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="wordmark">{COPY.C01}</span>
      </span>
      <span className="tagline">{EXTRA4.tagline}</span>
    </header>
  )
}
