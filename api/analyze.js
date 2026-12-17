// Vercel 서버 함수: 공고와 이력을 Gemini로 분석한다. API 키는 환경변수 GEMINI_API_KEY 로만 읽고
// 브라우저 코드·레포에는 넣지 않는다.
const MODEL = 'gemini-3.5-flash-lite'
const MAX_POSTING = 12000
const MAX_HISTORY = 6000

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    company: { type: 'STRING' },
    jobTitle: { type: 'STRING' },
    requirements: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          text: { type: 'STRING' },
          status: { type: 'STRING', enum: ['met', 'lacking', 'check'] },
          evidenceSentenceId: { type: 'INTEGER' },
          confidence: { type: 'STRING', enum: ['high', 'low'] },
        },
        required: ['text', 'status', 'confidence'],
      },
    },
    suggestions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          requirementIndex: { type: 'INTEGER' },
          sourceSentenceId: { type: 'INTEGER' },
          text: { type: 'STRING' },
          confidence: { type: 'STRING', enum: ['high', 'low'] },
        },
        required: ['requirementIndex', 'sourceSentenceId', 'text', 'confidence'],
      },
    },
  },
  required: ['requirements', 'suggestions'],
}

function buildPrompt(posting, historyLines) {
  const numbered = historyLines.map((l, i) => `[${i}] ${l}`).join('\n')
  return `너는 채용 공고와 지원자의 이력 문장을 비교하는 도우미다. 아래 공고와 이력만 근거로 JSON으로 답한다.

규칙
1. requirements: 공고의 자격 요건·우대 사항·주요 업무에서 핵심 요구 항목 4~8개를 뽑는다. text는 공고 표현을 짧게 줄여 쓴다.
2. status: 엄격하게 판정한다.
   - met: 이력 문장 하나가 요구의 모든 조건(기간·규모·횟수 같은 수치 기준, "A 및 B"처럼 나열된 내용, "주도·구축·리드" 같은 역할 수준)을 글자 그대로 충족할 때만. 한 조건이라도 빠지면 met이 아니다.
   - check: 이력 문장이 요구의 일부만 충족하거나, 관련은 있으나 요구한 역할·규모·도구가 분명하지 않을 때. "검토했다", "참여했다", "수업을 이수했다", "정리했다"는 실무 경험의 증거가 아니므로 met으로 올리지 않는다.
   - lacking: 근거가 없거나, 이력의 수치가 요구 기준에 못 미칠 때(예: 요구 3천만 원 이상인데 이력은 1,500만 원), 요구하는 도구·환경이 이력에 없고 다른 것(예: 클라우드 요구에 사내 서버)만 있을 때.
3. evidenceSentenceId: met 또는 check일 때 근거가 되는 이력 문장의 [번호]. lacking이면 생략. 요구의 모든 부분을 보여 주는 문장이 따로 있으면 그 문장을 고른다.
4. confidence: 판단 근거가 분명하면 high, 추측이 섞이면 low.
5. suggestions: lacking 또는 check 항목 중 이력에 이미 관련된 사실이 있는 항목에만 수정안을 1개 만든다. requirementIndex는 requirements 배열의 0부터 시작하는 번호, sourceSentenceId는 고쳐 쓸 이력 문장의 [번호]다. 이력에 관련 문장이 없으면 그 항목은 수정안을 만들지 않는다.
6. 수정안은 그 이력 문장 하나를 요구에 맞게 다시 쓴 한 문장이며 "~했습니다" 체로 쓴다. 원문을 그대로 베끼지 말고, 요구와 관련된 행동과 결과가 문장 앞쪽에 오도록 어순을 바꾸거나, 요구와 상관없는 군더더기를 덜어내 더 또렷하게 쓴다. 원래 문장에 있던 숫자, 기간, 횟수, 회사명, 직함, 도구 이름은 한 글자도 빼거나 바꾸지 않는다. 원문에 쓰인 단어와 조사만 다시 배열해서 쓴다.
7. 이력에 없는 사실을 절대 더하지 않는다. 숫자·회사명·날짜·직함뿐 아니라 새 분야, 새 도구, 새 환경, 새 역량이나 성과 표현(예: 클라우드, 금융, 고객 유지, 품질 관리에 기여, 시스템 기반)도 금지한다. 요구 문구의 단어를 이력 문장에 끼워 넣어 요구를 충족한 것처럼 보이게 만들지 않는다. 사실을 더하지 않고는 요구와 이어 쓸 수 없으면 수정안을 만들지 않는다. 수정안은 항상 confidence를 low로 한다.
8. 이력 문장 번호는 아래 [번호]를 그대로 쓴다. company, jobTitle은 공고에서 찾아 쓰고 없으면 빈 문자열.

[공고]
${posting}

[이력]
${numbered}`
}

// 안전장치: 프롬프트만으로는 모델이 요구 문구를 이력 문장에 끼워 넣는 일을 막지 못한다.
// 수정안의 글자 2개 조합 중 원래 이력 문장에 없는 비율이 NEW_RATIO_MAX를 넘으면
// 원문에 없는 사실을 더한 것으로 보고 버린다. 새 글자 조합이 6개를 넘어도 버린다(긴 문장에 구절을 덧붙이는 경우).
// 어순만 바꾼 수정안은 통과한다.
// 예시 10종 측정: 정상 표현은 0~0.18, 사실을 더한 수정안은 0.26 이상이었다.
const NEW_RATIO_MAX = 0.2
const NEW_COUNT_MAX = 6
const bigrams = (s) => {
  const t = String(s).replace(/[\s.,]/g, '')
  const out = []
  for (let i = 0; i < t.length - 1; i++) out.push(t.slice(i, i + 2))
  return out
}
function guardSuggestions(list, historyLines) {
  if (!Array.isArray(list)) return []
  return list.filter((s) => {
    const src = historyLines[Number(s?.sourceSentenceId)]
    if (typeof src !== 'string' || typeof s?.text !== 'string') return false
    const seen = new Set(bigrams(src))
    const grams = bigrams(s.text)
    if (grams.length === 0) return false
    const fresh = grams.filter((g) => !seen.has(g)).length
    return fresh <= NEW_COUNT_MAX && fresh / grams.length <= NEW_RATIO_MAX
  })
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  const key = process.env.GEMINI_API_KEY
  if (!key) return res.status(503).json({ error: 'no_key' })

  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = null }
  }
  const posting = typeof body?.posting === 'string' ? body.posting.trim() : ''
  const history = typeof body?.history === 'string' ? body.history : ''
  const historyLines = history.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!posting) return res.status(422).json({ error: 'empty_posting' })
  if (posting.length > MAX_POSTING || history.length > MAX_HISTORY) return res.status(413).json({ error: 'too_long' })
  if (historyLines.length === 0) return res.status(422).json({ error: 'empty_history' })

  const payload = {
    contents: [{ parts: [{ text: buildPrompt(posting, historyLines) }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.2 },
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`
  let lastStatus = 0
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(45000),
      })
      lastStatus = r.status
      if (r.status === 429 || r.status >= 500) continue
      if (!r.ok) return res.status(502).json({ error: 'upstream', status: r.status })
      const data = await r.json()
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
      let parsed
      try { parsed = JSON.parse(text) } catch { return res.status(502).json({ error: 'bad_json' }) }
      parsed.suggestions = guardSuggestions(parsed.suggestions, historyLines)
      return res.status(200).json({ ...parsed, historyCount: historyLines.length })
    } catch {
      lastStatus = 0
    }
  }
  return res.status(502).json({ error: 'upstream', status: lastStatus })
}
