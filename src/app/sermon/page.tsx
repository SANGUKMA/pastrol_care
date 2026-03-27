"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useProfile } from "@/lib/hooks/useProfile";
import type { SermonConfig } from "@/types/sermon";
import type { WorshipType } from "@/types/profile";
import { Loader2, Play } from "lucide-react";

const STYLE_OPTIONS = [
  { value: "EXPOSITORY", label: "강해설교" },
  { value: "TOPICAL", label: "주제별 설교" },
  { value: "LITURGICAL", label: "교회력 기반" },
] as const;

const WORSHIP_LABELS: Record<WorshipType, string> = {
  SUNDAY_MAIN: "주일대예배",
  SUNDAY_AFTERNOON: "오후예배",
  WEDNESDAY: "수요예배",
  FRIDAY: "금요예배",
  DAWN: "새벽예배",
};

interface PlanOption {
  id: string;
  year: number;
  vision: string;
}

export default function SermonPage() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [year, setYear] = useState(new Date().getFullYear() + 1);
  const [configs, setConfigs] = useState<SermonConfig[]>([
    { worshipType: "SUNDAY_MAIN", style: "EXPOSITORY" },
    { worshipType: "SUNDAY_AFTERNOON", style: "TOPICAL" },
    { worshipType: "WEDNESDAY", style: "TOPICAL" },
    { worshipType: "FRIDAY", style: "TOPICAL" },
  ]);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetch("/api/plan")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPlans(data.map((p: PlanOption) => ({ id: p.id, year: p.year, vision: p.vision })));
          if (data.length > 0) {
            setSelectedPlanId(data[0].id);
            setYear(data[0].year);
          }
        }
      });
  }, []);

  function updateConfig(type: WorshipType, field: keyof SermonConfig, value: string) {
    setConfigs((prev) =>
      prev.map((c) => (c.worshipType === type ? { ...c, [field]: value } : c))
    );
  }

  async function handleGenerate() {
    if (!selectedPlanId) {
      toast.error("목회계획을 선택하세요");
      return;
    }

    setGenerating(true);
    setProgress(0);
    setStatusMsg("생성 시작...");

    try {
      const res = await fetch("/api/sermon/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          annualPlanId: selectedPlanId,
          year,
          configs,
        }),
      });

      if (!res.ok || !res.body) throw new Error("API 오류");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              setProgress(data.progress ?? 0);
              setStatusMsg(data.message ?? "");

              if (data.phase === "DONE") {
                toast.success("설교일정 생성 완료!");
                router.push(`/sermon/${selectedPlanId}`);
                return;
              }
              if (data.phase === "ERROR") {
                toast.error(data.message);
              }
            } catch {
              // skip parse errors
            }
          }
        }
      }
    } catch (err) {
      toast.error(`생성 실패: ${err}`);
    } finally {
      setGenerating(false);
    }
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        먼저 교회 프로필을 등록해주세요.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">설교일정 생성</h1>
        <p className="text-sm text-muted-foreground mt-1">
          573회 연간 설교일정을 AI로 생성합니다
        </p>
      </div>

      {/* 목회계획 선택 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b border-border pb-2">
          연동할 목회계획
        </h2>
        {plans.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            먼저 목회계획을 생성해주세요.
          </p>
        ) : (
          <select
            value={selectedPlanId}
            onChange={(e) => {
              setSelectedPlanId(e.target.value);
              const p = plans.find((p) => p.id === e.target.value);
              if (p) setYear(p.year);
            }}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.year}년 - {p.vision}
              </option>
            ))}
          </select>
        )}
      </section>

      {/* 예배별 설교 방식 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold border-b border-border pb-2">
          예배별 설교 방식
        </h2>
        <div className="space-y-3">
          {configs.map((cfg) => (
            <div
              key={cfg.worshipType}
              className="flex items-center gap-4 rounded-lg border border-border p-3"
            >
              <span className="text-sm font-medium w-28">
                {WORSHIP_LABELS[cfg.worshipType]}
              </span>
              <select
                value={cfg.style}
                onChange={(e) => updateConfig(cfg.worshipType, "style", e.target.value)}
                className="flex-1 rounded-lg border border-border px-3 py-1.5 text-sm"
              >
                {STYLE_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              {cfg.style === "EXPOSITORY" && (
                <input
                  type="text"
                  placeholder="성경책 (예: 창세기)"
                  value={cfg.bibleBook ?? ""}
                  onChange={(e) => updateConfig(cfg.worshipType, "bibleBook", e.target.value)}
                  className="w-36 rounded-lg border border-border px-3 py-1.5 text-sm"
                />
              )}
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            * 새벽예배는 월별 목회 주제에 자동 연동됩니다
          </p>
        </div>
      </section>

      {/* 생성 버튼 / 진행률 */}
      {generating ? (
        <div className="space-y-3">
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-center text-muted-foreground">
            <Loader2 className="inline h-4 w-4 animate-spin mr-1" />
            {statusMsg} ({progress}%)
          </p>
        </div>
      ) : (
        <button
          onClick={handleGenerate}
          disabled={!selectedPlanId}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          설교일정 생성 시작 (약 3~5분 소요)
        </button>
      )}
    </div>
  );
}
