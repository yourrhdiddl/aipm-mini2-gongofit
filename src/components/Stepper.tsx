import { EXTRA4 } from '../constants/copy'

/** current: 1~3 진행 중, 4 이면 전부 완료 */
export function Stepper({ current }: { current: number }) {
  return (
    <ol className="stepper" aria-label={EXTRA4.stepperLabel}>
      {EXTRA4.steps.map((label, i) => {
        const n = i + 1
        const state = n < current ? 'done' : n === current ? 'active' : 'todo'
        return (
          <li key={label} className="stepper-item" data-state={state} aria-current={state === 'active' ? 'step' : undefined}>
            <span className="stepper-dot" aria-hidden="true">
              {state === 'done' ? '✓' : n}
            </span>
            <span className="stepper-label">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
