# CLAUDE.md — 프로젝트 개발 규칙

## 1. 프로젝트 개요
- 서비스명: Verity
- 한 줄 가치(POV): 공고마다 지원 서류를 새로 맞춰 써야 하는 이직·구직자가 공고 URL을 넣으면 요구 항목을 뽑고, 내 이력과 충족/부족을 비교하고, AI 수정안을 바뀐 부분만 확인·승인해 지원처별 버전으로 저장한다 (HITL L3: 사용자가 승인하기 전에는 아무것도 본문에 반영하지 않는다).
- 목표: 백엔드·DB 없이 브라우저에서 즉시 동작하는 프론트엔드 웹 MVP v1 구현 및 Vercel 배포
- 타깃 디바이스: 모바일 퍼스트 (최대 너비 440px 중앙 정렬 카드형 UI) + 데스크톱 대응. 375px에서 가로 스크롤 없음.
- 기술 스택: Vite + React + TypeScript + vitest (테스트). 스타일은 CSS(또는 CSS Modules). 상태 저장은 localStorage만 사용.

## 2. 스펙 준수 원칙 (OpenSpec)
- 모든 기능 구현 전 `openspec/changes/mvp-v1-frontend/` 의 `proposal.md`, `spec.md`, `tasks.md` 를 먼저 읽는다. 배경은 `openspec/project.md`, `docs/policy.md`, `docs/prd.md`.
- 스펙에 없는 기능(로그인·결제·백엔드·관리자 페이지, proposal.md의 Won't 항목)은 임의로 추가하지 않는다.
- 작업 완료 시 `tasks.md` 의 해당 체크박스를 `[x]` 로 업데이트한다.
- 화면 문구는 `spec.md` 5절 "화면 문구 원문 표"를 한 글자도 바꾸지 않고 쓴다. 문구는 `src/constants/copy.ts` 한 곳에만 두고 컴포넌트는 이를 import 한다. 특히 P-01 팝업 문구와 P-02a 면책 문구는 `docs/policy.md` 와 글자까지 같아야 한다.
- 문서(`docs/`, `openspec/`)를 고쳐야 하면 임의로 바꾸지 말고 이유를 남기고 문서 담당에게 알린다. 근거 없는 수치·출처는 만들지 말고 `[미확인]` 표기한다.

## 3. UI · 컬러 시스템 (60:30:10 · WCAG AA)
- 폰트: Pretendard (본문), Instrument Serif 이탤릭 (워드마크 "Verity")
- 토큰은 `src/index.css` 맨 위 CSS 변수가 단일 출처다.
- 배경(60%): #F6F7FB / 카드 표면(30%): #FFFFFF / 메인 CTA(10%): #4338CA (딥 인디고, 흰 글자 대비 약 8:1)
- 잉크 텍스트 #14172B / 보조 텍스트 #4B5068 / 헤어라인 #E3E6F0
- 상태 컬러: 성공 #059669 / 경고 #D97706 / 오류 #DC2626 (테두리·아이콘용, 글자는 #047857 / #92400E / #B91C1C)
- 필수 상태 UI: 모든 핵심 AI 화면은 Normal · Loading(단계 문구 3개) · Empty · Error(재시도+대체 수단) · Active(중복 클릭 방지)를 구현한다.
- AI 수정안 검토 화면에는 면책 배너("AI가 바꾼 문장이에요. 사실과 맞는지 확인 후 승인해 주세요")를 상단에 고정하고 닫기 버튼을 두지 않는다 (P-02a).
- 바뀐 부분은 밑줄(색 + 밑줄 둘 다)로 표시한다. 색만으로 구분하지 않는다.

## 4. 데이터 & 배포 제약
- 분석은 Vercel 서버 함수(`api/analyze.js`)가 Gemini(gemini-3.5-flash-lite)를 호출해 처리한다. API 키는 환경변수 `GEMINI_API_KEY`로만 읽고 브라우저 코드·레포에 넣지 않는다(.env.local은 gitignore). DB는 없다. [예시 채우기]용 한국어 예시 데이터(시나리오 3종, 가상 회사명)와 [오류 체험]은 그대로 둔다.
- 사용자가 입력 없이도 바로 체험할 수 있는 [예시 채우기] 버튼과 [오류 체험] 토글을 포함한다.
- 지원처별 버전 저장(M5)과 가입 없이 1회 체험(M4)은 localStorage 로 구현한다. 로그인·서버 저장은 1월 v1.5(Firebase 이관)로 미룬다.
- 원문 이력에 없는 숫자·회사명·날짜 대조는 AI가 아니라 규칙(순수 함수)으로 처리하고 vitest 단위 테스트(20~30건)로 검증한다.
- `.env` 등 민감 키 파일은 커밋하지 않는다 (`.gitignore` 확인). `vercel.json` 에 SPA rewrites 를 둔다.
- `npm run build` 와 `npm test` 가 에러 없이 통과하여 Vercel CI/CD 자동 배포가 즉시 성공해야 한다.

## 5. 작업 방식
- 브랜치는 main 하나. 태스크 단위로 커밋한다 (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- `src/` 구현은 프론트 담당, `docs/`·`openspec/`·`CLAUDE.md` 는 문서 담당이 관리한다.
- 사용자(하늘 님) 검토 전 초안 상태의 문서이므로 확정 표현을 쓰지 않는다.
