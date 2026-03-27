"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePlanStore } from "@/lib/store/plan-store";
import { Sparkles, Loader2 } from "lucide-react";
import type { QuarterlyTheme, MonthlyPlan } from "@/types/plan";

export default function QuarterlyThemeEditor() {
  const store = usePlanStore();
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "quarterly",
          context: {
            vision: store.vision,
            themeVerse: store.themeVerse,
            goals: store.goals,
            liturgicalEvents: store.liturgicalEvents.map((e) => ({
              ...e,
              date: e.date instanceof Date ? e.date.toISOString().split("T")[0] : String(e.date).split("T")[0],
            })),
            diagnosis: store.diagnosis.summary || undefined,
          },
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      store.setField("quarterlyThemes", data.quarterlyThemes);
      store.setField("monthlyPlans", data.monthlyPlans);
      toast.success("분기별/월별 주제 생성 완료");
    } catch {
      toast.error("생성 실패");
    } finally {
      setLoading(false);
    }
  }

  function updateQT(idx: number, field: keyof QuarterlyTheme, val: string | number) {
    const next = [...store.quarterlyThemes];
    next[idx] = { ...next[idx], [field]: val };
    store.setField("quarterlyThemes", next);
  }

  function updateMP(idx: number, field: keyof MonthlyPlan, val: string | string[] | number) {
    const next = [...store.monthlyPlans];
    next[idx] = { ...next[idx], [field]: val };
    store.setField("monthlyPlans", next);
  }

  return (
    <div className="space-y-6">
      <button
        onClick={generate}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        AI 주제 생성
      </button>

      {/* 분기별 주제 */}
      {store.quarterlyThemes.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-semibold border-b border-border pb-2">분기별 주제</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {store.quarterlyThemes.map((qt, i) => (
              <div key={qt.quarter} className="rounded-lg border border-border p-4 space-y-2">
                <div className="text-xs font-bold text-primary">{qt.quarter}분기</div>
                <input
                  value={qt.theme}
                  onChange={(e) => updateQT(i, "theme", e.target.value)}
                  className="w-full rounded border border-border px-2 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <textarea
                  value={qt.description}
                  onChange={(e) => updateQT(i, "description", e.target.value)}
                  rows={2}
                  className="w-full rounded border border-border px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={qt.keyVerseRef}
                    onChange={(e) => updateQT(i, "keyVerseRef", e.target.value)}
                    placeholder="성구 참조"
                    className="rounded border border-border px-2 py-1 text-xs"
                  />
                  <input
                    value={qt.keyVerse}
                    onChange={(e) => updateQT(i, "keyVerse", e.target.value)}
                    placeholder="성구 본문"
                    className="rounded border border-border px-2 py-1 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 월별 계획 */}
      {store.monthlyPlans.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-semibold border-b border-border pb-2">월별 계획</h3>
          {store.monthlyPlans.map((mp, i) => (
            <div key={mp.month} className="rounded-lg border border-border p-4 space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-primary w-8">{mp.month}월</span>
                <input
                  value={mp.theme}
                  onChange={(e) => updateMP(i, "theme", e.target.value)}
                  className="flex-1 rounded border border-border px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={mp.keyVerseRef}
                  onChange={(e) => updateMP(i, "keyVerseRef", e.target.value)}
                  placeholder="성구 참조"
                  className="rounded border border-border px-2 py-1 text-xs"
                />
                <input
                  value={mp.keyVerse}
                  onChange={(e) => updateMP(i, "keyVerse", e.target.value)}
                  placeholder="성구 본문"
                  className="rounded border border-border px-2 py-1 text-xs"
                />
              </div>
              <textarea
                value={mp.direction}
                onChange={(e) => updateMP(i, "direction", e.target.value)}
                rows={2}
                placeholder="목회 방향"
                className="w-full rounded border border-border px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                value={mp.focus.join(", ")}
                onChange={(e) => updateMP(i, "focus", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
                placeholder="핵심 포인트 (쉼표 구분)"
                className="w-full rounded border border-border px-2 py-1 text-xs"
              />
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
