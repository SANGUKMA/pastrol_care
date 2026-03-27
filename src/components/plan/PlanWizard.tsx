"use client";

import { usePlanStore } from "@/lib/store/plan-store";
import { cn } from "@/lib/utils/cn";
import { Check } from "lucide-react";
import dynamic from "next/dynamic";

const VisionForm = dynamic(() => import("./VisionForm"));
const DiagnosisForm = dynamic(() => import("./DiagnosisForm"));
const LiturgicalCalendar = dynamic(() => import("./LiturgicalCalendar"));
const QuarterlyThemeEditor = dynamic(() => import("./QuarterlyThemeEditor"));
const DepartmentKPI = dynamic(() => import("./DepartmentKPI"));
const EventScheduler = dynamic(() => import("./EventScheduler"));
const BudgetStaffPlan = dynamic(() => import("./BudgetStaffPlan"));

const STEPS = [
  { num: 1, label: "비전/사명" },
  { num: 2, label: "전년도 진단" },
  { num: 3, label: "교회력 절기" },
  { num: 4, label: "분기/월별 주제" },
  { num: 5, label: "부서별 KPI" },
  { num: 6, label: "행사/프로그램" },
  { num: 7, label: "예산/인력" },
];

interface PlanWizardProps {
  onComplete: () => void;
}

export default function PlanWizard({ onComplete }: PlanWizardProps) {
  const { step, setStep, nextStep, prevStep } = usePlanStore();

  const StepComponent = [
    null,
    VisionForm,
    DiagnosisForm,
    LiturgicalCalendar,
    QuarterlyThemeEditor,
    DepartmentKPI,
    EventScheduler,
    BudgetStaffPlan,
  ][step];

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <nav className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((s) => (
          <button
            key={s.num}
            onClick={() => setStep(s.num)}
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              step === s.num
                ? "bg-primary text-primary-foreground"
                : s.num < step
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
            )}
          >
            {s.num < step ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-current/20 text-[10px]">
                {s.num}
              </span>
            )}
            {s.label}
          </button>
        ))}
      </nav>

      {/* Step content */}
      <div className="min-h-[400px]">
        {StepComponent && <StepComponent />}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between border-t border-border pt-4">
        <button
          onClick={prevStep}
          disabled={step === 1}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-30"
        >
          이전
        </button>

        {step < 7 ? (
          <button
            onClick={nextStep}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            다음
          </button>
        ) : (
          <button
            onClick={onComplete}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            계획 저장
          </button>
        )}
      </div>
    </div>
  );
}
