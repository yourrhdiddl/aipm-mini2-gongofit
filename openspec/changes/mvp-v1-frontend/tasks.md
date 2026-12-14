# tasks — mvp-v1-frontend

Jira Task(`docs/jira-tickets.md`)와 1:1 매핑. 완료하면 `[x]`로 바꾼다. Jira 키(SCRUM-n)는 보드 생성 후 채우며 지금은 [미확인].
공통 규칙: 문구는 `src/constants/copy.ts` 한 곳에서 import (spec.md 5절 표와 글자 일치), 5대 상태(Normal·Loading·Empty·Error·Active) 구현, 외부 API·백엔드 금지.

**노션 티켓과의 관계**: TASK-01~08은 이 미니프로젝트 2의 프론트엔드 구현용 화면 단위 분해이고, 노션 Sprint 1 Task(SCRUM-3~11, 62·63)는 제품 일정용 작업 단위다. 층이 달라 번호가 1:1로 맞지 않으며 같은 Epic(SCRUM-12~15)·Story(SCRUM-16~21·28)에 속한다. 요약 매핑(상세는 `docs/jira-tickets.md`):

| TASK | 대응 노션 Task |
|---|---|
| TASK-01 | T-05 하위 (번호 [미확인]) |
| TASK-02 | SCRUM-8 |
| TASK-03 | T-01·T-02 하위 (번호 [미확인]), SCRUM-3 일부 |
| TASK-04 | SCRUM-4, 5, 6, 7 |
| TASK-05 | SCRUM-10 |
| TASK-06 | T-04·T-05 하위 (번호 [미확인]) |
| TASK-07 | SCRUM-8 일부 |
| TASK-08 | SCRUM-62·63 대응 여부 [미확인] |

## TASK-01 [FE] 진입·공고 입력 화면과 체험 제한 구현
화면 SC-01, OV-04 · 정책 P-04, P-02 · 기능 M1, M4 · Jira: [미확인]
- [x] Vite + React + TypeScript + vitest 프로젝트 세팅, Pretendard, 색 토큰(60:30:10), 440px 중앙 카드 레이아웃
- [x] 헤더, 제목 "내 지원"과 [+ 새 지원 시작](스크롤 없이 보임, 누르면 폼 초기화), URL·본문·이력 입력
- [x] [예시 채우기](시나리오 3종 순환), [오류 체험] 토글
- [x] Empty: 입력 없이 [분석 시작] 안내(C-10), 저장 0건(C-11), URL 오류(C-13)
- [x] 체험 1회 제한 `gongofit.trial.v1`, 소진 시 OV-04 (C-14b), 하단 안내 C-14
- [x] Active: 클릭 즉시 비활성 (AC-15, AC-16, AC-19)

## TASK-02 [FE] AI 대기 화면 구현
화면 SC-02 · 정책 P-01(20초 토스트) · 기능 M1 · Jira: [미확인]
- [x] `analyze`/`suggest` 용도별 제목(C-20, C-21), 3단계 진행 문구(C-22~C-24), 2.5초 타이머
- [x] [취소] 외 버튼 비활성, 취소 시 입력 유지
- [x] 20초 토스트(C-30, 우측 하단)·60초 상수 구현, 타이머 단위 테스트
- [x] [오류 체험] ON이면 용도별로 OV-01/OV-02 호출 (AC-02, AC-12)

## TASK-03 [FE] 요구 항목·충족·부족 체크 화면 구현
화면 SC-03 (OV-01 연동) · 정책 P-01(확신 낮음) · 기능 M1, M2 · Jira: [미확인]
- [x] Mock 시나리오 3종 데이터(`src/data/`), 요구 항목 + "원문 N번째 줄" 태그
- [x] 충족/부족/확인 필요 상태, '▲ 부족 N개' 배지(C-35), 충족 근거 1줄
- [x] 낮은 확신 배지(C-33)와 [근거 다시 확인하기](C-34), 기본값 미채택
- [x] Empty: 이력 없음(C-31), 자격 요건 미발견 + [항목 추가](C-32)
- [x] [AI 수정안 받기](C-36), 결과 도달 시 체험 소진 (AC-01, AC-03, AC-04, AC-05)

## TASK-04 [FE] AI 수정안 검토 화면 구현
화면 SC-04, OV-03 · 정책 P-02a · 기능 M3 · Jira: [미확인]
- [x] 상단 고정 면책 배너 C-40, 닫기 없음 (AC-11)
- [x] 항목별 카드: 수정안 최대 3개, 바뀐 부분 밑줄, [승인][거절][수정][원래 보기]
- [x] 승인 전 본문 불변, 승인분만 최종본 반영 (AC-06)
- [x] 규칙 대조 경고 배지·문구(C-41~C-43)와 확인 체크(C-44) 연동 (AC-09)
- [x] 미확인 N개 팝업 OV-03(C-62) (AC-07), 전부 거절 안내 C-45 (AC-08), Empty C-46, Loading(C-21)

## TASK-05 [FE] 규칙 대조 함수와 단위 테스트 구현
화면 SC-04 · 정책 P-01(AI 오답) · 사용자 스토리 US-05 · Jira: [미확인]
- [x] `src/lib/ruleCheck.ts` 순수 함수 `checkSuggestion` (숫자·날짜·회사명, spec 7절)
- [x] `src/lib/ruleCheck.test.ts` 20~30건 (정상 10 / 숫자 5 / 날짜 5 / 회사명 5 / 형식 변형 3~5)
- [x] 경고되어야 하는 케이스 미경고 0건으로 `npm test` 통과 (AC-10)

## TASK-06 [FE] 최종본·지원처별 버전 저장 화면 구현
화면 SC-05 · 정책 P-02, P-02a · 기능 M5 · Jira: [미확인]
- [x] 최종본 구성(승인분 + 원문), 하단 고정 면책(C-40), 복사(C-56)
- [x] 지원처 이름 입력, [이 버전 저장](C-55), localStorage `gongofit.versions.v1` 저장, 토스트 C-50, 빈 이름 C-54 (AC-13)
- [x] 저장된 지원 목록(SC-01), 삭제 확인 C-52, 안내 C-51 (AC-14, AC-17)
- [x] Empty(원래 문장 모드), Error(C-53), Active

## TASK-07 [FE] 오류 Fallback 오버레이 구현
화면 OV-01, OV-02 (OV-03 공용 컴포넌트) · 정책 P-01 · 기능 AI 3장면(오류) · Jira: [미확인]
- [x] 공통 오버레이 컴포넌트(배경 검정 25%, 포커스 트랩, Esc)
- [x] OV-01 분석 실패(C-60) [다시 분석][직접 입력하기], 입력 유지
- [x] OV-02 수정안 실패(C-61) [다시 제안받기][원래 문장으로 저장], 지난 승인 내용 유지 (AC-02, AC-12)
- [x] [오류 체험]과 연결, 원본 이력 불변 확인 테스트

## TASK-08 [Ops] GitHub CI/CD와 Vercel 배포 검증
화면 전체 · 정책 P-01, P-02a 문구 일치 · Jira: [미확인]
- [x] `vercel.json` rewrites, `.gitignore`(.env), `npm run build`·`npm test` 통과
- [ ] GitHub main 푸시 → Vercel 자동 배포, 발급 URL을 `docs/hub.md`의 `https://aipm-mini2-gongofit.vercel.app`에 반영
- [x] (시크릿 창 확인은 배포 후 필요) 375px 가로 스크롤 없음 (AC-18)
- [x] 정책서 P-01·P-02a 문구와 화면 문구 글자 일치 grep 확인
- [x] 시연 동선(예시 채우기 → AI 3장면 → 오류 체험) 최종 확인
