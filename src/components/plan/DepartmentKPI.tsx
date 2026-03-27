"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePlanStore } from "@/lib/store/plan-store";
import { useProfile } from "@/lib/hooks/useProfile";
import { Sparkles, Loader2 } from "lucide-react";

function genId() { return Math.random().toString(36).slice(2, 10); }

export default function DepartmentKPI() {
  const store = usePlanStore();
  const { data: profile } = useProfile();
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!profile) return;
    setLoading(true);
    try {
      // KPI 생성
      const kpiRes = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "kpi",
          context: {
            departments: profile.departments,
            vision: store.vision,
            quarterlyThemes: store.quarterlyThemes.map((qt) => `${qt.quarter}분기: ${qt.theme}`).join("\n"),
            diagnosis: store.diagnosis.summary || undefined,
          },
        }),
      });
      if (!kpiRes.ok) throw new Error();
      const kpiData = await kpiRes.json();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const plans = kpiData.departmentPlans.map((dp: any) => {
        const dept = profile.departments.find((d) => d.name === dp.departmentName);
        return {
          departmentId: dept?.id ?? genId(),
          departmentName: dp.departmentName,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          goals: dp.goals.map((g: any) => ({ id: genId(), ...g })),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          kpis: dp.kpis.map((k: any) => ({ id: genId(), ...k })),
          bibleVerses: [],
        };
      });

      store.setField("departmentPlans", plans);
      toast.success("부서별 KPI 생성 완료");

      // 증거구절 매핑
      const items = plans.flatMap(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (dp: any) => dp.goals.map((g: any) => ({
          id: g.id, type: "goal", name: `[${dp.departmentName}] ${g.description}`,
        }))
      );

      if (items.length > 0) {
        const verseRes = await fetch("/api/plan/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "verses", context: { items } }),
        });
        if (verseRes.ok) {
          const verseData = await verseRes.json();
          store.setField("bibleVerseMapping", verseData.mappings ?? []);
          toast.success("증거구절 매핑 완료");
        }
      }
    } catch {
      toast.error("KPI 생성 실패");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <button
        onClick={generate}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        AI KPI + 증거구절 생성
      </button>

      {store.departmentPlans.map((dp, dpIdx) => (
        <div key={dp.departmentId} className="rounded-lg border border-border p-4 space-y-3">
          <h3 className="font-semibold">{dp.departmentName}</h3>

          {/* Goals */}
          {dp.goals.map((g, gIdx) => (
            <div key={g.id} className="border-l-2 border-primary/30 pl-3 space-y-1">
              <input
                value={g.description}
                onChange={(e) => {
                  const next = [...store.departmentPlans];
                  next[dpIdx].goals[gIdx] = { ...g, description: e.target.value };
                  store.setField("departmentPlans", next);
                }}
                className="w-full rounded border border-border px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="grid grid-cols-2 gap-1 text-xs">
                <span className="text-muted-foreground">측정: {g.measurable}</span>
                <span className="text-muted-foreground">기한: {g.timeBound}</span>
              </div>

              {/* Verse mappings for this goal */}
              {store.bibleVerseMapping
                .filter((v) => v.targetId === g.id)
                .map((v, vi) => (
                  <div key={vi} className="rounded bg-muted/50 px-2 py-1.5 text-xs">
                    <span className="font-medium text-primary">{v.verseRef}</span> - {v.verse}
                    <div className="text-muted-foreground mt-0.5">{v.connection}</div>
                  </div>
                ))}
            </div>
          ))}

          {/* KPIs */}
          {dp.kpis.length > 0 && (
            <div className="mt-2">
              <h4 className="text-xs font-semibold text-muted-foreground mb-1">KPI</h4>
              {dp.kpis.map((k) => (
                <div key={k.id} className="text-xs">
                  {k.name}: {k.baseline} → {k.target} ({k.measureCycle})
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
