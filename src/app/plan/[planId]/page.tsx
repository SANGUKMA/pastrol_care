"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { Loader2 } from "lucide-react";
import type { AnnualPlanData } from "@/types/plan";

const TABS = [
  { key: "overview", label: "개요" },
  { key: "quarterly", label: "분기별" },
  { key: "monthly", label: "월별" },
  { key: "department", label: "부서별" },
  { key: "events", label: "행사" },
  { key: "budget", label: "예산" },
];

export default function PlanDetailPage() {
  const { planId } = useParams<{ planId: string }>();
  const [plan, setPlan] = useState<AnnualPlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    fetch(`/api/plan?id=${planId}`)
      .then((r) => r.json())
      .then(setPlan)
      .finally(() => setLoading(false));
  }, [planId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!plan) {
    return <div className="text-center py-20 text-muted-foreground">계획을 찾을 수 없습니다.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{plan.year}년 목회계획</h1>
        <p className="text-sm text-muted-foreground mt-1">{plan.vision}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              tab === t.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="min-h-[300px]">
        {tab === "overview" && <OverviewTab plan={plan} />}
        {tab === "quarterly" && <QuarterlyTab plan={plan} />}
        {tab === "monthly" && <MonthlyTab plan={plan} />}
        {tab === "department" && <DepartmentTab plan={plan} />}
        {tab === "events" && <EventsTab plan={plan} />}
        {tab === "budget" && <BudgetTab plan={plan} />}
      </div>
    </div>
  );
}

function OverviewTab({ plan }: { plan: AnnualPlanData }) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border p-6">
        <h2 className="text-lg font-semibold mb-2">비전</h2>
        <p className="text-xl font-bold text-primary">{plan.vision}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {plan.themeVerseRef} - {plan.themeVerse}
        </p>
      </div>

      <div className="rounded-xl border border-border p-6">
        <h2 className="text-lg font-semibold mb-3">연간 목표</h2>
        <ol className="space-y-2">
          {plan.goals.map((g, i) => (
            <li key={i} className="flex gap-2 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {i + 1}
              </span>
              {g}
            </li>
          ))}
        </ol>
      </div>

      {plan.previousYearDiagnosis?.summary && (
        <div className="rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold mb-2">전년도 진단 요약</h2>
          <p className="text-sm text-muted-foreground">{plan.previousYearDiagnosis.summary}</p>
        </div>
      )}
    </div>
  );
}

function QuarterlyTab({ plan }: { plan: AnnualPlanData }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {plan.quarterlyThemes.map((qt) => (
        <div key={qt.quarter} className="rounded-xl border border-border p-5">
          <div className="text-xs font-medium text-primary mb-1">{qt.quarter}분기</div>
          <h3 className="font-semibold">{qt.theme}</h3>
          <p className="text-sm text-muted-foreground mt-1">{qt.description}</p>
          <p className="text-xs text-muted-foreground mt-2">
            {qt.keyVerseRef} - {qt.keyVerse}
          </p>
        </div>
      ))}
    </div>
  );
}

function MonthlyTab({ plan }: { plan: AnnualPlanData }) {
  return (
    <div className="space-y-4">
      {plan.monthlyPlans.map((mp) => (
        <div key={mp.month} className="rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{mp.month}월: {mp.theme}</h3>
            <span className="text-xs text-muted-foreground">{mp.keyVerseRef}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{mp.direction}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {mp.focus.map((f, i) => (
              <span key={i} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
                {f}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DepartmentTab({ plan }: { plan: AnnualPlanData }) {
  return (
    <div className="space-y-6">
      {plan.departmentPlans.map((dp) => (
        <div key={dp.departmentId} className="rounded-xl border border-border p-5">
          <h3 className="font-semibold mb-3">{dp.departmentName}</h3>
          {dp.goals.map((g, i) => (
            <div key={i} className="mb-3 border-l-2 border-primary/30 pl-3">
              <p className="text-sm font-medium">{g.description}</p>
              <div className="grid grid-cols-2 gap-1 mt-1 text-xs text-muted-foreground">
                <span>측정: {g.measurable}</span>
                <span>기한: {g.timeBound}</span>
              </div>
            </div>
          ))}
          {dp.kpis.length > 0 && (
            <div className="mt-3">
              <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">KPI</h4>
              <div className="space-y-1">
                {dp.kpis.map((k, i) => (
                  <div key={i} className="text-xs">
                    {k.name}: {k.baseline} → {k.target} ({k.measureCycle})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function EventsTab({ plan }: { plan: AnnualPlanData }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="py-2 pr-4">날짜</th>
            <th className="py-2 pr-4">행사명</th>
            <th className="py-2 pr-4">카테고리</th>
            <th className="py-2 pr-4">담당</th>
            <th className="py-2">예산</th>
          </tr>
        </thead>
        <tbody>
          {plan.specialEvents.map((ev) => (
            <tr key={ev.id} className="border-b border-border/50">
              <td className="py-2 pr-4 whitespace-nowrap">{ev.date}</td>
              <td className="py-2 pr-4 font-medium">{ev.name}</td>
              <td className="py-2 pr-4">{ev.category}</td>
              <td className="py-2 pr-4">{ev.department}</td>
              <td className="py-2">{ev.budget ? `${ev.budget.toLocaleString()}원` : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BudgetTab({ plan }: { plan: AnnualPlanData }) {
  const total = plan.budgetPlan.reduce((s, b) => s + b.total, 0);
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="py-2 pr-3">부서</th>
              <th className="py-2 pr-3">항목</th>
              <th className="py-2 pr-3 text-right">단가</th>
              <th className="py-2 pr-3 text-right">수량</th>
              <th className="py-2 pr-3 text-right">합계</th>
              <th className="py-2">우선순위</th>
            </tr>
          </thead>
          <tbody>
            {plan.budgetPlan.map((b) => (
              <tr key={b.id} className="border-b border-border/50">
                <td className="py-2 pr-3">{b.department}</td>
                <td className="py-2 pr-3">{b.item}</td>
                <td className="py-2 pr-3 text-right">{b.unitPrice.toLocaleString()}</td>
                <td className="py-2 pr-3 text-right">{b.quantity}</td>
                <td className="py-2 pr-3 text-right font-medium">{b.total.toLocaleString()}</td>
                <td className="py-2">{b.priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-right font-semibold">
        총 예산: {total.toLocaleString()}원
      </div>
    </div>
  );
}
