import type { WorshipType } from "@/types/profile";
import type { LiturgicalEvent } from "@/types/liturgical";
import type { MonthlyPlan, QuarterlyTheme } from "@/types/plan";

const WORSHIP_LABELS: Record<WorshipType, string> = {
  SUNDAY_MAIN: "주일대예배",
  SUNDAY_AFTERNOON: "오후예배",
  WEDNESDAY: "수요예배",
  FRIDAY: "금요예배",
  DAWN: "새벽예배",
};

export function buildFrameworkPrompt(params: {
  denomination: string;
  churchSize: string;
  vision: string;
  themeVerse: string;
  goals: string[];
  liturgicalEvents: LiturgicalEvent[];
  monthlyPlans: MonthlyPlan[];
  worshipConfigs: { type: WorshipType; style: string; bibleBook?: string }[];
}): string {
  const eventsText = params.liturgicalEvents
    .map((e) => {
      const d = e.date instanceof Date ? e.date.toISOString().split("T")[0] : String(e.date).split("T")[0];
      return `${d} - ${e.nameKo} (${e.color})`;
    })
    .join("\n");

  const monthlyText = params.monthlyPlans
    .map((m) => `${m.month}월: ${m.theme} (${m.keyVerseRef})`)
    .join("\n");

  const configText = params.worshipConfigs
    .map((c) => `- ${WORSHIP_LABELS[c.type]}: ${c.style}${c.bibleBook ? ` (${c.bibleBook})` : ""}`)
    .join("\n");

  return `당신은 한국 개신교 설교계획 전문가입니다.

## 교회 정보
- 교단: ${params.denomination}
- 규모: ${params.churchSize}
- 비전: ${params.vision}
- 주제 성구: ${params.themeVerse}
- 목표: ${params.goals.join(", ")}

## 예배별 설교 방식
${configText}

## 교회력 절기
${eventsText}

## 월별 목회 주제
${monthlyText}

## 요청
52주 연간 설교 골격 프레임워크를 생성해주세요.
각 주(week)마다:
- weekNumber (1~52)
- startDate (YYYY-MM-DD, 해당 주 월요일)
- endDate (YYYY-MM-DD, 해당 주 일요일)
- liturgicalSeason (해당 절기 또는 "ORDINARY")
- monthlyTheme (해당 월 주제)
- suggestedTheme (해당 주 추천 주제/방향)

절기 주간은 해당 절기에 맞는 주제를 반드시 반영하세요.
성경 구절은 개역개정 기준, 실제 존재하는 장절만 사용하세요.`;
}

export function buildWeeklySermonPrompt(params: {
  worshipType: WorshipType;
  quarter: number;
  style: string;
  bibleBook?: string;
  framework: string; // 해당 분기 골격 (JSON)
  liturgicalEvents: string;
  monthlyThemes: string;
  previousLastSermon?: string;
}): string {
  const label = WORSHIP_LABELS[params.worshipType];

  return `당신은 한국 개신교 설교계획 전문가입니다.

## 예배 유형: ${label}
## 분기: ${params.quarter}분기 (13주)
## 설교 방식: ${params.style}
${params.bibleBook ? `## 강해설교 성경: ${params.bibleBook}` : ""}

## 해당 분기 골격 프레임워크
${params.framework}

## 교회력 절기
${params.liturgicalEvents}

## 월별 주제
${params.monthlyThemes}

${params.previousLastSermon ? `## 이전 분기 마지막 설교\n${params.previousLastSermon}` : ""}

## 요청
이 분기 13회 설교를 생성해주세요.

각 설교:
- date: YYYY-MM-DD (해당 예배일)
- title: 설교 제목
- bibleReference: 개역개정 기준 (예: "창 1:1-31")
- bibleBook: 성경책 약칭
- bibleChapter: 장 번호
- bibleVerseStart: 시작 절
- bibleVerseEnd: 끝 절 (단일 절이면 시작과 동일)
- keyMessage: 핵심 메시지 (1~2문장)
- liturgicalSeason: 해당 절기 (없으면 "ORDINARY")
- seriesName: 시리즈명 (강해설교 시 성경책명)

규칙:
1. 본문은 의미 단락 단위로 분할 (기계적 장/절 분할 금지)
2. 동일 예배 내 같은 본문 재사용 금지
3. 절기 해당 주일은 반드시 절기 본문 사용
4. 성경 구절은 반드시 실제 존재하는 장절만 사용
5. 강해설교는 이전 분기 이어서 진행`;
}

export function buildDawnSermonPrompt(params: {
  month: number;
  monthlyTheme: string;
  monthlyKeyVerse: string;
  weeklySermons: string; // 해당 월 주일/수요/금요 설교 목록
  liturgicalEvents: string;
  daysInMonth: number;
  previousLastSermon?: string;
  year: number;
}): string {
  return `당신은 한국 개신교 새벽예배 설교계획 전문가입니다.

## ${params.month}월 새벽예배 (${params.daysInMonth}일)
## 월별 주제: ${params.monthlyTheme}
## 핵심 성구: ${params.monthlyKeyVerse}

## 해당 월 주간 예배 설교 (참조용)
${params.weeklySermons}

## 해당 월 교회력 절기
${params.liturgicalEvents}

${params.previousLastSermon ? `## 이전 월 마지막 새벽설교\n${params.previousLastSermon}` : ""}

## 요청
${params.year}년 ${params.month}월 1일부터 ${params.daysInMonth}일까지, 매일 ${params.daysInMonth}회 새벽예배 설교를 생성해주세요.

각 설교:
- date: YYYY-MM-DD
- title: 설교 제목
- bibleReference: 개역개정 기준
- bibleBook: 성경책 약칭
- bibleChapter: 장 번호
- bibleVerseStart: 시작 절
- bibleVerseEnd: 끝 절
- keyMessage: 핵심 메시지 (1문장)
- liturgicalSeason: 해당 절기

규칙:
1. 월별 주제에 맞는 성경 본문을 매일 배정
2. 주간예배와 보완적 관계 (겹치지 않으면서 맥락 연결)
3. 의미 단락 단위 (5~15절 적정)
4. 절기 기간은 절기에 맞는 본문
5. 성경 구절은 반드시 실제 존재하는 장절만 사용`;
}
