import { useEffect, useRef, useState } from 'react'
import { COPY, EXTRA, EXTRA4 } from '../constants/copy'
import { MOCK_WAIT_MS, SLOW_TOAST_MS, STEP_INTERVAL_MS, TIMEOUT_MS } from '../constants/timing'
import { DisclaimerBanner } from '../components/Banner'
import { startWait } from '../lib/waitTimer'

export type Purpose = 'analyze' | 'suggest'

interface Props {
  purpose: Purpose
  onDone: () => void
  onTimeout: () => void
  onCancel: () => void
  onSlow: () => void
  onSlowEnd: () => void
  /** 실제 AI 호출. 있으면 끝날 때까지 기다리고(60초 초과 시 실패), 없으면 Mock 타이머로 진행한다 */
  task?: Promise<void>
}

const STEPS = [COPY.C22, COPY.C23, COPY.C24]

export function Wait({ purpose, onDone, onTimeout, onCancel, onSlow, onSlowEnd, task }: Props) {
  const [step, setStep] = useState(0)
  const [cancelled, setCancelled] = useState(false)
  const cbs = useRef({ onDone, onTimeout, onSlow, onSlowEnd })
  cbs.current = { onDone, onTimeout, onSlow, onSlowEnd }

  useEffect(() => {
    let alive = true
    if (task) {
      task.then(
        () => alive && cbs.current.onDone(),
        () => alive && cbs.current.onTimeout(),
      )
    }
    const cancel = startWait({
      durationMs: task ? TIMEOUT_MS : MOCK_WAIT_MS,
      stepMs: STEP_INTERVAL_MS,
      steps: STEPS.length,
      slowMs: SLOW_TOAST_MS,
      timeoutMs: TIMEOUT_MS,
      onStep: setStep,
      onSlow: () => cbs.current.onSlow(),
      onDone: () => cbs.current.onDone(),
      onTimeout: () => cbs.current.onTimeout(),
    })
    return () => {
      alive = false
      cancel()
      cbs.current.onSlowEnd()
    }
  }, [])

  const title = purpose === 'analyze' ? COPY.C20 : COPY.C21
  const cancel = () => {
    if (cancelled) return
    setCancelled(true)
    onCancel()
  }

  return (
    <>
      {purpose === 'suggest' && <DisclaimerBanner />}
      <main className="screen screen-wait" aria-busy="true" aria-labelledby="wait-title">
        <h1 id="wait-title">{title}</h1>
        <div className="progress" role="progressbar" aria-label={EXTRA4.progressLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((step + 1) / STEPS.length) * 100)}>
          <span style={{ width: (((step + 1) / STEPS.length) * 100) + '%' }} />
        </div>
        <ol className="steps" aria-label="진행 단계">
          {STEPS.map((s, i) => {
            const state = i < step ? 'done' : i === step ? 'active' : 'todo'
            return (
              <li key={s} className="step" data-state={state} aria-current={state === 'active' ? 'step' : undefined}>
                <span className="step-mark" aria-hidden="true">
                  {state === 'done' ? '✓' : state === 'active' ? '●' : '○'}
                </span>
                {s}
              </li>
            )
          })}
        </ol>
        <div aria-hidden="true">
          <div className="skeleton sk-line" style={{ width: '70%' }} />
          <div className="skeleton sk-card" />
          <div className="skeleton sk-card" />
          <div className="skeleton sk-line" style={{ width: '45%' }} />
        </div>
        <p className="hint">{EXTRA.waitHint}</p>
        <button type="button" className="btn btn-block" disabled={cancelled} onClick={cancel}>
          {COPY.C25}
        </button>
      </main>
    </>
  )
}
