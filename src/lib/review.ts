import type { Requirement, SavedSentence, Scenario, Suggestion } from '../types'
import { checkSuggestion, hasWarning, type RuleResult } from './ruleCheck'

export interface Card {
  itemId: string
  requirementText: string
  /** 수정안이 고치는 원래 이력 문장 */
  original: string
  suggestions: Suggestion[]
}

export type DecisionStatus = 'pending' | 'approved' | 'rejected'

export interface Decision {
  status: DecisionStatus
  /** 선택된 수정안 인덱스. 낮은 확신만 있으면 null(기본값 미채택) */
  selected: number | null
  edited: string | null
  confirmed: boolean
}

export type FinalMode = 'reviewed' | 'original'

/** 부족·확인 필요 항목 중 수정안이 있는 것만 카드로 만든다 (항목당 최대 3개) */
export function buildCards(reqs: readonly Requirement[], scenario: Scenario): Card[] {
  const cards: Card[] = []
  for (const r of reqs) {
    if (r.status === 'met') continue
    const suggestions = scenario.suggestions.filter((s) => s.itemId === r.id).slice(0, 3)
    if (suggestions.length === 0) continue
    cards.push({
      itemId: r.id,
      requirementText: r.text,
      original: scenario.historyLines[suggestions[0].sourceSentenceId] ?? '',
      suggestions,
    })
  }
  return cards
}

export function initialDecision(card: Card): Decision {
  const i = card.suggestions.findIndex((s) => s.confidence === 'high')
  return { status: 'pending', selected: i >= 0 ? i : null, edited: null, confirmed: false }
}

export function currentText(card: Card, d: Decision): string | null {
  if (d.edited !== null) return d.edited
  return d.selected !== null ? card.suggestions[d.selected].text : null
}

export function warningsFor(historyText: string, text: string | null, known: string[]): RuleResult {
  if (text === null) return { numbers: [], companies: [], dates: [], titles: [] }
  return checkSuggestion(historyText, text, { knownCompanies: known })
}

export function canApprove(card: Card, d: Decision, historyText: string, known: string[]): boolean {
  const text = currentText(card, d)
  if (text === null || !text.trim()) return false
  return !hasWarning(warningsFor(historyText, text, known)) || d.confirmed
}

/**
 * 최종본 문장 목록. 이력 줄 순서를 유지하고, 승인(또는 수정 후 승인)한 카드만 해당 문장을 바꾼다.
 * 입력 배열·객체는 바꾸지 않는다(원본 이력 불변, NFR-05).
 */
export function composeFinal(
  historyLines: readonly string[],
  cards: readonly Card[],
  decisions: Readonly<Record<string, Decision>>,
  mode: FinalMode,
  historyText: string,
  known: string[],
): SavedSentence[] {
  const out: SavedSentence[] = historyLines.map((l) => ({ original: l, final: l, status: 'original', warned: false }))
  if (mode === 'original') return out
  for (const card of cards) {
    const d = decisions[card.itemId]
    if (!d) continue
    const idx = out.findIndex((s) => s.original.trim() === card.original.trim())
    if (d.status === 'rejected') {
      if (idx >= 0 && out[idx].status === 'original') out[idx] = { ...out[idx], status: 'rejected' }
      continue
    }
    if (d.status !== 'approved') continue
    const text = currentText(card, d)
    if (text === null) continue
    const warned = hasWarning(warningsFor(historyText, text, known))
    const entry: SavedSentence = {
      original: card.original,
      final: text,
      status: d.edited !== null ? 'edited' : 'approved',
      warned,
    }
    if (idx >= 0) {
      if (out[idx].status === 'approved' || out[idx].status === 'edited') continue
      out[idx] = entry
    } else {
      out.push(entry)
    }
  }
  return out
}
