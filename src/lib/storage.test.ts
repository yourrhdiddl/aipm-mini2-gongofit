import { describe, expect, it } from 'vitest'
import { deleteVersion, isTrialBlocked, loadVersions, markTrialUsed, resetTrial, saveVersion, type StorageLike } from './storage'

function fake(): StorageLike {
  const m = new Map<string, string>()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }
}
const version = { id: 'v1', applyTo: '한결테크', jobTitle: '서비스 기획자', savedAt: new Date().toISOString(), sentences: [] }

describe('체험 제한·버전 저장 (localStorage)', () => {
  it('예시 채우기→분석→결과→저장 후: 일반 분석은 막히고 오류 체험은 막히지 않는다 (P-04)', () => {
    const st = fake()
    expect(isTrialBlocked(false, st)).toBe(false) // 처음 방문
    markTrialUsed(st) // SC-03 결과 도달
    expect(saveVersion(version, st)).toBe(true) // 승인 후 저장
    expect(isTrialBlocked(false, st)).toBe(true) // OV-04
    expect(isTrialBlocked(true, st)).toBe(false) // 오류 체험 → OV-01/OV-02로 진행
  })

  it('체험 초기화 후에는 다시 분석할 수 있다', () => {
    const st = fake()
    markTrialUsed(st)
    resetTrial(st)
    expect(isTrialBlocked(false, st)).toBe(false)
  })

  it('버전 저장·삭제, 저장소 오류는 실패로 돌려준다', () => {
    const st = fake()
    saveVersion(version, st)
    expect(loadVersions(st)).toEqual({ ok: true, versions: [version] })
    deleteVersion('v1', st)
    expect(loadVersions(st)).toEqual({ ok: true, versions: [] })
    const broken: StorageLike = { getItem: () => null, setItem: () => { throw new Error('quota') }, removeItem: () => {} }
    expect(saveVersion(version, broken)).toBe(false)
    expect(saveVersion(version, null)).toBe(false)
  })
})
