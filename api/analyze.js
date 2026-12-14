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
2. status: 이력 문장에 분명한 근거가 있으면 met, 근거가 전혀 없으면 lacking, 관련은 있으나 불분명하면 check.
3. evidenceSentenceId: met 또는 check일 때 근거가 되는 이력 문장의 [번호]. lacking이면 생략.
4. confidence: 판단 근거가 분명하면 high, 추측이 섞이면 low.
5. suggestions: lacking 또는 check 항목마다 수정안을 1~2개 만든다. requirementIndex는 requirements 배열의 0부터 시작하는 번호, sourceSentenceId는 고쳐 쓸 이력 문장의 [번호]다.
6. 수정안은 그 이력 문장 하나를 공고 요구에 맞게 다시 쓴 한 문장이며 "~했습니다" 체로 쓴다. 이력에 이미 있는 사실을 다시 표현하거나 강조하는 것만 허용한다.
7. 이력에 없는 숫자, 회사명, 날짜, 직함, 성과를 절대 만들어 넣지 않는다. 근거가 약해 보이는 항목도 이력 중 가장 가까운 문장 하나를 골라, 그 안에 이미 있는 사실만 써서 요구와 이어지게 표현하고 confidence는 low로 한다. 요구하는 경험을 했다고 새로 주장하지는 않는다.
8. 이력 문장 번호는 아래 [번호]를 그대로 쓴다. company, jobTitle은 공고에서 찾아 쓰고 없으면 빈 문자열.

[공고]
${posting}

[이력]
${numbered}`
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
      return res.status(200).json({ ...parsed, historyCount: historyLines.length })
    } catch {
      lastStatus = 0
    }
  }
  return res.status(502).json({ error: 'upstream', status: lastStatus })
}
