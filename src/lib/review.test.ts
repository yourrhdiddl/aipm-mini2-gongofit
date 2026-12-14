import { describe, expect, it } from 'vitest'
import { KNOWN_COMPANIES, SCENARIOS } from '../data/scenarios'
import { buildCards, canApprove, composeFinal, initialDecision, type Decision } from './review'

const sc = SCENARIOS[0]
const history = sc.historyLines
const historyText = history.join('\n')
const cards = buildCards(sc.requirements, sc)
const d = (over: Partial<Decision> = {}): Decision => ({ status: 'pending', selected: 0, edited: null, confirmed: false, ...over })

describe('수정안 카드·최종본 구성', () => {
  it('부족 항목마다 카드가 있고 수정안은 최대 3개다', () => {
    expect(cards.map((c) => c.itemId)).toEqual(['r5', 'r6'])
    cards.forEach((c) => expect(c.suggestions.length).toBeLessThanOrEqual(3))
  })

  it('낮은 확신 수정안만 있으면 기본값 미채택(selected null)', () => {
    const c = { ...cards[0], suggestions: [{ ...cards[0].suggestions[0], confidence: 'low' as const }] }
    expect(initialDecision(c).selected).toBeNull()
    expect(initialDecision(cards[0]).selected).toBe(0)
  })

  it('승인 전에는 최종본이 원문 그대로다 (AC-06)', () => {
    const decisions = { r5: d(), r6: d() }
    const f = composeFinal(history, cards, decisions, 'reviewed', historyText, KNOWN_COMPANIES)
    expect(f.map((s) => s.final)).toEqual(history)
    expect(f.every((s) => s.status === 'original')).toBe(true)
  })

  it('승인한 카드만 반영하고 거절은 원문을 유지한다', () => {
    const decisions = { r5: d({ status: 'approved' }), r6: d({ status: 'rejected' }) }
    const f = composeFinal(history, cards, decisions, 'reviewed', historyText, KNOWN_COMPANIES)
    expect(f[1].status).toBe('approved')
    expect(f[1].final).toBe(cards[0].suggestions[0].text)
    expect(f[3].final).toBe(history[3])
    expect(f[3].status).toBe('rejected')
  })

  it('직접 수정 후 승인하면 edited 로 기록하고 경고 여부를 남긴다', () => {
    const decisions = { r5: d({ status: 'approved', edited: '전환율을 99% 높였습니다.' }) }
    const f = composeFinal(history, cards, decisions, 'reviewed', historyText, KNOWN_COMPANIES)
    const s = f.find((x) => x.status === 'edited')!
    expect(s.warned).toBe(true)
  })

  it('원래 문장 모드는 승인 내용이 있어도 전부 원문이다 (OV-02, C-45)', () => {
    const decisions = { r5: d({ status: 'approved' }), r6: d({ status: 'approved' }) }
    const f = composeFinal(history, cards, decisions, 'original', historyText, KNOWN_COMPANIES)
    expect(f.map((s) => s.final)).toEqual(history)
  })

  it('원본 이력을 바꾸지 않는다 (불변 입력으로도 동작)', () => {
    const frozenHistory = Object.freeze([...history])
    const frozenDecisions = Object.freeze({ r5: Object.freeze(d({ status: 'approved' })) })
    const before = JSON.stringify(frozenHistory)
    composeFinal(frozenHistory, cards, frozenDecisions, 'reviewed', historyText, KNOWN_COMPANIES)
    expect(JSON.stringify(frozenHistory)).toBe(before)
    expect(sc.historyLines).toEqual(history)
  })

  it('경고가 있는 수정안은 확인 체크 전에는 승인할 수 없다 (AC-09)', () => {
    const warned = d({ selected: 1 }) // r5-b: 18%
    expect(canApprove(cards[0], warned, historyText, KNOWN_COMPANIES)).toBe(false)
    expect(canApprove(cards[0], { ...warned, confirmed: true }, historyText, KNOWN_COMPANIES)).toBe(true)
    expect(canApprove(cards[0], d({ selected: 0 }), historyText, KNOWN_COMPANIES)).toBe(true)
    expect(canApprove(cards[0], d({ selected: null }), historyText, KNOWN_COMPANIES)).toBe(false)
  })
})
