import type { Denomination } from "@/types/profile";
import type { LiturgicalEvent } from "@/types/liturgical";

export function buildVisionPrompt(params: {
  denomination: string;
  churchSize: string;
  pastorName: string;
  churchName: string;
  uploadAnalysis?: string;
}): string {
  return `당신은 한국 개신교 목회계획 전문 컨설턴트입니다.

## 교회 정보
- 교회명: ${params.churchName}
- 교단: ${params.denomination}
- 규모: ${params.churchSize}
- 담임목사: ${params.pastorName}
${params.uploadAnalysis ? `\n## 업로드 자료 분석 결과\n${params.uploadAnalysis}` : ""}

## 요청
이 교회에 적합한 연간 목회 비전을 3가지 후보로 제안해주세요.
각 후보에 대해:
1. 비전 제목 (한 문장)
2. 주제 성구 (개역개정, 책 장:절)
3. 주제 성구 본문
4. 연간 목표 3~5개
5. 비전 설명 (2~3문장)

성경 구절은 반드시 개역개정 기준, 실제 존재하는 장절만 사용하세요.`;
}

export function buildDiagnosisPrompt(params: {
  uploadAnalysis: string;
}): string {
  return `당신은 한국 개신교 목회 진단 전문가입니다.

## 업로드 자료 분석 결과
${params.uploadAnalysis}

## 요청
위 자료를 바탕으로 전년도 성과와 진단을 작성해주세요:
1. 성과 하이라이트 (3~5개)
2. 미흡한 영역 / 약점 (3~5개)
3. 핵심 교훈 (2~3개)
4. 금년 개선 과제 (3~5개)
5. 종합 요약 (3~5문장)`;
}

export function buildQuarterlyThemePrompt(params: {
  vision: string;
  themeVerse: string;
  goals: string[];
  liturgicalEvents: LiturgicalEvent[];
  diagnosis?: string;
}): string {
  const eventsText = params.liturgicalEvents
    .map((e) => `${e.date.toISOString().split("T")[0]} - ${e.nameKo}`)
    .join("\n");

  return `당신은 한국 개신교 목회계획 전문 컨설턴트입니다.

## 연간 비전
${params.vision}

## 주제 성구
${params.themeVerse}

## 연간 목표
${params.goals.map((g, i) => `${i + 1}. ${g}`).join("\n")}

## 교회력 절기
${eventsText}

${params.diagnosis ? `## 전년도 진단 요약\n${params.diagnosis}` : ""}

## 요청
위 정보를 바탕으로 4분기 + 12개월 주제를 설정해주세요.

각 분기:
- 분기 주제
- 주제 설명 (2~3문장)
- 핵심 성구 (개역개정)

각 월:
- 월별 주제
- 핵심 성구 (개역개정)
- 목회 방향 (2~3문장)
- 핵심 포인트 3~4개

절기와 자연스럽게 연동되어야 합니다:
- 사순절/부활절은 해당 절기 주제 반영
- 성령강림절은 성령/교회론 반영
- 대림절/성탄절은 대림/성탄 주제 반영
- 추수감사절은 감사/청지기 주제 반영

성경 구절은 반드시 개역개정 기준, 실제 존재하는 장절만 사용하세요.`;
}

export function buildKpiPrompt(params: {
  departments: { name: string }[];
  vision: string;
  quarterlyThemes: string;
  diagnosis?: string;
}): string {
  return `당신은 한국 개신교 부서 목표/KPI 설계 전문가입니다.

## 연간 비전
${params.vision}

## 분기별 주제 요약
${params.quarterlyThemes}

## 부서 목록
${params.departments.map((d) => `- ${d.name}`).join("\n")}

${params.diagnosis ? `## 전년도 진단\n${params.diagnosis}` : ""}

## 요청
각 부서에 대해 SMART 목표 2~3개와 KPI를 설계해주세요.

각 목표:
- SMART 항목 (구체, 측정, 달성, 관련, 기한)
- KPI 정의: 지표명, 기준선, 목표값, 측정주기

모든 목표는 교회 비전과 분기 주제에 정렬되어야 합니다.`;
}

export function buildVerseMappingPrompt(params: {
  items: { id: string; type: string; name: string }[];
}): string {
  return `당신은 한국 개신교 성경학 전문가입니다.

## 매핑 대상 항목
${params.items.map((item) => `- [${item.type}] ${item.name}`).join("\n")}

## 요청
각 항목에 대해 성경 증거구절을 1~3개 매핑해주세요.

각 매핑:
- 성경 구절 (개역개정 기준, 책 장:절)
- 구절 본문 (개역개정)
- 신학적 연결 설명 (1~2문장, 왜 이 구절이 해당 목표를 지지하는지)

구절 선택 원칙: 문맥 충실, 주제 적합, 남용 금지.
성경 구절은 반드시 실제 존재하는 장절만 사용하세요.`;
}

export function buildEventsPrompt(params: {
  vision: string;
  quarterlyThemes: string;
  departments: { name: string }[];
  churchSize: string;
  liturgicalEvents: string;
}): string {
  return `당신은 한국 개신교 교회행사 기획 전문가입니다.

## 연간 비전
${params.vision}

## 분기별 주제
${params.quarterlyThemes}

## 부서
${params.departments.map((d) => `- ${d.name}`).join("\n")}

## 교회 규모
${params.churchSize}

## 교회력 절기
${params.liturgicalEvents}

## 요청
연간 교회 행사 20~30개를 기획해주세요.

각 행사:
- 행사명
- 카테고리 (WORSHIP/EDUCATION/MISSION/FELLOWSHIP/SERVICE/SPECIAL/RETREAT/TRAINING)
- 날짜 (YYYY-MM-DD)
- 종료일 (있는 경우)
- 담당 부서
- 설명 (1~2문장)
- 예상 예산 (원, 개략)

절기 행사(성탄절 행사, 부활절 행사 등)를 포함하고 절기 날짜에 맞추세요.`;
}

export function buildBudgetPrompt(params: {
  departments: { name: string }[];
  events: string;
  uploadAnalysis?: string;
}): string {
  return `당신은 한국 개신교 교회 재정/인력 계획 전문가입니다.

## 부서
${params.departments.map((d) => `- ${d.name}`).join("\n")}

## 연간 행사 요약
${params.events}

${params.uploadAnalysis ? `## 업로드 예산안 분석\n${params.uploadAnalysis}` : ""}

## 요청
1. 부서별 예산표를 작성해주세요 (항목, 단가, 수량, 합계, 우선순위 A/B/C, 근거)
2. 인력 배치표를 작성해주세요 (부서, 역할, 담당자(TBD), 권한)

한국 교회 현실에 맞는 합리적인 예산을 제안하세요.`;
}
