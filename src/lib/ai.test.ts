import { describe, expect, it } from 'vitest'
import { buildScenario, guessSourceLine } from './ai'

const form = {
  url: '',
  body: '회사A | 기획자\n- 서비스 기획 경력 3년 이상\n- A/B 테스트 설계 경험',
  history: '서비스 기획자로 3년 근무했습니다.\n사용자 인터뷰 12건을 진행했습니다.',
}

describe('buildScenario', () => {
  it('정상 응답을 화면용 시나리오로 바꾼다', () => {
    const sc = buildScenario(
      {
        company: '회사A',
        jobTitle: '기획자',
        requirements: [
          { text: '서비스 기획 경력 3년 이상', status: 'met', evidenceSentenceId: 0, confidence: 'high' },
          { text: 'A/B 테스트 설계 경험', status: 'lacking', confidence: 'high' },
        ],
        suggestions: [{ requirementIndex: 1, sourceSentenceId: 1, text: '사용자 인터뷰 12건을 바탕으로 개선안을 검증했습니다.', confidence: 'low' }],
      },
      form,
    )
    expect(sc).not.toBeNull()
    expect(sc!.requirements.map((r) => r.id)).toEqual(['r1', 'r2'])
    expect(sc!.requirements[0].evidence).toBe('이력 1번째 문장: 서비스 기획자로 3년 근무했습니다.')
    expect(sc!.requirements[1].evidence).toBeUndefined()
    expect(sc!.suggestions).toHaveLength(1)
    expect(sc!.suggestions[0]).toMatchObject({ itemId: 'r2', sourceSentenceId: 1, confidence: 'low' })
  })
  it('요구 항목이 없거나 형식이 틀리면 null', () => {
    expect(buildScenario({}, form)).toBeNull()
    expect(buildScenario({ requirements: [{ text: '', status: 'met' }] }, form)).toBeNull()
    expect(buildScenario({ requirements: [{ text: 'x', status: 'unknown' }] }, form)).toBeNull()
  })
  it('범위를 벗어난 이력 번호·충족 항목의 수정안·빈 문장은 버린다', () => {
    const sc = buildScenario(
      {
        requirements: [
          { text: '서비스 기획 경력 3년 이상', status: 'met', confidence: 'high' },
          { text: 'A/B 테스트 설계 경험', status: 'lacking', confidence: 'high' },
        ],
        suggestions: [
          { requirementIndex: 1, sourceSentenceId: 9, text: '범위 밖', confidence: 'high' },
          { requirementIndex: 0, sourceSentenceId: 0, text: '충족 항목', confidence: 'high' },
          { requirementIndex: 1, sourceSentenceId: 0, text: '  ', confidence: 'high' },
          { requirementIndex: 1, sourceSentenceId: 0, text: '정상 수정안입니다.', confidence: 'high' },
        ],
      },
      form,
    )
    expect(sc!.suggestions.map((s) => s.text)).toEqual(['정상 수정안입니다.'])
  })
  it('항목당 수정안은 3개까지만 둔다', () => {
    const sc = buildScenario(
      {
        requirements: [{ text: 'A/B 테스트 설계 경험', status: 'lacking', confidence: 'high' }],
        suggestions: [0, 1, 2, 3, 4].map((i) => ({ requirementIndex: 0, sourceSentenceId: 0, text: '수정안 ' + i, confidence: 'high' })),
      },
      form,
    )
    expect(sc!.suggestions).toHaveLength(3)
  })
  it('이력·공고 줄은 빈 줄을 뺀다', () => {
    const sc = buildScenario({ requirements: [{ text: '서비스 기획', status: 'check', confidence: 'low' }] }, { ...form, body: '\n줄1\n\n줄2\n' })
    expect(sc!.postingLines).toEqual(['줄1', '줄2'])
  })
})

describe('guessSourceLine', () => {
  it('글자가 가장 많이 겹치는 공고 줄의 번호를 돌려준다', () => {
    expect(guessSourceLine(['회사A | 기획자', '- 서비스 기획 경력 3년 이상', '- A/B 테스트 설계 경험'], 'A/B 테스트 설계 경험')).toBe(3)
  })
})
