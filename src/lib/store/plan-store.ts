import { create } from "zustand";
import type { QuarterlyTheme, MonthlyPlan, DepartmentPlan, PlannedEvent, BudgetItem, StaffItem, DiagnosisData, BibleVerseMapping } from "@/types/plan";
import type { LiturgicalEvent } from "@/types/liturgical";

export interface PlanWizardState {
  step: number;
  profileId: string;
  year: number;

  // Step 1: 비전
  vision: string;
  themeVerse: string;
  themeVerseRef: string;
  goals: string[];

  // Step 2: 진단
  diagnosis: DiagnosisData;
  uploadAnalyses: string[];

  // Step 3: 교회력
  liturgicalEvents: LiturgicalEvent[];

  // Step 4: 분기/월별 주제
  quarterlyThemes: QuarterlyTheme[];
  monthlyPlans: MonthlyPlan[];

  // Step 5: 부서별 KPI + 증거구절
  departmentPlans: DepartmentPlan[];
  bibleVerseMapping: BibleVerseMapping[];

  // Step 6: 행사
  specialEvents: PlannedEvent[];

  // Step 7: 예산/인력
  budgetPlan: BudgetItem[];
  staffPlan: StaffItem[];

  // Loading states
  isGenerating: boolean;

  // Actions
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setField: <K extends keyof PlanWizardState>(key: K, value: PlanWizardState[K]) => void;
  reset: () => void;
}

const initialDiagnosis: DiagnosisData = {
  highlights: [],
  weaknesses: [],
  lessons: [],
  improvements: [],
  summary: "",
};

export const usePlanStore = create<PlanWizardState>((set) => ({
  step: 1,
  profileId: "",
  year: new Date().getFullYear() + 1,
  vision: "",
  themeVerse: "",
  themeVerseRef: "",
  goals: [],
  diagnosis: initialDiagnosis,
  uploadAnalyses: [],
  liturgicalEvents: [],
  quarterlyThemes: [],
  monthlyPlans: [],
  departmentPlans: [],
  bibleVerseMapping: [],
  specialEvents: [],
  budgetPlan: [],
  staffPlan: [],
  isGenerating: false,

  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 7) })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),
  setField: (key, value) => set({ [key]: value } as Partial<PlanWizardState>),
  reset: () =>
    set({
      step: 1,
      vision: "",
      themeVerse: "",
      themeVerseRef: "",
      goals: [],
      diagnosis: initialDiagnosis,
      uploadAnalyses: [],
      liturgicalEvents: [],
      quarterlyThemes: [],
      monthlyPlans: [],
      departmentPlans: [],
      bibleVerseMapping: [],
      specialEvents: [],
      budgetPlan: [],
      staffPlan: [],
      isGenerating: false,
    }),
}));
