export interface WaitOptions {
  durationMs: number
  stepMs: number
  steps: number
  slowMs: number
  timeoutMs: number
  onStep: (index: number) => void
  onSlow: () => void
  onDone: () => void
  onTimeout: () => void
}

/** AI 대기 타이머. 취소 함수를 돌려준다. durationMs >= timeoutMs 이면 타임아웃, 아니면 완료. */
export function startWait(o: WaitOptions): () => void {
  const ids: ReturnType<typeof setTimeout>[] = []
  const finishAt = Math.min(o.durationMs, o.timeoutMs)
  o.onStep(0)
  for (let i = 1; i < o.steps; i++) {
    const at = i * o.stepMs
    if (at < finishAt) ids.push(setTimeout(() => o.onStep(i), at))
  }
  if (o.slowMs < finishAt) ids.push(setTimeout(o.onSlow, o.slowMs))
  ids.push(setTimeout(o.durationMs >= o.timeoutMs ? o.onTimeout : o.onDone, finishAt))
  return () => ids.forEach(clearTimeout)
}
