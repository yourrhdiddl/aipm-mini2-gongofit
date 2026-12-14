import { changedSpans, toPieces } from '../lib/diff'

/** 원문 대비 바뀐 부분을 색 + 밑줄로 표시한다 (M3) */
export function Marked({ original, text }: { original: string; text: string }) {
  const pieces = toPieces(text, changedSpans(original, text))
  return (
    <span className="sentence">
      {pieces.map((p, i) => (p.changed ? <u key={i} className="chg">{p.text}</u> : <span key={i}>{p.text}</span>))}
    </span>
  )
}
