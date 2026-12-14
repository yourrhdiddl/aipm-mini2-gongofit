/** 원문 대비 수정안에서 바뀐 부분의 [start, end) 범위(수정안 문자열 기준). 어절 단위 LCS. */
export function changedSpans(original: string, text: string): [number, number][] {
  const a = original.match(/\S+|\s+/g) ?? []
  const b = text.match(/\S+|\s+/g) ?? []
  const n = a.length
  const m = b.length
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const same = new Array<boolean>(m).fill(false)
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      same[j] = true
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  const spans: [number, number][] = []
  let pos = 0
  let open: number | null = null
  let lastEnd = 0
  for (let k = 0; k < m; k++) {
    const tok = b[k]
    const isSpace = /^\s+$/.test(tok)
    if (!same[k] && !isSpace) {
      if (open === null) open = pos
      lastEnd = pos + tok.length
    } else if (!isSpace && open !== null) {
      spans.push([open, lastEnd])
      open = null
    }
    pos += tok.length
  }
  if (open !== null) spans.push([open, lastEnd])
  return spans
}

export interface Piece {
  text: string
  changed: boolean
}

export function toPieces(text: string, spans: [number, number][]): Piece[] {
  const out: Piece[] = []
  let cur = 0
  for (const [s, e] of spans) {
    if (s > cur) out.push({ text: text.slice(cur, s), changed: false })
    out.push({ text: text.slice(s, e), changed: true })
    cur = e
  }
  if (cur < text.length) out.push({ text: text.slice(cur), changed: false })
  return out
}
