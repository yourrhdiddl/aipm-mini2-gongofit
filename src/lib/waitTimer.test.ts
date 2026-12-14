import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startWait, type WaitOptions } from './waitTimer'
import { MOCK_WAIT_MS, SLOW_TOAST_MS, STEP_INTERVAL_MS, TIMEOUT_MS } from '../constants/timing'

function make(over: Partial<WaitOptions> = {}) {
  const log: string[] = []
  const opts: WaitOptions = {
    durationMs: MOCK_WAIT_MS,
    stepMs: STEP_INTERVAL_MS,
    steps: 3,
    slowMs: SLOW_TOAST_MS,
    timeoutMs: TIMEOUT_MS,
    onStep: (i) => log.push(`step${i}`),
    onSlow: () => log.push('slow'),
    onDone: () => log.push('done'),
    onTimeout: () => log.push('timeout'),
    ...over,
  }
  return { log, opts }
}

describe('AI 대기 타이머', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('상수: 20초 토스트, 60초 타임아웃, 2.5초 Mock', () => {
    expect(SLOW_TOAST_MS).toBe(20000)
    expect(TIMEOUT_MS).toBe(60000)
    expect(MOCK_WAIT_MS).toBe(2500)
  })

  it('2.5초 안에 3단계 문구가 순서대로 나오고 완료된다 (토스트 없음)', () => {
    const { log, opts } = make()
    startWait(opts)
    expect(log).toEqual(['step0'])
    vi.advanceTimersByTime(STEP_INTERVAL_MS)
    vi.advanceTimersByTime(STEP_INTERVAL_MS)
    expect(log).toEqual(['step0', 'step1', 'step2'])
    vi.advanceTimersByTime(MOCK_WAIT_MS)
    expect(log).toEqual(['step0', 'step1', 'step2', 'done'])
  })

  it('20초를 넘기면 토스트 후 완료된다', () => {
    const { log, opts } = make({ durationMs: 25000 })
    startWait(opts)
    vi.advanceTimersByTime(19999)
    expect(log).not.toContain('slow')
    vi.advanceTimersByTime(1)
    expect(log).toContain('slow')
    expect(log).not.toContain('done')
    vi.advanceTimersByTime(5000)
    expect(log.at(-1)).toBe('done')
  })

  it('60초를 넘기면 타임아웃(완료 아님)', () => {
    const { log, opts } = make({ durationMs: 90000 })
    startWait(opts)
    vi.advanceTimersByTime(60000)
    expect(log).toContain('slow')
    expect(log.at(-1)).toBe('timeout')
    vi.advanceTimersByTime(60000)
    expect(log).not.toContain('done')
  })

  it('취소하면 이후 콜백이 오지 않는다', () => {
    const { log, opts } = make()
    const cancel = startWait(opts)
    cancel()
    vi.advanceTimersByTime(100000)
    expect(log).toEqual(['step0'])
  })
})
