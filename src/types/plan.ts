import type { LiturgicalEvent } from "./liturgical";

export type PlanStatus = "DRAFT" | "IN_PROGRESS" | "COMPLETED";
export type EventCategory =
  | "WORSHIP"
  | "EDUCATION"
  | "MISSION"
  | "FELLOWSHIP"
  | "SERVICE"
  | "SPECIAL"
  | "RETREAT"
  | "TRAINING";

export interface QuarterlyTheme {
  quarter: number; // 1~4
  theme: string;
  description: string;
  keyVerse: string;
  keyVerseRef: string;
}

export interface MonthlyPlan {
  month: number; // 1~12
  theme: string;
  keyVerse: string;
  keyVerseRef: string;
  direction: string; // 목회 방향
  focus: string[]; // 핵심 포인트
}

export interface BibleVerseMapping {
  targetId: string; // 매핑 대상 ID
  targetType: string; // 'goal' | 'strategy' | 'program' 등
  targetName: string;
  verse: string; // 구절 내용
  verseRef: string; // 책 장:절
  connection: string; // 신학적 연결 설명
}

export interface DepartmentPlan {
  departmentId: string;
  departmentName: string;
  goals: SmartGoal[];
  kpis: KPI[];
  bibleVerses: BibleVerseMapping[];
}

export interface SmartGoal {
  id: string;
  description: string;
  specific: string;
  measurable: string;
  achievable: string;
  relevant: string;
  timeBound: string;
}

export interface KPI {
  id: string;
  name: string;
  baseline: string;
  target: string;
  measureCycle: string; // 측정 주기
}

export interface PlannedEvent {
  id: string;
  name: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  endDate?: string;
  department: string;
  description: string;
  budget?: number;
}

export interface BudgetItem {
  id: string;
  department: string;
  category: string;
  item: string;
  unitPrice: number;
  quantity: number;
  total: number;
  priority: "A" | "B" | "C";
  rationale: string;
}

export interface StaffItem {
  id: string;
  department: string;
  role: string;
  person: string;
  authority: string;
  note?: string;
}

export interface DiagnosisData {
  highlights: string[];
  weaknesses: string[];
  lessons: string[];
  improvements: string[];
  summary: string;
}

export interface AnnualPlanData {
  id?: string;
  profileId: string;
  year: number;
  vision: string;
  themeVerse: string;
  themeVerseRef: string;
  goals: string[];
  quarterlyThemes: QuarterlyTheme[];
  monthlyPlans: MonthlyPlan[];
  departmentPlans: DepartmentPlan[];
  specialEvents: PlannedEvent[];
  liturgicalEvents: LiturgicalEvent[];
  bibleVerseMapping: BibleVerseMapping[];
  previousYearDiagnosis: DiagnosisData;
  budgetPlan: BudgetItem[];
  staffPlan: StaffItem[];
  status: PlanStatus;
}
