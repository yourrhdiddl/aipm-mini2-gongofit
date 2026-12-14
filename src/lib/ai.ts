import type { Confidence, Requirement, ReqStatus, Scenario, Suggestion } from '../types'

interface RawReq { text?: unknown; status?: unknown; evidenceSentenceId?: unknown; confidence?: unknown }
interface RawSug { requirementIndex?: unknown; sourceSentenceId?: unknown; text?: unknown; confidence?: unknown }
export interface AiResponse {
  company?: unknown
  jobTitle?: unknown
  requirements?: unknown
  suggestions?: unknown
}

const STATUSES: ReqStatus[] = ['met', 'lacking', 'check']
const asConf = (v: unknown): Confidence => (v === 'high' ? 'high' : 'low')
const asStr = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

/** 공고 줄 중 요구 항목 문구와 글자가 가장 많이 겹치는 줄의 번호(1부터). 못 찾으면 1 */
export function guessSourceLine(postingLines: readonly string[], text: string): number {
  const grams = (s: string) => {
    const t = s.replace(/\s+/g, '')
    const out = new Set<string>()
    for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2))
    return out
  }
  const target = grams(text)
  let best = 0
  let bestScore = 0
  postingLines.forEach((line, i) => {
    const g = grams(line)
    let n = 0
    target.forEach((x) => g.has(x) && n++)
    if (n > bestScore) {
      bestScore = n
      best = i
    }
  })
  return best + 1
}

/** 서버(Gemini) 응답을 화면이 쓰는 Scenario로 바꾼다. 형식이 어긋난 항목은 버린다. */
export function buildScenario(
  raw: AiResponse,
  form: { url: string; body: string; history: string },
): Scenario | null {
  const postingLines = form.body.split('\n').map((l) => l.trim()).filter(Boolean)
  const historyLines = form.history.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!Array.isArray(raw.requirements)) return null

  const keep: { raw: RawReq; origIndex: number }[] = []
  ;(raw.requirements as RawReq[]).forEach((r, origIndex) => {
    if (asStr(r?.text) && STATUSES.includes(r?.status as ReqStatus)) keep.push({ raw: r, origIndex })
  })
  if (keep.length === 0) return null

  const requirements: Requirement[] = keep.map(({ raw: r }, i) => {
    const status = r.status as ReqStatus
    const eid = Number(r.evidenceSentenceId)
    const evidence =
      Number.isInteger(eid) && eid >= 0 && eid < historyLines.length ? `이력 ${eid + 1}번째 문장: ${historyLines[eid]}` : ''
    return {
      id: 'r' + (i + 1),
      text: asStr(r.text),
      sourceLine: guessSourceLine(postingLines, asStr(r.text)),
      status,
      ...(status !== 'lacking' && evidence ? { evidence } : {}),
      confidence: asConf(r.confidence),
    }
  })
  const idOfOrig = new Map(keep.map((k, i) => [k.origIndex, requirements[i].id]))

  const suggestions: Suggestion[] = []
  const perItem = new Map<string, number>()
  if (Array.isArray(raw.suggestions)) {
    ;(raw.suggestions as RawSug[]).forEach((s) => {
      const itemId = idOfOrig.get(Number(s?.requirementIndex))
      const src = Number(s?.sourceSentenceId)
      const text = asStr(s?.text)
      if (!itemId || !text || !Number.isInteger(src) || src < 0 || src >= historyLines.length) return
      const req = requirements.find((r) => r.id === itemId)
      if (!req || req.status === 'met') return
      const n = (perItem.get(itemId) ?? 0) + 1
      if (n > 3) return
      perItem.set(itemId, n)
      suggestions.push({ id: `ai-${itemId}-${n}`, itemId, sourceSentenceId: src, confidence: asConf(s?.confidence), text })
    })
  }

  return {
    id: 'ai',
    label: 'AI 분석',
    company: asStr(raw.company) || '지원처',
    jobTitle: asStr(raw.jobTitle) || '지원 직무',
    url: form.url.trim(),
    postingLines,
    historyLines,
    requirements,
    suggestions,
    recheck: {},
  }
}

export class AiError extends Error {}

/** /api/analyze 호출. 실패하면 AiError (화면은 OV-01 실패 팝업으로 이어진다) */
export async function analyzeWithAI(
  form: { url: string; body: string; history: string },
  signal: AbortSignal,
): Promise<Scenario> {
  let res: Response
  try {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ posting: form.body, history: form.history }),
      signal,
    })
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') throw e
    throw new AiError('network')
  }
  if (!res.ok) throw new AiError('status ' + res.status)
  const data = (await res.json().catch(() => null)) as AiResponse | null
  const sc = data ? buildScenario(data, form) : null
  if (!sc) throw new AiError('shape')
  return sc
}
