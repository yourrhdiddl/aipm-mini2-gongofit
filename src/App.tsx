import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COPY, EXTRA, EXTRA2 } from './constants/copy'
import { TOAST_MS } from './constants/timing'
import { KNOWN_COMPANIES, SCENARIOS, matchScenario } from './data/scenarios'
import { PRESETS } from './data/presets'
import { Header } from './components/Header'
import { Overlay } from './components/Overlay'
import { ToastRegion, type ToastItem } from './components/Toast'
import { Entry, type FocusField } from './screens/Entry'
import { Wait, type Purpose } from './screens/Wait'
import { Check } from './screens/Check'
import { Review } from './screens/Review'
import { Final } from './screens/Final'
import { Stepper } from './components/Stepper'
import { analyzeWithAI } from './lib/ai'
import { buildCards, composeFinal, initialDecision, type Decision, type FinalMode } from './lib/review'
import { deleteVersion, loadVersions, isTrialBlocked, markTrialUsed, resetTrial, saveVersion, type LoadResult } from './lib/storage'
import { RECHECK_MS } from './constants/timing'
import type { FormState, Requirement, Scenario } from './types'

type Screen = 'entry' | 'wait' | 'check' | 'review' | 'final'
type OverlayId = null | 'ov01' | 'ov02' | 'ov03' | 'ov04'

const EMPTY_FORM: FormState = { url: '', body: '', history: '' }

export default function App() {
  const [screen, setScreen] = useState<Screen>('entry')
  const [purpose, setPurpose] = useState<Purpose>('analyze')
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0])
  const [reqs, setReqs] = useState<Requirement[]>([])
  const [rechecking, setRechecking] = useState<Record<string, boolean>>({})
  const [rechecked, setRechecked] = useState<Record<string, string>>({})
  const [decisions, setDecisions] = useState<Record<string, Decision>>({})
  const [finalMode, setFinalMode] = useState<FinalMode>('reviewed')
  const [pendingN, setPendingN] = useState(0)
  const resetDecisions = useRef(false)
  const [task, setTask] = useState<Promise<void> | undefined>(undefined)
  const abortRef = useRef<AbortController | null>(null)
  const slowToast = useRef<number | null>(null)
  const [overlay, setOverlay] = useState<OverlayId>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errorMode, setErrorMode] = useState(false)
  const [sampleIdx, setSampleIdx] = useState(-1)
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
  const cards = useMemo(() => buildCards(reqs, scenario), [reqs, scenario])
  const finalSentences = useMemo(
    () => composeFinal(form.history.split('\n').map((l) => l.trim()).filter(Boolean), cards, decisions, finalMode, form.history, KNOWN_COMPANIES),
    [form.history, cards, decisions, finalMode],
  )
  const copyFinal = async () => {
    const text = finalSentences.map((x) => x.final).join('\n')
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      try {
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand('copy')
        ta.remove()
      } catch {
        ok = false
      }
    }
    if (ok) toast(COPY.C56)
  }
  const saveFinal = (applyTo: string): boolean => {
    const ok = saveVersion({
      id: 'v-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      applyTo,
      jobTitle: scenario.jobTitle,
      savedAt: new Date().toISOString(),
      sentences: finalSentences,
      fit: { met: reqs.filter((r) => r.status === 'met').length, total: reqs.length },
    })
    if (!ok) return false
    setVersions(loadVersions())
    toast(COPY.C50)
    setForm(EMPTY_FORM)
    setReqs([])
    setDecisions({})
    setScreen('entry')
    focus('saved')
    return true
  }
  const stepNo = screen === 'entry' ? 1 : screen === 'wait' ? (purpose === 'analyze' ? 1 : 2) : screen === 'check' ? 2 : screen === 'review' ? 3 : 4
  const historyLines = form.history.split('\n').map((l) => l.trim()).filter(Boolean)
  const startWaiting = (p: Purpose) => {
    abortRef.current?.abort()
    setTask(undefined)
    if (p === 'analyze') {
      setRechecking({})
      setRechecked({})
      if (errorMode) {
        // [오류 체험]: AI를 부르지 않고 실패 장면만 재현한다
        const sc = matchScenario(form.url, form.body)
        setScenario(sc)
        setReqs(sc.requirements.map((r) => ({ ...r })))
      } else {
        const ac = new AbortController()
        abortRef.current = ac
        setTask(
          analyzeWithAI(form, ac.signal).then((sc) => {
            setScenario(sc)
            setReqs(sc.requirements.map((r) => ({ ...r })))
          }),
        )
      }
    }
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
    if (purpose === 'analyze') markTrialUsed() // P-04: SC-03 결과 도달 시 체험 소진
    if (purpose === 'suggest') {
      // 지난 승인 내용은 유지하고(P-01), [다시 제안받기](C-45)일 때만 처음부터 다시 받는다
      const keep = resetDecisions.current ? {} : decisions
      resetDecisions.current = false
      const next: Record<string, Decision> = {}
      for (const c of cards) next[c.itemId] = keep[c.itemId] ?? initialDecision(c)
      setDecisions(next)
      setFinalMode('reviewed')
    }
    setScreen(purpose === 'analyze' ? 'check' : 'review')
  }
  const goFinal = (mode: FinalMode) => {
    setFinalMode(mode)
    setOverlay(null)
    setScreen('final')
  }
  const viewFinal = () => {
    const n = cards.filter((c) => decisions[c.itemId]?.status === 'pending').length
    if (n > 0) {
      setPendingN(n)
      setOverlay('ov03')
    } else goFinal('reviewed')
  }
  const showPending = () => {
    setOverlay(null)
    const c = cards.find((x) => decisions[x.itemId]?.status === 'pending')
    if (!c) return
    setTimeout(() => {
      document.getElementById('card-' + c.itemId)?.scrollIntoView({ block: 'center' })
      document.getElementById('card-h-' + c.itemId)?.focus({ preventScroll: true })
    }, 0)
  }
  const recheck = (id: string) => {
    setRechecking((m) => ({ ...m, [id]: true }))
    setTimeout(() => {
      setRechecking((m) => ({ ...m, [id]: false }))
      setRechecked((m) => ({ ...m, [id]: scenario.recheck[id] ?? EXTRA2.recheckDefault }))
    }, RECHECK_MS)
  }
  const focus = (field: FocusField) => setFocusReq({ field, n: ++focusN.current })

  useEffect(() => {
    if (screen === 'entry') window.scrollTo?.(0, 0)
    else setFocusReq(null)
  }, [screen])

  // 번호를 주면 그 예시, 없으면 다음 예시(10종 순환)
  const fillSample = (index?: number) => {
    const i = index ?? (sampleIdx + 1) % PRESETS.length
    const s = PRESETS[i]
    setForm({ url: s.url, body: s.posting.join('\n'), history: s.history.join('\n') })
    setSampleIdx(i)
  }

  return (
    <div className="shell">
      <Header />
      <Stepper current={stepNo} />
      {screen === 'entry' && (
        <Entry
          form={form}
          setForm={setForm}
          errorMode={errorMode}
          setErrorMode={setErrorMode}
          versions={versions}
          focusReq={focusReq}
          trialBlocked={() => {
            if (isTrialBlocked(errorMode)) {
              setOverlay('ov04')
              return true
            }
            return false
          }}
          onStart={() => startWaiting('analyze')}
          onSample={fillSample}
          sampleIdx={sampleIdx}
          sampleLabels={PRESETS.map((p) => p.label)}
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
          task={purpose === 'analyze' ? task : undefined}
          onCancel={() => {
            abortRef.current?.abort()
            setScreen(purpose === 'analyze' ? 'entry' : 'check')
          }}
          onSlow={showSlow}
          onSlowEnd={clearSlow}
        />
      )}
      {screen === 'check' && (
        <Check
          reqs={reqs}
          hasHistory={historyLines.length > 0}
          rechecking={rechecking}
          rechecked={rechecked}
          errorMode={errorMode}
          setErrorMode={setErrorMode}
          onRecheck={recheck}
          onEdit={(id, text) => setReqs((rs) => rs.map((r) => (r.id === id ? { ...r, text } : r)))}
          onDelete={(id) => setReqs((rs) => rs.filter((r) => r.id !== id))}
          onAdd={(text) =>
            setReqs((rs) => [
              ...rs,
              { id: 'c' + Date.now(), text, sourceLine: 0, status: 'check', confidence: 'low', custom: true },
            ])
          }
          onNext={() => startWaiting('suggest')}
          onHome={() => setScreen('entry')}
          onGoHistory={() => {
            setScreen('entry')
            focus('history')
          }}
        />
      )}
      {screen === 'review' && (
        <Review
          cards={cards}
          decisions={decisions}
          historyText={form.history}
          known={KNOWN_COMPANIES}
          onChange={(id, d) => setDecisions((m) => ({ ...m, [id]: d }))}
          onViewFinal={viewFinal}
          onRetry={() => {
            resetDecisions.current = true
            startWaiting('suggest')
          }}
          onBack={() => setScreen('check')}
        />
      )}
      {screen === 'final' && (
        <Final
          sentences={finalSentences}
          originalMode={finalMode === 'original'}
          onSave={saveFinal}
          onCopy={copyFinal}
          onBack={() => setScreen(finalMode === 'original' ? 'check' : 'review')}
        />
      )}

      {overlay === 'ov04' && (
        <Overlay titleId="ov04-t" onClose={() => setOverlay(null)}>
          <h2 id="ov04-t">{COPY.C14b}</h2>
          <div className="btn-row">
            <button
              type="button"
              className="btn"
              onClick={() => {
                resetTrial()
                setOverlay(null)
                toast(EXTRA.resetTrialDone)
              }}
            >
              {EXTRA.resetTrial}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setOverlay(null)}>
              {EXTRA.closeBtn}
            </button>
          </div>
        </Overlay>
      )}
      {overlay === 'ov01' && (
        <Overlay titleId="ov01-t" onClose={() => setOverlay(null)}>
          <h2 id="ov01-t">{COPY.C60.title}</h2>
          <p>{COPY.C60.body}</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setOverlay(null)
                startWaiting('analyze')
              }}
            >
              {COPY.C60.retry}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setOverlay(null)
                focus('body')
              }}
            >
              {COPY.C60.manual}
            </button>
          </div>
        </Overlay>
      )}
      {overlay === 'ov02' && (
        <Overlay titleId="ov02-t" onClose={() => setOverlay(null)}>
          <h2 id="ov02-t">{COPY.C61.title}</h2>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setOverlay(null)
                startWaiting('suggest')
              }}
            >
              {COPY.C61.retry}
            </button>
            <button type="button" className="btn" onClick={() => goFinal('original')}>
              {COPY.C61.saveOriginal}
            </button>
          </div>
        </Overlay>
      )}
      {overlay === 'ov03' && (
        <Overlay titleId="ov03-t" onClose={() => setOverlay(null)}>
          <h2 id="ov03-t">{COPY.C62.title(pendingN)}</h2>
          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={showPending}>
              {COPY.C62.review}
            </button>
            <button type="button" className="btn" onClick={() => goFinal('reviewed')}>
              {COPY.C62.saveAsIs}
            </button>
          </div>
        </Overlay>
      )}
      <ToastRegion toasts={toasts} lifted={screen === 'final'} />
    </div>
  )
}
