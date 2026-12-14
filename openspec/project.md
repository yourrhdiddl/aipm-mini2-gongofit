# project.md — Verity

> 서비스명 Verity. 레포 이름(aipm-mini2-gongofit)은 초기 임시 이름 기준입니다. 모든 문서는 "하늘 님 검토 전" 초안 상태입니다.

## 서비스 개요
이직·구직자가 공고 URL(또는 본문)을 넣으면 요구 항목을 추출하고, 내 이력과 비교해 충족·부족을 보여 주며, AI 수정안을 바뀐 부분만 표시해 사용자가 문장별로 승인·거절·수정하고, 승인한 내용을 지원처별 버전으로 저장하는 웹서비스. 사람이 승인하기 전에는 AI 수정안을 본문에 반영하지 않는다 (HITL L3).

## 문제 정의 (POV, [가설])
"공고마다 지원 서류를 새로 맞춰 써야 하는 이직·구직자는 공통 이력서·포트폴리오를 공고에 맞게 빠르게 고치고, 고친 내용에 틀린 것이 없는지 믿고 확인할 수 있는 방법이 필요하다. 왜냐하면 공고에 맞는 초안을 쓰는 데 시간이 많이 들고(Q4), AI로 맞춤화한 뒤에도 이상한 내용이 들어갔는지 직접 팩트 체크해야 하기 때문이다(Q6, Q7)." (노션 Day 3)

## 검증 근거와 한계
- 실제 인터뷰 응답은 P1 1명뿐. P2~P10과 UT 참여자 3명은 가상(AI 작성)이며 시간·금액 수치는 근거로 쓰지 않는다.
- Day 8은 "1인 시연 점검", Day 9 부록은 "가상 UT 3명". 둘 다 실사용자 증거가 아니다.
- 시장 수치(TAM/SAM/SOM)는 [추정]이며 개별 출처는 원장 S01~S34에만 있고 [미확인].

## 범위 (이번 미니프로젝트 2 = Release v1.0)
- Must 5: M1 공고 URL로 요구 항목 자동 추출 / M2 충족·부족 체크 / M3 AI가 바꾼 부분만 색으로 표시 / M4 가입 없이 1회 체험 / M5 지원처별 제출 버전·결과 기록
- Won't 3: W1~W3 (proposal.md 참조)
- 범위 밖: 로그인, 백엔드·DB, 결제, 실제 LLM 호출. 1월 v1.5(Firebase 이관)에서 다룬다.

## 기술 스택
- Vite + React + TypeScript, vitest, Pretendard, 순수 CSS
- 데이터: 한국어 Mock 시나리오 3종 (서비스 기획자 / 백엔드 / UX 디자이너, 가상 회사명), 저장은 localStorage
- 배포: GitHub main 푸시 → Vercel 자동 배포, `vercel.json` SPA rewrites
- 레포: https://github.com/yourrhdiddl/aipm-mini2-gongofit

## 제약 조건
- 모바일 퍼스트, 최대 440px 중앙 카드, 375px 가로 스크롤 없음
- 색: 60:30:10 (#F8FAFC / #FFFFFF / #2563EB), 상태색 #059669 #D97706 #DC2626
- 모든 핵심 화면 5대 상태(Normal·Loading·Empty·Error·Active)
- 시크릿 창에서 로그인 없이 열린다. 발표용 [예시 채우기]와 [오류 체험] 포함
- 외부 API 키·DB 없음. `.env` 커밋 금지
- 원문 이력에 없는 숫자·회사명·날짜는 규칙으로 대조한다 (가드레일: 경고 없이 노출 0건)

## 용어
- HITL L3: 반영 전 사람 개입(사전 승인)
- 규칙 대조: AI가 아닌 순수 함수로 수정안의 숫자·회사명·날짜를 이력 원문과 비교
- P-01 AI 실패 Fallback / P-02 개인정보 보관·파기 / P-02a 면책 고지 / P-03 오답 신고 / P-04 체험 제한·저장 범위

## 문서 지도
- `docs/prd.md` PRD · `docs/policy.md` 정책서 · `docs/jira-tickets.md` Jira · `docs/decision-log.md` 모순 17건 통일 내역 · `docs/hub.md` 허브 · `docs/demo-script.md` 발표 대본
- `openspec/changes/mvp-v1-frontend/` proposal · spec · tasks
