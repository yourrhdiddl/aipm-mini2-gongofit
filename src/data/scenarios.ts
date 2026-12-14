import type { Scenario } from '../types'

// 가상 공고·가상 회사명 Mock 시나리오 3종. 실제 기업은 쓰지 않는다.
export const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    label: '서비스 기획자',
    company: '한결테크',
    jobTitle: '서비스 기획자',
    url: 'https://example.com/jobs/hangyeol-planner',
    postingLines: [
      '한결테크(가상) | 서비스 기획자 (경력 3년 이상)',
      '[주요 업무]',
      '- 모바일 앱 신규 기능 기획과 요구사항 정의',
      '- 데이터 기반 개선 과제 발굴과 우선순위 수립',
      '[자격 요건]',
      '- 서비스 기획 경력 3년 이상',
      '- 개발·디자인 조직과 협업해 출시까지 리드한 경험',
      '- SQL 등으로 지표를 분석해 개선안을 도출한 경험',
      '- 사용자 조사(인터뷰·설문) 경험',
      '[우대 사항]',
      '- A/B 테스트 설계·분석 경험',
      '- 결제 또는 구독 서비스 운영 경험',
    ],
    historyLines: [
      '다온커머스에서 서비스 기획자로 3년간 근무하며 모바일 쇼핑 앱의 결제 흐름을 개선했습니다.',
      '사용자 인터뷰 12건과 로그 분석을 바탕으로 장바구니 이탈 원인을 정리하고 개선안을 제안했습니다.',
      '개발자·디자이너 6명과 2주 단위 스프린트로 협업하며 요구사항 문서와 화면 설계서를 작성했습니다.',
      '신규 간편결제 연동 기획을 맡아 2023년 4월에 출시했습니다.',
      '엑셀과 SQL로 주간 지표 리포트를 만들어 팀에 공유했습니다.',
      '프로젝트 일정과 우선순위를 조율하며 이해관계자와 주 1회 회의를 진행했습니다.',
    ],
    requirements: [
      { id: 'r1', text: '서비스 기획 경력 3년 이상', sourceLine: 6, status: 'met', evidence: '이력 1번째 문장: 서비스 기획자로 3년간 근무', confidence: 'high' },
      { id: 'r2', text: '개발·디자인 조직과 협업해 출시까지 리드한 경험', sourceLine: 7, status: 'met', evidence: '이력 3번째 문장: 개발자·디자이너 6명과 협업', confidence: 'high' },
      { id: 'r3', text: 'SQL 등으로 지표를 분석해 개선안을 도출한 경험', sourceLine: 8, status: 'met', evidence: '이력 5번째 문장: 엑셀과 SQL로 주간 지표 리포트 작성', confidence: 'high' },
      { id: 'r4', text: '사용자 조사(인터뷰·설문) 경험', sourceLine: 9, status: 'met', evidence: '이력 2번째 문장: 사용자 인터뷰 12건 진행', confidence: 'high' },
      { id: 'r5', text: 'A/B 테스트 설계·분석 경험', sourceLine: 11, status: 'lacking', confidence: 'high' },
      { id: 'r6', text: '결제 또는 구독 서비스 운영 경험', sourceLine: 12, status: 'lacking', confidence: 'high' },
    ],
    suggestions: [
      { id: 's1-r5-a', itemId: 'r5', sourceSentenceId: 1, confidence: 'high', text: '사용자 인터뷰 12건과 로그 분석을 바탕으로 장바구니 이탈 원인을 정리하고, A/B 테스트로 개선안의 효과를 검증했습니다.' },
      { id: 's1-r5-b', itemId: 'r5', sourceSentenceId: 1, confidence: 'high', text: '사용자 인터뷰 12건과 로그 분석을 바탕으로 장바구니 이탈 원인을 정리하고, A/B 테스트를 설계해 전환율을 18% 높였습니다.' },
      { id: 's1-r6-a', itemId: 'r6', sourceSentenceId: 3, confidence: 'high', text: '신규 간편결제 연동 기획을 맡아 2023년 4월에 출시하고, 출시 후 결제 지표를 주 1회 점검하며 운영했습니다.' },
      { id: 's1-r6-b', itemId: 'r6', sourceSentenceId: 3, confidence: 'low', text: '신규 간편결제 연동 기획을 맡아 2023년 4월에 출시했고, 정기 구독 결제 서비스 운영도 경험했습니다.' },
    ],
    recheck: {},
  },
  {
    id: 's2',
    label: '백엔드 개발자',
    company: '비트로드',
    jobTitle: '백엔드 개발자',
    url: 'https://example.com/jobs/bitroad-backend',
    postingLines: [
      '비트로드(가상) | 백엔드 개발자 (경력 2년 이상)',
      '[주요 업무]',
      '- 결제·정산 API 설계와 개발',
      '- 서비스 안정성과 성능 개선',
      '[자격 요건]',
      '- Java 또는 Kotlin, Spring 기반 API 개발 경력 2년 이상',
      '- RDBMS 설계와 쿼리 튜닝 경험',
      '- AWS 등 클라우드 환경 배포 경험',
      '- 대용량 트래픽 처리 또는 캐시 활용 경험',
      '[우대 사항]',
      '- 테스트 코드 작성과 CI/CD 구축 경험',
    ],
    historyLines: [
      '가온소프트에서 백엔드 개발자로 2년 6개월간 Java와 Spring Boot로 사내 주문 API를 개발했습니다.',
      'MySQL 테이블을 재설계하고 느린 쿼리를 개선해 주문 조회 응답 시간을 단축했습니다.',
      '사내 서버에 배포 스크립트를 작성해 배포 절차를 정리했습니다.',
      '주문 목록 조회 요청이 늘어나 Redis 캐시 도입을 검토했습니다.',
      'JUnit으로 주요 결제 API의 단위 테스트를 작성했습니다.',
      '코드 리뷰에 참여하며 팀 코딩 규칙 문서를 정리했습니다.',
    ],
    requirements: [
      { id: 'r1', text: 'Java 또는 Kotlin, Spring 기반 API 개발 경력 2년 이상', sourceLine: 6, status: 'met', evidence: '이력 1번째 문장: Java·Spring Boot로 2년 6개월 개발', confidence: 'high' },
      { id: 'r2', text: 'RDBMS 설계와 쿼리 튜닝 경험', sourceLine: 7, status: 'met', evidence: '이력 2번째 문장: MySQL 재설계와 쿼리 개선', confidence: 'high' },
      { id: 'r3', text: 'AWS 등 클라우드 환경 배포 경험', sourceLine: 8, status: 'check', evidence: '이력 3번째 문장: 사내 서버 배포 스크립트 (클라우드인지 불분명)', confidence: 'low' },
      { id: 'r4', text: '대용량 트래픽 처리 또는 캐시 활용 경험', sourceLine: 9, status: 'lacking', confidence: 'high' },
      { id: 'r5', text: '테스트 코드 작성과 CI/CD 구축 경험', sourceLine: 11, status: 'lacking', confidence: 'high' },
    ],
    suggestions: [
      { id: 's2-r3-a', itemId: 'r3', sourceSentenceId: 2, confidence: 'low', text: '사내 서버에 배포 스크립트를 작성해 배포 절차를 정리했고, 클라우드 환경 배포로 확장할 준비를 했습니다.' },
      { id: 's2-r4-a', itemId: 'r4', sourceSentenceId: 3, confidence: 'high', text: '주문 목록 조회 요청이 늘어나는 상황에서 Redis 캐시 도입을 검토하고 적용 방안을 정리했습니다.' },
      { id: 's2-r4-b', itemId: 'r4', sourceSentenceId: 3, confidence: 'low', text: '주문 목록 조회 요청이 늘어나 Redis 캐시를 적용해 응답 시간을 40% 줄였습니다.' },
      { id: 's2-r5-a', itemId: 'r5', sourceSentenceId: 4, confidence: 'high', text: 'JUnit으로 주요 결제 API의 단위 테스트를 작성했고, 코드 리뷰에서 테스트 누락을 점검했습니다.' },
      { id: 's2-r5-b', itemId: 'r5', sourceSentenceId: 4, confidence: 'low', text: 'JUnit으로 주요 결제 API의 단위 테스트를 작성하고, 배포 전 테스트를 자동으로 실행하는 CI 파이프라인을 구성했습니다.' },
    ],
    recheck: {
      r3: '다시 확인했지만 클라우드(AWS 등)라고 적힌 문장이 없어요. 이력 3번째 문장을 직접 확인해 주세요.',
    },
  },
  {
    id: 's3',
    label: 'UX 디자이너',
    company: '라온스튜디오',
    jobTitle: 'UX 디자이너',
    url: 'https://example.com/jobs/raon-ux',
    postingLines: [
      '라온스튜디오(가상) | UX 디자이너 (경력 2년 이상)',
      '[주요 업무]',
      '- 모바일·웹 서비스 UX 설계와 UI 디자인',
      '- 디자인 시스템 운영과 개선',
      '[자격 요건]',
      '- UX 디자인 경력 2년 이상',
      '- Figma로 프로토타입과 디자인 산출물을 제작한 경험',
      '- 사용성 테스트 또는 사용자 리서치 경험',
      '- 개발자와 협업해 디자인을 구현까지 이끈 경험',
      '- 서비스 리뉴얼 프로젝트 참여 경험',
      '[우대 사항]',
      '- 디자인 시스템 구축 경험',
    ],
    historyLines: [
      '하늬디자인에서 UX 디자이너로 2년간 모바일 예약 서비스의 화면을 설계했습니다.',
      'Figma로 와이어프레임과 프로토타입을 제작해 개발팀에 전달했습니다.',
      '사용자 5명과 사용성 테스트를 진행하고 결과를 개선안으로 정리했습니다.',
      '버튼과 입력창 등 공통 컴포넌트를 정리해 팀 내 UI 가이드를 만들었습니다.',
      '개발자와 주 2회 디자인 리뷰를 진행하며 구현 결과를 확인했습니다.',
      '2022년 11월 앱 리뉴얼 프로젝트에서 예약 화면 개편을 맡았습니다.',
    ],
    requirements: [
      { id: 'r1', text: 'UX 디자인 경력 2년 이상', sourceLine: 6, status: 'met', evidence: '이력 1번째 문장: UX 디자이너로 2년 근무', confidence: 'high' },
      { id: 'r2', text: 'Figma로 프로토타입과 디자인 산출물을 제작한 경험', sourceLine: 7, status: 'met', evidence: '이력 2번째 문장: Figma 와이어프레임·프로토타입', confidence: 'high' },
      { id: 'r3', text: '사용성 테스트 또는 사용자 리서치 경험', sourceLine: 8, status: 'met', evidence: '이력 3번째 문장: 사용자 5명과 사용성 테스트', confidence: 'high' },
      { id: 'r4', text: '개발자와 협업해 디자인을 구현까지 이끈 경험', sourceLine: 9, status: 'met', evidence: '이력 5번째 문장: 개발자와 디자인 리뷰 진행', confidence: 'high' },
      { id: 'r5', text: '서비스 리뉴얼 프로젝트 참여 경험', sourceLine: 10, status: 'met', evidence: '이력 6번째 문장: 앱 리뉴얼 프로젝트 참여', confidence: 'high' },
      { id: 'r6', text: '디자인 시스템 구축 경험', sourceLine: 12, status: 'lacking', confidence: 'high' },
    ],
    suggestions: [
      { id: 's3-r6-a', itemId: 'r6', sourceSentenceId: 3, confidence: 'high', text: '버튼과 입력창 등 공통 컴포넌트를 정리해 팀 내 UI 가이드를 만들고, 디자인 시스템의 기초를 마련했습니다.' },
      { id: 's3-r6-b', itemId: 'r6', sourceSentenceId: 3, confidence: 'low', text: '(주)루미디자인에서 버튼과 입력창 등 공통 컴포넌트를 정리해 디자인 시스템을 구축했습니다.' },
      { id: 's3-r6-c', itemId: 'r6', sourceSentenceId: 3, confidence: 'high', text: '2023년 3월 디자인 시스템 도입 프로젝트에서 공통 컴포넌트를 정리해 팀 내 UI 가이드를 만들었습니다.' },
    ],
    recheck: {},
  },
]

/** 규칙 대조의 회사명 사전: 모든 Mock 시나리오의 이력·공고 회사명 */
export const KNOWN_COMPANIES = ['다온커머스', '한결테크', '가온소프트', '비트로드', '하늬디자인', '라온스튜디오', '루미디자인']

/** 예시가 아닌 임의 입력은 시나리오 1로 연결한다 [가안] */
export function matchScenario(url: string, body: string): Scenario {
  const u = url.trim()
  const b = body.trim()
  return (
    SCENARIOS.find((s) => (u && s.url === u) || (b && s.postingLines.join('\n').trim() === b)) ??
    SCENARIOS[0]
  )
}
