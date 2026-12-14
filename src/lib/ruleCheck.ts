// 규칙 대조 (US-05, P-01 AI 오답): AI가 아니라 순수 함수로 수정안의 숫자·회사명·날짜를
// 이력 원문과 비교한다. 원문에 없는 토큰 목록을 돌려주며, 비어 있지 않으면 경고한다.
// 한계: 한글 수사("세 명"), 의미 왜곡, 회사 표지(㈜·주식회사·사전) 없는 회사명은 잡지 못한다.

export interface RuleResult {
  numbers: string[]
  companies: string[]
  dates: string[]
  /** 원문에 없는 직함 (팀장·CTO 등) */
  titles: string[]
}

export interface RuleOptions {
  /** 회사명 사전. 이력에 없으면 공고 회사명이어도 경고한다 */
  knownCompanies?: string[]
}

export function hasWarning(r: RuleResult): boolean {
  return r.numbers.length > 0 || r.companies.length > 0 || r.dates.length > 0 || r.titles.length > 0
}

// ---------- 날짜 ----------
interface DateTok {
  y?: number
  m?: number
  d?: number
  raw: string
}

const validMonth = (m: number) => m >= 1 && m <= 12
const validDay = (d: number) => d >= 1 && d <= 31
const validYear = (y: number) => y >= 1900 && y <= 2100

const DATE_RE = new RegExp(
  [
    '(?<![\\d.])(\\d{4})\\s*[.\\-/]\\s*(\\d{1,2})\\s*[.\\-/]\\s*(\\d{1,2})(?!\\d)', // 1 YYYY-MM-DD
    '(?<!\\d)(\\d{4})\\s*년\\s*(\\d{1,2})\\s*월\\s*(\\d{1,2})\\s*일', // 2
    '(?<!\\d)(\\d{4})\\s*년\\s*(\\d{1,2})\\s*월', // 3
    '(?<![\\d.])(\\d{4})\\s*[.\\-/]\\s*(\\d{1,2})(?!\\d)(?!\\s*[%명원건개])', // 4 YYYY.MM
    '(?<!\\d)(\\d{4})\\s*년', // 5
    '(?<!\\d)(\\d{1,2})\\s*월\\s*(\\d{1,2})\\s*일', // 6
    '(?<!\\d)(\\d{1,2})\\s*월', // 7
    '(?<![\\d/])(\\d{1,2})\\s*/\\s*(\\d{1,2})(?![\\d/])', // 8 M/D
  ].join('|'),
  'g',
)

function extractDates(text: string): { dates: DateTok[]; rest: string } {
  const dates: DateTok[] = []
  const rest = text.replace(DATE_RE, (raw, ...g: (string | undefined)[]) => {
    const n = (i: number) => (g[i] !== undefined ? Number(g[i]) : undefined)
    let tok: DateTok | null = null
    if (g[0] !== undefined) {
      const [y, m, d] = [n(0)!, n(1)!, n(2)!]
      if (validYear(y) && validMonth(m) && validDay(d)) tok = { y, m, d, raw }
    } else if (g[3] !== undefined) {
      const [y, m, d] = [n(3)!, n(4)!, n(5)!]
      if (validYear(y) && validMonth(m) && validDay(d)) tok = { y, m, d, raw }
    } else if (g[6] !== undefined) {
      const [y, m] = [n(6)!, n(7)!]
      if (validYear(y) && validMonth(m)) tok = { y, m, raw }
    } else if (g[8] !== undefined) {
      const [y, m] = [n(8)!, n(9)!]
      if (validYear(y) && validMonth(m)) tok = { y, m, raw }
    } else if (g[10] !== undefined) {
      const y = n(10)!
      if (validYear(y)) tok = { y, raw }
    } else if (g[11] !== undefined) {
      const [m, d] = [n(11)!, n(12)!]
      if (validMonth(m) && validDay(d)) tok = { m, d, raw }
    } else if (g[13] !== undefined) {
      const m = n(13)!
      if (validMonth(m)) tok = { m, raw }
    } else if (g[14] !== undefined) {
      const [m, d] = [n(14)!, n(15)!]
      if (validMonth(m) && validDay(d)) tok = { m, d, raw }
    }
    if (!tok) return raw
    dates.push(tok)
    return ' '
  })
  return { dates, rest }
}

function dateCovered(t: DateTok, pool: DateTok[]): boolean {
  return pool.some(
    (o) =>
      (t.y === undefined || t.y === o.y) &&
      (t.m === undefined || t.m === o.m) &&
      (t.d === undefined || t.d === o.d),
  )
}

// ---------- 숫자 ----------
interface NumTok {
  value: string
  unit: string
}

const UNIT =
  '만\\s?원|억\\s?원|천\\s?원|개월|퍼센트|시간|가지|단계|페이지|%|명|원|건|개|년|배|만|억|천|주|일|회|점|위|분|초|세|곳|번|종|팀'
const NUM_RE = new RegExp(
  `(?<![\\d.])(\\d{1,3}(?:,\\d{3})+|\\d+)(\\.\\d+)?(?:(${UNIT})|\\s+(${UNIT})(?![가-힣]))?`,
  'g',
)

function extractNumbers(text: string): NumTok[] {
  const out: NumTok[] = []
  for (const m of text.matchAll(NUM_RE)) {
    const intPart = m[1].replace(/,/g, '')
    const value = String(Number(intPart + (m[2] ?? '')))
    let unit = (m[3] ?? m[4] ?? '').replace(/\s/g, '')
    if (unit === '퍼센트') unit = '%'
    out.push({ value, unit })
  }
  return out
}

// 한글 수사: "다섯 명", "세 번", "삼 년" 등을 숫자 토큰으로 바꿔 비교한다
const NATIVE: Record<string, number> = { 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 스무: 20, 스물: 20 }
const NATIVE_UNIT: Record<string, string> = { 명: '명', 번: '번', 개: '개', 건: '건', 가지: '가지', 곳: '곳', 배: '배', 달: '개월', 주: '주', 시간: '시간' }
const NATIVE_RE = /(?<![가-힣])(두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|스물)\s*(명|번|개|건|가지|곳|배|달|주|시간)(?![가-힣]*(?:째))/g
const SINO_DIGIT: Record<string, number> = { 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }
const SINO_RE = /(?<![가-힣])([이삼사오육칠팔구]?백)?([이삼사오육칠팔구]?십)?([삼사오육칠팔구])?\s*(명|건|개월|개|년|배|회|곳)/g

function sinoValue(h?: string, t?: string, o?: string): number {
  const part = (x: string | undefined, unit: number) => (x ? (x.length === 1 ? 1 : SINO_DIGIT[x[0]]) * unit : 0)
  return part(h, 100) + part(t, 10) + (o ? SINO_DIGIT[o] : 0)
}

function extractKoreanNumbers(text: string): NumTok[] {
  const out: NumTok[] = []
  for (const m of text.matchAll(NATIVE_RE)) out.push({ value: String(NATIVE[m[1]]), unit: NATIVE_UNIT[m[2]] })
  if (/(^|[^가-힣])한\s*명/.test(text)) out.push({ value: '1', unit: '명' })
  for (const m of text.matchAll(SINO_RE)) {
    if (!m[1] && !m[2] && !m[3]) continue
    const v = sinoValue(m[1], m[2], m[3])
    if (v > 0) out.push({ value: String(v), unit: m[4] })
  }
  return out
}

// ---------- 직함 ----------
const TITLES_KO = ['팀장', '파트장', '본부장', '실장', '부장', '차장', '과장', '총괄', '수석', '선임', '매니저', '디렉터', '팀리더', '리더', '시니어', '주니어', '인턴', '헤드', '팀리드', '테크리드']
const TITLES_EN = ['CEO', 'CTO', 'CPO', 'COO', 'CFO', 'VP', 'Director', 'Manager', 'Head', 'Lead', 'Principal', 'Senior', 'Junior', 'Intern']

function extractTitles(text: string): string[] {
  const flat = text.replace(/\s/g, '')
  const found = TITLES_KO.filter((t) => flat.includes(t))
  for (const t of TITLES_EN) if (new RegExp('(?<![A-Za-z])' + t + '(?![A-Za-z])', 'i').test(text)) found.push(t)
  return found
}

// ---------- 회사명 ----------
// 표지 없는 회사명: 널리 알려진 회사 사전
const WELL_KNOWN = ['네이버', '카카오', '쿠팡', '배달의민족', '우아한형제들', '삼성전자', '삼성', '엘지', '현대자동차', '당근마켓', '야놀자', '크래프톤', '엔씨소프트', '넥슨', '하이브', '구글', '아마존', '마이크로소프트', '넷플릭스', '테슬라', 'Google', 'Amazon', 'Apple', 'Microsoft', 'Netflix', 'Meta', 'Naver', 'Kakao', 'Coupang', 'Tesla', 'OpenAI', 'Samsung']
const COMPANY_SUFFIX = /(?<![가-힣A-Za-z0-9])([가-힣A-Za-z0-9]{2,}(?:컴퍼니|소프트|랩스|스튜디오|솔루션즈|시스템즈|테크놀로지))/g
const A_SA = /(?<![A-Za-z가-힣])([A-Z가-힣]사)(?![가-힣]{2})/g
const LATIN_WORD = /(?<![A-Za-z0-9])[A-Za-z][A-Za-z0-9&]{2,}(?![A-Za-z0-9])/g
const LEGAL_WORDS = new Set(['inc', 'corp', 'ltd', 'llc', 'co'])

function extractProperNouns(text: string): string[] {
  const found: string[] = []
  for (const m of text.matchAll(COMPANY_SUFFIX)) found.push(stripParticle(m[1]))
  for (const m of text.matchAll(A_SA)) if (/^[A-Z]사$/.test(m[1])) found.push(m[1])
  for (const m of text.matchAll(LATIN_WORD)) {
    const w = m[0]
    if (LEGAL_WORDS.has(w.toLowerCase())) continue
    if (w.length <= 3 && w === w.toUpperCase()) continue // UI, SQL, API 같은 약어
    if (!/^[A-Z]/.test(w)) continue
    found.push(w)
  }
  return found
}

const PARTICLE = /(에서는|에서도|에서|으로는|으로|에게|까지|부터|에는|에도|와의|과의|이라는|라는|의|은|는|이|가|을|를|와|과|도|만|로|에)$/
const NAME_CHARS = '[가-힣A-Za-z0-9&·\\-]'
const LEGAL_PREFIX = new RegExp(`(?:\\(주\\)|㈜|주식회사)\\s*(${NAME_CHARS}+)`, 'g')
const LEGAL_SUFFIX = new RegExp(`(${NAME_CHARS}{2,})\\s*(?:\\(주\\)|㈜|주식회사)`, 'g')
const LEGAL_EN = /([A-Z][A-Za-z0-9&]*(?:\s[A-Z][A-Za-z0-9&]*)*)\s*(?:Inc\.?|Corp\.?|Co\.,?\s*Ltd\.?|LLC)/g

const normName = (s: string) => s.replace(/\s/g, '').toLowerCase()

function stripParticle(name: string): string {
  const stripped = name.replace(PARTICLE, '')
  return stripped.length >= 2 ? stripped : name
}

function extractCompanies(text: string): string[] {
  const found: string[] = []
  for (const m of text.matchAll(LEGAL_PREFIX)) found.push(stripParticle(m[1]))
  for (const m of text.matchAll(LEGAL_SUFFIX)) found.push(m[1])
  for (const m of text.matchAll(LEGAL_EN)) found.push(m[1])
  return found
}

// ---------- 공개 함수 ----------
export function checkSuggestion(original: string, suggestion: string, opts: RuleOptions = {}): RuleResult {
  const od = extractDates(original)
  const sd = extractDates(suggestion)

  const dates: string[] = []
  for (const t of sd.dates) {
    const raw = t.raw.replace(/\s/g, '')
    if (!dateCovered(t, od.dates) && !dates.includes(raw)) dates.push(raw)
  }

  const origNums = [...extractNumbers(od.rest), ...extractKoreanNumbers(original)]
  const numbers: string[] = []
  for (const t of [...extractNumbers(sd.rest), ...extractKoreanNumbers(suggestion)]) {
    const covered = origNums.some((o) => o.value === t.value && (t.unit === '' || o.unit === t.unit))
    const label = `${t.value}${t.unit}`
    if (!covered && !numbers.includes(label)) numbers.push(label)
  }

  const normOrig = normName(original)
  const normSug = normName(suggestion)
  const companies: string[] = []
  const seen = new Set<string>()
  const addIfNew = (name: string) => {
    const k = normName(name)
    if (!k || seen.has(k)) return
    seen.add(k)
    if (!normOrig.includes(k)) companies.push(name)
  }
  extractCompanies(suggestion).forEach(addIfNew)
  extractProperNouns(suggestion).forEach(addIfNew)
  for (const k of WELL_KNOWN) if (normSug.includes(normName(k))) addIfNew(k)
  for (const k of opts.knownCompanies ?? []) if (normSug.includes(normName(k))) addIfNew(k)

  const origTitles = extractTitles(original).map((t) => t.toLowerCase())
  const titles = extractTitles(suggestion).filter((t) => !origTitles.includes(t.toLowerCase()))

  return { numbers, companies, dates, titles }
}
