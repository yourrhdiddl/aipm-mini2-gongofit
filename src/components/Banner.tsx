import { COPY } from '../constants/copy'

/** P-02a 면책 고지(C-40). 닫기 버튼 없음, 스크롤해도 고정. */
export function DisclaimerBanner({ position = 'top' }: { position?: 'top' | 'bottom' }) {
  return (
    <div className={`banner${position === 'bottom' ? ' banner-bottom' : ''}`} role="note" data-testid="disclaimer">
      <span aria-hidden="true">⚠</span>
      <span>{COPY.C40}</span>
    </div>
  )
}
