import { describe, expect, it } from 'vitest'
import { checkSuggestion, hasWarning, type RuleResult } from './ruleCheck'

const ORIGINAL = [
  '다온커머스에서 서비스 기획자로 3년간 근무하며 결제 흐름을 개선했습니다.',
  '사용자 인터뷰 12건을 진행했고 매출 1,200만원 규모의 캠페인을 운영했습니다.',
  '2023년 4월에 간편결제를 출시했습니다.',
  '팀원 6명과 주 1회 회의를 했고 전환율은 3.5% 수준이었습니다.',
].join(' ')

const KNOWN = ['다온커머스', '한결테크']
type Group = '정상' | '숫자' | '날짜' | '회사명' | '형식 변형'
interface Case {
  id: string
  group: Group
  suggestion: string
  /** 경고되어야 하는 케이스의 기대 결과. 없으면 경고가 없어야 한다. */
  warn?: Partial<RuleResult>
  original?: string
}

const CASES: Case[] = [
  // 정상 10 (경고 없음)
  { id: 'N01', group: '정상', suggestion: ORIGINAL },
  { id: 'N02', group: '정상', suggestion: '다온커머스에서 서비스 기획자로 근무하며 결제 흐름을 사용자 관점에서 개선했습니다.' },
  { id: 'N03', group: '정상', suggestion: '서비스 기획자로 3년간 근무하며 결제 흐름을 개선했습니다.' },
  { id: 'N04', group: '정상', suggestion: '사용자 인터뷰 12건을 진행하고 결과를 정리했습니다.' },
  { id: 'N05', group: '정상', suggestion: '팀원 6명과 주 1회 회의를 하며 일정을 조율했습니다.' },
  { id: 'N06', group: '정상', suggestion: '2023년 4월에 간편결제를 출시하고 운영 지표를 점검했습니다.' },
  { id: 'N07', group: '정상', suggestion: '간편결제를 4월에 출시했습니다.' },
  { id: 'N08', group: '정상', suggestion: '2023년 간편결제 출시를 이끌었습니다.' },
  { id: 'N09', group: '정상', suggestion: '다온커머스의 결제 흐름 개선을 맡았습니다.' },
  { id: 'N10', group: '정상', suggestion: 'A/B 테스트로 결제 화면의 개선 효과를 검증했습니다.' },
  // 숫자 신규 5
  { id: 'M01', group: '숫자', suggestion: '결제 전환율을 18% 높였습니다.', warn: { numbers: ['18%'] } },
  { id: 'M02', group: '숫자', suggestion: '팀원 7명과 주 1회 회의를 했습니다.', warn: { numbers: ['7명'] } },
  { id: 'M03', group: '숫자', suggestion: '사용자 인터뷰 15건을 진행했습니다.', warn: { numbers: ['15건'] } },
  { id: 'M04', group: '숫자', suggestion: '서비스 기획자로 3개월간 근무했습니다.', warn: { numbers: ['3개월'] } },
  { id: 'M05', group: '숫자', suggestion: '매출 5,000만원 규모의 캠페인을 운영했습니다.', warn: { numbers: ['5000만원'] } },
  // 날짜 신규 5
  { id: 'D01', group: '날짜', suggestion: '2024년 1월에 간편결제를 개편했습니다.', warn: { dates: ['2024년1월'] } },
  { id: 'D02', group: '날짜', suggestion: '2023년 5월에 간편결제를 출시했습니다.', warn: { dates: ['2023년5월'] } },
  { id: 'D03', group: '날짜', suggestion: '2021.03 프로젝트에 참여했습니다.', warn: { dates: ['2021.03'] } },
  { id: 'D04', group: '날짜', suggestion: '2024-02-15 정식 오픈을 이끌었습니다.', warn: { dates: ['2024-02-15'] } },
  { id: 'D05', group: '날짜', suggestion: '9월에 개편안을 출시했습니다.', warn: { dates: ['9월'] } },
  // 회사명 신규 5
  { id: 'C01', group: '회사명', suggestion: '(주)루미디자인에서 결제 흐름을 개선했습니다.', warn: { companies: ['루미디자인'] } },
  { id: 'C02', group: '회사명', suggestion: '㈜새봄랩 협업으로 결제 흐름을 개선했습니다.', warn: { companies: ['새봄랩'] } },
  { id: 'C03', group: '회사명', suggestion: '주식회사 바다소프트와 결제 흐름을 개선했습니다.', warn: { companies: ['바다소프트'] } },
  { id: 'C04', group: '회사명', suggestion: '한결테크에서 서비스 기획을 맡았습니다.', warn: { companies: ['한결테크'] } },
  { id: 'C05', group: '회사명', suggestion: 'Acme Corp. 와 결제 흐름을 개선했습니다.', warn: { companies: ['Acme'] } },
  // 형식 변형 5 (공백·콤마·단위)
  { id: 'F01', group: '형식 변형', suggestion: '매출 1200만 원 규모의 캠페인을 운영했습니다.' },
  { id: 'F02', group: '형식 변형', suggestion: '매출 1,200 만원 규모입니다.', original: '매출 1200만원 규모의 캠페인' },
  { id: 'F03', group: '형식 변형', suggestion: '서비스 기획자로 3 년간 근무했습니다.' },
  { id: 'F04', group: '형식 변형', suggestion: '2023. 04 출시를 맡았습니다.' },
  { id: 'F05', group: '형식 변형', suggestion: '매출 1,300만원 규모의 캠페인을 운영했습니다.', warn: { numbers: ['1300만원'] } },
]

const run = (c: Case) => checkSuggestion(c.original ?? ORIGINAL, c.suggestion, { knownCompanies: KNOWN })

describe('규칙 대조 checkSuggestion', () => {
  it('케이스는 20~30건이다', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(20)
    expect(CASES.length).toBeLessThanOrEqual(30)
  })

  it.each(CASES.map((c) => [c.id, c.group, c] as const))('%s (%s)', (_id, _g, c) => {
    const r = run(c)
    if (!c.warn) {
      expect(r).toEqual({ numbers: [], companies: [], dates: [], titles: [] })
    } else {
      expect(hasWarning(r)).toBe(true)
      expect(r.numbers).toEqual(c.warn.numbers ?? [])
      expect(r.companies).toEqual(c.warn.companies ?? [])
      expect(r.dates).toEqual(c.warn.dates ?? [])
    }
  })

  it('경고되어야 하는 케이스 중 미경고는 0건이다', () => {
    const shouldWarn = CASES.filter((c) => c.warn)
    expect(shouldWarn.length).toBeGreaterThanOrEqual(15)
    const missed = shouldWarn.filter((c) => !hasWarning(run(c))).map((c) => c.id)
    expect(missed).toEqual([])
  })

  it('경고 없어야 하는 케이스 중 오경고는 0건이다', () => {
    const falseAlarms = CASES.filter((c) => !c.warn && hasWarning(run(c))).map((c) => c.id)
    expect(falseAlarms).toEqual([])
  })

  it('입력 문자열을 바꾸지 않는다(원본 이력 불변)', () => {
    const o = ORIGINAL
    const s = '결제 전환율을 18% 높였습니다.'
    checkSuggestion(o, s)
    expect(o).toBe(ORIGINAL)
    expect(s).toBe('결제 전환율을 18% 높였습니다.')
  })
})

// ---- 보강: 한글 수사 · 직함 · 표지 없는 회사명 (허점 재현 + 오탐 회귀) ----
interface Case2 {
  id: string
  original: string
  suggestion: string
  warn?: Partial<RuleResult>
}
const ORIG2 = '다온커머스에서 서비스 기획자로 근무하며 팀원 5명과 협업했고 Java와 Redis, Spring Boot를 사용했습니다. A사 프로젝트도 맡았습니다.'
const CASES2: Case2[] = [
  // 한글 수사
  { id: 'K01', original: ORIG2, suggestion: '팀원 다섯 명과 협업했습니다.' },
  { id: 'K02', original: ORIG2, suggestion: '팀원 일곱 명과 협업했습니다.', warn: { numbers: ['7명'] } },
  { id: 'K03', original: ORIG2, suggestion: '프로젝트를 세 번 출시했습니다.', warn: { numbers: ['3번'] } },
  { id: 'K04', original: '서비스 기획자로 3년 근무했습니다.', suggestion: '서비스 기획자로 삼 년 근무했습니다.' },
  { id: 'K05', original: '서비스 기획자로 근무했습니다.', suggestion: '서비스 기획자로 십 년 근무했습니다.', warn: { numbers: ['10년'] } },
  { id: 'K06', original: '인터뷰를 6건 진행했습니다.', suggestion: '인터뷰를 여섯 건 진행했습니다.' },
  // 직함
  { id: 'T01', original: ORIG2, suggestion: '다온커머스에서 서비스 기획팀장으로 근무했습니다.', warn: { titles: ['팀장'] } },
  { id: 'T02', original: ORIG2, suggestion: '다온커머스에서 CTO 직속으로 근무했습니다.', warn: { titles: ['CTO'] } },
  { id: 'T03', original: ORIG2, suggestion: '다온커머스에서 수석 기획자로 근무했습니다.', warn: { titles: ['수석'] } },
  { id: 'T04', original: '팀장으로 5명을 이끌었습니다.', suggestion: '팀장으로 5명을 이끌며 일정을 조율했습니다.' },
  // 표지 없는 회사명
  { id: 'P01', original: ORIG2, suggestion: '네이버에서 서비스 기획자로 근무했습니다.', warn: { companies: ['네이버'] } },
  { id: 'P02', original: ORIG2, suggestion: 'Google에서 프로젝트를 맡았습니다.', warn: { companies: ['Google'] } },
  { id: 'P03', original: 'Acme에서 일했습니다.', suggestion: 'Globex에서 일했습니다.', warn: { companies: ['Globex'] } },
  { id: 'P04', original: ORIG2, suggestion: 'B사 프로젝트를 맡았습니다.', warn: { companies: ['B사'] } },
  { id: 'P05', original: ORIG2, suggestion: '새싹컴퍼니에서 협업했습니다.', warn: { companies: ['새싹컴퍼니'] } },
  { id: 'P06', original: ORIG2, suggestion: '카카오 출신 개발자와 협업했습니다.', warn: { companies: ['카카오'] } },
  // 오탐 회귀: 정상 문장
  { id: 'R01', original: ORIG2, suggestion: 'Java와 Redis, Spring Boot를 사용해 서비스를 개발했습니다.' },
  { id: 'R02', original: ORIG2, suggestion: 'A사 프로젝트를 맡아 UI 개선안을 정리했습니다.' },
  { id: 'R03', original: ORIG2, suggestion: '이커머스 서비스의 SQL 지표를 점검했습니다.' },
  { id: 'R04', original: ORIG2, suggestion: '에듀테크 서비스에서 A/B 테스트를 설계했습니다.' },
  { id: 'R05', original: ORIG2, suggestion: '출시까지 리드한 경험이 있고 대표적인 사례를 정리했습니다.' },
  { id: 'R06', original: ORIG2, suggestion: '메타데이터를 정리하며 책임감 있게 협업했습니다.' },
  { id: 'R07', original: ORIG2, suggestion: 'KPI와 API 문서를 정리했습니다.' },
  { id: 'R08', original: ORIG2, suggestion: '한 번 더 검토하고 한 가지 개선안을 제안했습니다.' },
  { id: 'R09', original: ORIG2, suggestion: '다온커머스에서 서비스 기획자로 근무하며 팀원 5명과 협업했습니다.' },
  { id: 'R10', original: ORIG2, suggestion: '이 문장은 숫자와 고유명사가 없습니다.' },
]
const run2 = (c: Case2) => checkSuggestion(c.original, c.suggestion, { knownCompanies: KNOWN })

describe('규칙 대조 보강(한글 수사·직함·표지 없는 회사명)', () => {
  it.each(CASES2.map((c) => [c.id, c] as const))('%s', (_id, c) => {
    const r = run2(c)
    expect({ numbers: r.numbers, companies: r.companies, dates: r.dates, titles: r.titles }).toEqual({
      numbers: c.warn?.numbers ?? [],
      companies: c.warn?.companies ?? [],
      dates: c.warn?.dates ?? [],
      titles: c.warn?.titles ?? [],
    })
  })

  it('보강 케이스에서도 미경고 0건·정상 문장 오경고 0건', () => {
    expect(CASES2.filter((c) => c.warn && !hasWarning(run2(c))).map((c) => c.id)).toEqual([])
    expect(CASES2.filter((c) => !c.warn && hasWarning(run2(c))).map((c) => c.id)).toEqual([])
  })
})
