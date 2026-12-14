import { COPY, EXTRA } from '../constants/copy'

interface Props {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}

export function ErrorToggle({ checked, onChange, disabled }: Props) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-text">
        <strong>{COPY.C06}</strong>
        <span className="hint">{EXTRA.errorToggleHint}</span>
      </span>
    </label>
  )
}
