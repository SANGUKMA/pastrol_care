"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePlanStore } from "@/lib/store/plan-store";
import { useProfile } from "@/lib/hooks/useProfile";
import { CHURCH_SIZES } from "@/lib/utils/constants";
import type { PlannedEvent, EventCategory } from "@/types/plan";
import { Sparkles, Loader2, Plus, Trash2 } from "lucide-react";

function genId() { return Math.random().toString(36).slice(2, 10); }

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: "WORSHIP", label: "예배" },
  { value: "EDUCATION", label: "교육" },
  { value: "MISSION", label: "선교" },
  { value: "FELLOWSHIP", label: "교제" },
  { value: "SERVICE", label: "봉사" },
  { value: "SPECIAL", label: "특별" },
  { value: "RETREAT", label: "수련회" },
  { value: "TRAINING", label: "훈련" },
];

export default function EventScheduler() {
  const store = usePlanStore();
  const { data: profile } = useProfile();
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!profile) return;
    setLoading(true);
    try {
      const size = CHURCH_SIZES.find((s) => s.value === profile.churchSize);
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "events",
          context: {
            vision: store.vision,
            quarterlyThemes: store.quarterlyThemes.map((qt) => `${qt.quarter}분기: ${qt.theme}`).join("\n"),
            departments: profile.departments,
            churchSize: size?.label ?? profile.churchSize,
            liturgicalEvents: store.liturgicalEvents
              .map((e) => {
                const d = e.date instanceof Date ? e.date.toISOString().split("T")[0] : String(e.date).split("T")[0];
                return `${d} - ${e.nameKo}`;
              })
              .join("\n"),
          },
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const events = (data.events ?? []).map((ev: any) => ({ id: genId(), ...ev }));
      store.setField("specialEvents", events);
      toast.success(`${events.length}개 행사 생성 완료`);
    } catch {
      toast.error("행사 생성 실패");
    } finally {
      setLoading(false);
    }
  }

  function addEvent() {
    const ev: PlannedEvent = {
      id: genId(), name: "", category: "SPECIAL",
      date: `${store.year}-01-01`, department: "", description: "",
    };
    store.setField("specialEvents", [...store.specialEvents, ev]);
  }

  function removeEvent(id: string) {
    store.setField("specialEvents", store.specialEvents.filter((e) => e.id !== id));
  }

  function updateEvent(id: string, field: keyof PlannedEvent, val: string | number) {
    store.setField("specialEvents",
      store.specialEvents.map((e) => (e.id === id ? { ...e, [field]: val } : e))
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          AI 행사 생성
        </button>
        <button
          onClick={addEvent}
          className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          <Plus className="h-4 w-4" /> 수동 추가
        </button>
      </div>

      {store.specialEvents.length > 0 && (
        <div className="space-y-3">
          {store.specialEvents.map((ev) => (
            <div key={ev.id} className="rounded-lg border border-border p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  value={ev.name}
                  onChange={(e) => updateEvent(ev.id, "name", e.target.value)}
                  placeholder="행사명"
                  className="flex-1 rounded border border-border px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <select
                  value={ev.category}
                  onChange={(e) => updateEvent(ev.id, "category", e.target.value)}
                  className="rounded border border-border px-2 py-1.5 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <button onClick={() => removeEvent(ev.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={ev.date}
                  onChange={(e) => updateEvent(ev.id, "date", e.target.value)}
                  className="rounded border border-border px-2 py-1 text-xs"
                />
                <input
                  value={ev.department}
                  onChange={(e) => updateEvent(ev.id, "department", e.target.value)}
                  placeholder="담당 부서"
                  className="flex-1 rounded border border-border px-2 py-1 text-xs"
                />
                <input
                  type="number"
                  value={ev.budget ?? ""}
                  onChange={(e) => updateEvent(ev.id, "budget", parseInt(e.target.value) || 0)}
                  placeholder="예산(원)"
                  className="w-28 rounded border border-border px-2 py-1 text-xs"
                />
              </div>
              <textarea
                value={ev.description}
                onChange={(e) => updateEvent(ev.id, "description", e.target.value)}
                placeholder="설명"
                rows={1}
                className="w-full rounded border border-border px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
