import { describe, expect, it } from 'vitest'
import { PRESETS } from './presets'

describe('예시 프리셋 10종', () => {
  it('정확히 10종이고 id·이름·주소가 겹치지 않는다', () => {
    expect(PRESETS).toHaveLength(10)
    for (const key of ['id', 'label', 'url'] as const) {
      expect(new Set(PRESETS.map((p) => p[key])).size).toBe(10)
    }
  })
  it('공고 8줄 이상, 이력 4줄 이상이고 빈 줄이 없다', () => {
    for (const p of PRESETS) {
      expect(p.posting.length, p.label).toBeGreaterThanOrEqual(8)
      expect(p.history.length, p.label).toBeGreaterThanOrEqual(4)
      expect([...p.posting, ...p.history].every((l) => l.trim().length > 0), p.label).toBe(true)
    }
  })
  it('공고 첫 줄에 (가상) 표기가 있어 실제 기업과 혼동되지 않는다', () => {
    for (const p of PRESETS) expect(p.posting[0], p.label).toContain('(가상)')
  })
  it('주소는 example.com 도메인이다', () => {
    for (const p of PRESETS) expect(p.url, p.label).toMatch(/^https:\/\/example\.com\//)
  })
})
