export type ReqStatus = 'met' | 'lacking' | 'check'
export type Confidence = 'high' | 'low'

export interface Requirement {
  id: string
  text: string
  sourceLine: number
  status: ReqStatus
  evidence?: string
  confidence: Confidence
  custom?: boolean
}

export interface Suggestion {
  id: string
  itemId: string
  text: string
  /** 이력 문장 목록(historyLines)의 인덱스 */
  sourceSentenceId: number
  confidence: Confidence
}

export interface Scenario {
  id: string
  label: string
  company: string
  jobTitle: string
  url: string
  postingLines: string[]
  historyLines: string[]
  requirements: Requirement[]
  suggestions: Suggestion[]
  /** 낮은 확신 항목의 [근거 다시 확인하기] 결과 문구 */
  recheck: Record<string, string>
}

export type SentenceStatus = 'approved' | 'rejected' | 'edited' | 'original'

export interface SavedSentence {
  original: string
  final: string
  status: SentenceStatus
  warned: boolean
}

export interface SavedVersion {
  id: string
  applyTo: string
  jobTitle: string
  savedAt: string
  sentences: SavedSentence[]
  /** 분석 시점 충족 항목 수 / 전체 요구 항목 수 (목록 표시용, 선택) */
  fit?: { met: number; total: number }
}

export interface FormState {
  url: string
  body: string
  history: string
}
