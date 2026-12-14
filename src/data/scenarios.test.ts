import { describe, expect, it } from 'vitest'
import { KNOWN_COMPANIES, SCENARIOS, matchScenario } from './scenarios'
import { checkSuggestion, hasWarning } from '../lib/ruleCheck'

const warnOf = (si: number, id: string) => {
  const sc = SCENARIOS[si]
  const s = sc.suggestions.find((x) => x.id === id)!
  return checkSuggestion(sc.historyLines.join('\n'), s.text, { knownCompanies: KNOWN_COMPANIES })
}

describe('Mock 시나리오 3종', () => {
  it('구조 조건(요구 4~6, 충족 2+, 부족 1+, 이력 5+, 수정안 항목당 ≤3)', () => {
    expect(SCENARIOS).toHaveLength(3)
    for (const sc of SCENARIOS) {
      expect(sc.requirements.length).toBeGreaterThanOrEqual(4)
      expect(sc.requirements.length).toBeLessThanOrEqual(6)
      expect(sc.requirements.filter((r) => r.status === 'met').length).toBeGreaterThanOrEqual(2)
      expect(sc.requirements.filter((r) => r.status === 'lacking').length).toBeGreaterThanOrEqual(1)
      expect(sc.historyLines.length).toBeGreaterThanOrEqual(5)
      for (const r of sc.requirements) {
        const line = sc.postingLines[r.sourceLine - 1]
        expect(line, `${sc.id}/${r.id} 원문 줄`).toContain(r.text)
        const n = sc.suggestions.filter((s) => s.itemId === r.id).length
        expect(n).toBeLessThanOrEqual(3)
        if (r.status !== 'met') expect(n).toBeGreaterThanOrEqual(1)
      }
      for (const s of sc.suggestions) expect(sc.historyLines[s.sourceSentenceId]).toBeTruthy()
    }
  })

  it('시나리오 2에는 낮은 확신 항목이 있다', () => {
    expect(SCENARIOS[1].requirements.some((r) => r.confidence === 'low' && r.status === 'check')).toBe(true)
  })

  it('시연용 경고: 시나리오 1 숫자(C-41), 시나리오 3 회사명·날짜(C-42·C-43)', () => {
    expect(warnOf(0, 's1-r5-b').numbers).toEqual(['18%'])
    expect(warnOf(2, 's3-r6-b').companies).toEqual(['루미디자인'])
    expect(warnOf(2, 's3-r6-c').dates).toEqual(['2023년3월'])
  })

  it('경고 없는 수정안은 오경고가 없다', () => {
    for (const [si, id] of [[0, 's1-r5-a'], [0, 's1-r6-a'], [1, 's2-r4-a'], [2, 's3-r6-a']] as const)
      expect(hasWarning(warnOf(si, id)), id).toBe(false)
  })

  it('예시가 아닌 임의 입력은 시나리오 1로 연결된다', () => {
    expect(matchScenario('https://x.example.org/a', '아무 본문').id).toBe('s1')
    expect(matchScenario(SCENARIOS[2].url, '').id).toBe('s3')
    expect(matchScenario('', SCENARIOS[1].postingLines.join('\n')).id).toBe('s2')
  })
})
