import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COPY } from './copy'

const policy = readFileSync(new URL('../../docs/policy.md', import.meta.url), 'utf8')
const spec = readFileSync(new URL('../../openspec/changes/mvp-v1-frontend/spec.md', import.meta.url), 'utf8')

describe('화면 문구가 정책서·스펙과 글자까지 같다', () => {
  const policyTexts: [string, string][] = [
    ['C-40 면책(P-02a)', COPY.C40],
    ['C-30 토스트', COPY.C30],
    ['C-61 팝업 제목', COPY.C61.title],
    ['C-61 [다시 제안받기]', `[${COPY.C61.retry}]`],
    ['C-61 [원래 문장으로 저장]', `[${COPY.C61.saveOriginal}]`],
    ['C-33 낮은 확신', COPY.C33],
    ['C-34 버튼', `[${COPY.C34}]`],
    ['C-41 숫자 경고', COPY.C41],
    ['C-60 제목', COPY.C60.title],
    ['C-60 본문', COPY.C60.body],
    ['C-60 [다시 분석]', `[${COPY.C60.retry}]`],
    ['C-60 [직접 입력하기]', `[${COPY.C60.manual}]`],
    ['C-51 체험 안내', COPY.C51],
    ['C-52 삭제 확인', COPY.C52],
    ['C-14b 체험 초과(P-04)', COPY.C14b],
  ]
  it.each(policyTexts)('policy.md: %s', (_n, text) => {
    expect(policy).toContain(text)
  })

  const specTexts: [string, string][] = [
    ['C-40', COPY.C40],
    ['C-42', COPY.C42],
    ['C-43', COPY.C43],
    ['C-10', COPY.C10],
    ['C-13', COPY.C13],
    ['C-14', COPY.C14],
    ['C-32', COPY.C32.text],
    ['C-45', COPY.C45.text],
    ['C-53', COPY.C53],
    ['C-54', COPY.C54],
    ['C-56', COPY.C56],
  ]
  it.each(specTexts)('spec.md 5절: %s', (_n, text) => {
    expect(spec).toContain(text)
  })
})
