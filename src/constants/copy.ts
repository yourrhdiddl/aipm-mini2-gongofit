// 화면 문구 단일 출처. openspec/changes/mvp-v1-frontend/spec.md 5절 표(C-xx)를 글자 그대로 옮겼다.
// C-40(P-02a 면책), C-61(P-01 팝업) 등 정책 문구는 docs/policy.md 와 한 글자도 다르면 안 된다
// (src/constants/copy.test.ts 가 policy.md 와 대조한다).
// 컴포넌트는 문구를 직접 쓰지 말고 이 파일에서 import 한다.

export const COPY = {
  // 헤더 / SC-01
  C01: 'Verity',
  C02: '내 지원',
  C03: '+ 새 지원 시작',
  C04: '예시 채우기',
  C05: '분석 시작',
  C06: '오류 체험',
  C10: '공고 주소나 본문을 먼저 넣어 주세요. [예시 채우기]로 바로 체험할 수 있어요.',
  C11: '아직 저장한 지원이 없어요',
  C12: '이름·연락처는 넣지 않아도 돼요',
  C13: '올바른 공고 주소가 아니에요. 본문을 붙여넣어도 돼요.',
  C14: '가입 없이 1회 체험할 수 있어요. 저장하지 않으면 사라져요',
  C14b: '체험은 1회까지예요. 로그인은 1월 v1.5에서 만나요.',

  // SC-02 AI 대기
  C20: '내 이력과 비교하는 중이에요',
  C21: 'AI 수정안 만드는 중',
  C22: '입력 확인 중',
  C23: 'AI 분석 중',
  C24: '결과 정리 중',
  C25: '취소',
  C30: '평소보다 오래 걸려요',

  // SC-03 요구 항목·충족·부족
  C31: { text: '내 이력이 있어야 충족·부족을 볼 수 있어요.', action: '직접 입력하기' },
  C32: {
    text: '자격 요건을 찾지 못했어요. 찾은 항목만 보여 드릴게요. 빠진 항목은 직접 추가해 주세요.',
    action: '항목 추가',
  },
  C33: '근거가 약해서 다시 확인이 필요해요',
  C34: '근거 다시 확인하기',
  C35: (n: number) => `▲ 부족 ${n}개`,
  C36: 'AI 수정안 받기',

  // SC-04 AI 수정안 검토
  C40: 'AI가 바꾼 문장이에요. 사실과 맞는지 확인 후 승인해 주세요',
  C41: '원래 이력에 없는 숫자가 들어갔어요. 확인 후 승인해 주세요.',
  C42: '원래 이력에 없는 회사명이 들어갔어요. 확인 후 승인해 주세요.',
  C43: '원래 이력에 없는 날짜가 들어갔어요. 확인 후 승인해 주세요.',
  C44: '확인했어요',
  C45: { text: '수정안을 모두 거절했어요. 원래 문장으로 저장할게요.', action: '다시 제안받기' },
  C46: '고칠 부분이 없어요',
  C47: {
    approve: '승인',
    reject: '거절',
    edit: '수정',
    original: '원래 보기',
    viewFinal: '최종본 보기',
  },

  // SC-05 최종본·저장
  C50: '저장했어요',
  C51: '저장하지 않으면 사라져요',
  C52: '삭제하면 복구할 수 없어요',
  C53: '저장하지 못했어요. 최종본을 복사해 두세요.',
  C54: '지원처 이름을 입력해 주세요',
  C55: '이 버전 저장',
  C56: '복사되었습니다',

  // 오버레이
  C60: {
    title: '공고 내용을 읽지 못했어요',
    body: '로그인이 필요하거나 이미지로 된 공고라 글을 읽을 수 없었어요.',
    retry: '다시 분석',
    manual: '직접 입력하기',
  },
  C61: {
    title: '수정안을 만들지 못했어요',
    retry: '다시 제안받기',
    saveOriginal: '원래 문장으로 저장',
  },
  C62: {
    title: (n: number) => `아직 확인하지 않은 수정안이 ${n}개 있어요`,
    review: '확인할 문장 보기',
    saveAsIs: '이대로 저장',
  },
} as const

// ---- 아래는 spec.md 5절 표에 없는 보조 문구. 화면 동작에 꼭 필요한 최소한만 둔다. ----
export const EXTRA = {
  // spec.md 6절
  demoNote: '입력한 공고와 이력은 분석을 위해 Google Gemini로 전송돼요. 이름·연락처는 넣지 말아 주세요.',
  storageNote: '저장한 지원은 이 브라우저에만 보관돼요.',
  contactNote: '문의: yourrhdiddl@gmail.com',
  // SC-01 입력 라벨
  urlLabel: '공고 주소(URL)',
  urlPlaceholder: 'https://',
  bodyLabel: '공고 본문 붙여넣기',
  bodyHint: '주소를 읽지 못하면 본문을 붙여넣어 주세요.',
  historyLabel: '내 이력',
  historyHint: '한 줄에 한 문장씩 적어 주세요.',
  savedListTitle: '저장된 지원',
  versionLabel: (n: number) => `버전 ${n}`,
  sentencesCount: (n: number) => `문장 ${n}개`,
  deleteBtn: '삭제',
  deleteConfirmBtn: '삭제하기',
  cancelBtn: '취소',
  viewBtn: '내용 보기',
  hideBtn: '접기',
  closeBtn: '닫기',
  // 오류 체험
  errorToggleHint: '켜면 다음 AI 호출이 한 번 실패해요. 실패하면 자동으로 꺼져요.',
  // 체험 초기화 (시연 안전 수단)
  resetTrial: '체험 초기화',
  resetTrialDone: '체험 횟수를 초기화했어요',
  // 공통 이동
  backHome: '처음으로',
  backToCheck: '← 충족·부족으로',
  backToReview: '← 수정안으로',
  // SC-02
  waitHint: '분석하는 동안 다른 버튼은 잠겨요. 취소하면 입력은 그대로 남아요.',
  // SC-03
  reqSectionTitle: '요구 항목',
  reqCount: (n: number) => `${n}개`,
  sourceLine: (n: number) => `원문 ${n}번째 줄`,
  statusMet: '충족',
  statusLacking: '부족',
  statusCheck: '확인 필요',
  evidencePrefix: '근거',
  noEvidence: '이력에서 근거를 찾지 못했어요',
  editReq: '항목 수정',
  deleteReq: '항목 삭제',
  addReqPlaceholder: '추가할 요구 항목을 적어 주세요',
  addReqSave: '추가',
  saveEdit: '저장',
  rechecking: '이력을 다시 확인하는 중이에요',
  summaryMet: (n: number) => `충족 ${n}개`,
  summaryCheck: (n: number) => `확인 필요 ${n}개`,
  noGapNote: '부족하거나 확인할 항목이 없어요.',
  // SC-04
  reviewTitle: 'AI 수정안 검토',
  originalSentence: '원래 문장',
  suggestionLabel: (n: number) => `수정안 ${n}`,
  selectSuggestionHint: '적용할 수정안을 선택해 주세요',
  statusApproved: '승인함',
  statusRejected: '거절함',
  statusPending: '아직 확인 전',
  editorLabel: '수정안 직접 고치기',
  editorSave: '수정 완료',
  editedTag: '직접 수정함',
  warnBadge: '경고',
  noSuggestionNote: '이 항목은 제안할 수정안이 없어요.',
  // SC-05
  finalTitle: '최종본',
  finalOriginalMode: '원래 문장 그대로 저장해요',
  applyToLabel: '지원처 이름',
  applyToPlaceholder: '예: 한결테크',
  copyBtn: '최종본 복사',
  tagApproved: '승인',
  tagEdited: '수정',
  tagRejected: '거절',
  tagOriginal: '원문',
  savedAt: (s: string) => `저장 ${s}`,
} as const

export type CopyKey = keyof typeof COPY

export const EXTRA2 = {
  customTag: '직접 추가',
  recheckDefault: '다시 확인했지만 이력에서 분명한 근거를 찾지 못했어요. 이력을 직접 확인해 주세요.',
  recheckResult: '다시 확인한 결과',
  addReqBtn: '항목 추가',
} as const

export const EXTRA3 = {
  warnTitle: '원래 이력에 없는 직함이 들어갔어요. 확인 후 승인해 주세요.',
  summaryHead: '핵심 3줄',
  summaryCounts: (met: number, lacking: number, check: number) => `충족 ${met}개 · 부족 ${lacking}개 · 확인 필요 ${check}개예요.`,
  summaryFirst: (t: string) => `가장 먼저 보완할 항목: "${t}"`,
  summaryNone: '가장 먼저 보완할 항목은 없어요.',
  summaryNext: '아래 [AI 수정안 받기]로 수정안을 받아 승인 전에 하나씩 확인해 주세요.',
  summaryDone: '모든 항목이 충족이라 수정안 없이 마무리해도 돼요.',
} as const

// Verity 디자인 개편용 보조 문구 (spec 5절 표 밖)
export const EXTRA4 = {
  steps: ['공고 입력', '충족 체크', '수정안 검토'],
  stepperLabel: '진행 단계',
  tagline: '검증된 문장만 남아요',
  sources: '원티드 · 사람인 · 잡코리아 · 회사 채용 페이지 지원',
  clearUrl: '주소 지우기',
  resumeTitle: '내 이력서',
  resumeFile: '이력_예시.txt',
  resumeEmpty: '아직 입력한 이력이 없어요',
  resumeSentences: (n: number) => `문장 ${n}개`,
  resumeOpen: '이력 입력 열기',
  resumeClose: '이력 입력 접기',
  pickSample: '예시 고르기 (10종)',
  startNote: 'AI(Gemini)가 공고와 이력을 비교해요. 보통 몇 초 걸려요.',
  recentTitle: '최근 분석한 공고',
  fitRate: (met: number, total: number) => `충족 ${met}/${total} · ${total ? Math.round((met / total) * 100) : 0}%`,
  progressLabel: '진행률',
} as const
