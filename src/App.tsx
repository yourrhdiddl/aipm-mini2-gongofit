import { useCallback, useEffect, useRef, useState } from 'react'
import { COPY, EXTRA } from './constants/copy'
import { TOAST_MS } from './constants/timing'
import { SCENARIOS } from './data/scenarios'
import { Header } from './components/Header'
import { Overlay } from './components/Overlay'
import { ToastRegion, type ToastItem } from './components/Toast'
import { Entry, type FocusField } from './screens/Entry'
import { deleteVersion, loadVersions, readTrial, resetTrial, type LoadResult } from './lib/storage'
import type { FormState } from './types'

type Screen = 'entry' | 'wait'
type OverlayId = null | 'ov04'

const EMPTY_FORM: FormState = { url: '', body: '', history: '' }

export default function App() {
  const [screen, setScreen] = useState<Screen>('entry')
  const [overlay, setOverlay] = useState<OverlayId>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errorMode, setErrorMode] = useState(false)
  const [sampleIdx, setSampleIdx] = useState(0)
  const [versions, setVersions] = useState<LoadResult>(() => loadVersions())
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [focusReq, setFocusReq] = useState<{ field: FocusField; n: number } | null>(null)
  const toastId = useRef(0)
  const focusN = useRef(0)

  const toast = useCallback((text: string) => {
    const id = ++toastId.current
    setToasts((t) => [...t, { id, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), TOAST_MS)
  }, [])
  const focus = (field: FocusField) => setFocusReq({ field, n: ++focusN.current })

  useEffect(() => {
    if (screen === 'entry') window.scrollTo?.(0, 0)
  }, [screen])

  const fillSample = () => {
    const s = SCENARIOS[sampleIdx % SCENARIOS.length]
    setForm({ url: s.url, body: s.postingLines.join('\n'), history: s.historyLines.join('\n') })
    setSampleIdx((i) => (i + 1) % SCENARIOS.length)
  }

  return (
    <div className="shell">
      <Header />
      {screen === 'entry' && (
        <Entry
          form={form}
          setForm={setForm}
          errorMode={errorMode}
          setErrorMode={setErrorMode}
          versions={versions}
          focusReq={focusReq}
          trialBlocked={() => {
            if (readTrial().used) {
              setOverlay('ov04')
              return true
            }
            return false
          }}
          onStart={() => setScreen('wait')}
          onSample={fillSample}
          onNew={() => {
            setForm(EMPTY_FORM)
            focus('url')
          }}
          onDeleteVersion={(id) => {
            deleteVersion(id)
            setVersions(loadVersions())
          }}
          onResetTrial={() => {
            resetTrial()
            toast(EXTRA.resetTrialDone)
          }}
        />
      )}
      {screen === 'wait' && <main className="screen">대기 화면 (TASK-02)</main>}

      {overlay === 'ov04' && (
        <Overlay titleId="ov04-t" onClose={() => setOverlay(null)}>
          <h2 id="ov04-t">{COPY.C14b}</h2>
          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={() => setOverlay(null)}>
              {EXTRA.closeBtn}
            </button>
          </div>
        </Overlay>
      )}
      <ToastRegion toasts={toasts} />
    </div>
  )
}
