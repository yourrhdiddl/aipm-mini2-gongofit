import { useCallback, useEffect, useRef, useState } from 'react'
import { COPY, EXTRA } from './constants/copy'
import { TOAST_MS } from './constants/timing'
import { SCENARIOS } from './data/scenarios'
import { Header } from './components/Header'
import { Overlay } from './components/Overlay'
import { ToastRegion, type ToastItem } from './components/Toast'
import { Entry, type FocusField } from './screens/Entry'
import { Wait, type Purpose } from './screens/Wait'
import { deleteVersion, loadVersions, readTrial, resetTrial, type LoadResult } from './lib/storage'
import type { FormState } from './types'

type Screen = 'entry' | 'wait' | 'check' | 'review' | 'final'
type OverlayId = null | 'ov01' | 'ov02' | 'ov03' | 'ov04'

const EMPTY_FORM: FormState = { url: '', body: '', history: '' }

export default function App() {
  const [screen, setScreen] = useState<Screen>('entry')
  const [purpose, setPurpose] = useState<Purpose>('analyze')
  const slowToast = useRef<number | null>(null)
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
  const showSlow = () => {
    const id = ++toastId.current
    slowToast.current = id
    setToasts((t) => [...t, { id, text: COPY.C30 }])
  }
  const clearSlow = () => {
    const id = slowToast.current
    if (id !== null) setToasts((t) => t.filter((x) => x.id !== id))
    slowToast.current = null
  }
  const startWaiting = (p: Purpose) => {
    setPurpose(p)
    setScreen('wait')
  }
  // [오류 체험]은 한 번 재현한 뒤 꺼진다 (재시도로 정상 흐름을 이어 시연하기 위해)
  const failWait = () => {
    setErrorMode(false)
    if (purpose === 'analyze') {
      setScreen('entry')
      setOverlay('ov01')
    } else {
      setScreen('check')
      setOverlay('ov02')
    }
  }
  const finishWait = () => {
    if (errorMode) return failWait()
    setScreen(purpose === 'analyze' ? 'check' : 'review')
  }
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
          onStart={() => startWaiting('analyze')}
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
      {screen === 'wait' && (
        <Wait
          purpose={purpose}
          onDone={finishWait}
          onTimeout={failWait}
          onCancel={() => setScreen(purpose === 'analyze' ? 'entry' : 'check')}
          onSlow={showSlow}
          onSlowEnd={clearSlow}
        />
      )}
      {(screen === 'check' || screen === 'review' || screen === 'final') && <main className="screen">{screen} (다음 TASK)</main>}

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
