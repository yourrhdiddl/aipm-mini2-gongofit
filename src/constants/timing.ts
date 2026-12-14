// P-01: 20초 초과 토스트, 60초 초과 팝업. Mock은 2.5초에 끝나므로 두 값은 자연 발생하지 않고
// [오류 체험]이 대신 재현한다. 타이머 로직은 lib/waitTimer.ts 에서 이 상수로 동작한다.
export const SLOW_TOAST_MS = 20000
export const TIMEOUT_MS = 60000

// Mock AI 대기 시간(2.5초)과 3단계 문구 간격(약 0.8초)
export const MOCK_WAIT_MS = 2500
export const STEP_INTERVAL_MS = 800

// [근거 다시 확인하기] 처리 시간
export const RECHECK_MS = 1200
// 일반 토스트 표시 시간
export const TOAST_MS = 3000
