"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePlanStore } from "@/lib/store/plan-store";
import { useProfile } from "@/lib/hooks/useProfile";
import { DENOMINATIONS, CHURCH_SIZES } from "@/lib/utils/constants";
import { Sparkles, Plus, Trash2, Loader2, Upload } from "lucide-react";

interface VisionCandidate {
  vision: string;
  themeVerse: string;
  themeVerseRef: string;
  goals: string[];
  description: string;
}

export default function VisionForm() {
  const { data: profile } = useProfile();
  const store = usePlanStore();
  const [candidates, setCandidates] = useState<VisionCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadAnalysis, setUploadAnalysis] = useState("");
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prompt", "이 교회 비전/사명 문서의 핵심 내용을 분석하고 주요 키워드와 방향성을 추출해주세요.");
      const res = await fetch("/api/plan/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUploadAnalysis(data.analysis);
      toast.success("파일 분석 완료");
    } catch {
      toast.error("파일 분석 실패");
    } finally {
      setUploading(false);
    }
  }

  async function generateVision() {
    if (!profile) return;
    setLoading(true);
    try {
      const denom = DENOMINATIONS.find((d) => d.value === profile.denomination);
      const size = CHURCH_SIZES.find((s) => s.value === profile.churchSize);
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "vision",
          context: {
            denomination: denom?.label ?? profile.denomination,
            churchSize: size?.label ?? profile.churchSize,
            pastorName: profile.pastorName,
            churchName: profile.churchName,
            uploadAnalysis: uploadAnalysis || undefined,
          },
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCandidates(data.candidates ?? []);
      toast.success("비전 추천 완료");
    } catch {
      toast.error("AI 추천 실패");
    } finally {
      setLoading(false);
    }
  }

  function selectCandidate(c: VisionCandidate) {
    store.setField("vision", c.vision);
    store.setField("themeVerse", c.themeVerse);
    store.setField("themeVerseRef", c.themeVerseRef);
    store.setField("goals", c.goals);
    toast.success("비전이 적용되었습니다");
  }

  function addGoal() {
    store.setField("goals", [...store.goals, ""]);
  }
  function removeGoal(idx: number) {
    store.setField("goals", store.goals.filter((_, i) => i !== idx));
  }
  function updateGoal(idx: number, val: string) {
    store.setField("goals", store.goals.map((g, i) => (i === idx ? val : g)));
  }

  return (
    <div className="space-y-6">
      {/* 파일 업로드 */}
      <div className="rounded-lg border border-dashed border-border p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Upload className="h-4 w-4" />
          비전/사명 관련 문서 업로드 (선택사항)
        </div>
        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUpload(f);
          }}
          className="text-sm"
        />
        {uploading && <p className="text-xs text-primary mt-1"><Loader2 className="inline h-3 w-3 animate-spin" /> 분석 중...</p>}
        {uploadAnalysis && (
          <div className="mt-2 rounded bg-muted p-3 text-xs text-muted-foreground max-h-32 overflow-y-auto">
            {uploadAnalysis}
          </div>
        )}
      </div>

      {/* AI 추천 */}
      <button
        onClick={generateVision}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        AI 비전 추천
      </button>

      {/* 후보 카드 */}
      {candidates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground">추천 비전 (클릭하여 선택)</h3>
          {candidates.map((c, i) => (
            <button
              key={i}
              onClick={() => selectCandidate(c)}
              className="w-full text-left rounded-lg border border-border p-4 hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <p className="font-semibold">{c.vision}</p>
              <p className="text-xs text-muted-foreground mt-1">{c.themeVerseRef} - {c.themeVerse}</p>
              <p className="text-sm mt-2">{c.description}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {c.goals.map((g, j) => (
                  <span key={j} className="rounded-full bg-muted px-2 py-0.5 text-xs">{g}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 비전 입력 폼 */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">비전 *</label>
          <input
            value={store.vision}
            onChange={(e) => store.setField("vision", e.target.value)}
            placeholder="예: 함께 세워가는 하나님의 나라"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">주제 성구 참조</label>
            <input
              value={store.themeVerseRef}
              onChange={(e) => store.setField("themeVerseRef", e.target.value)}
              placeholder="예: 엡 4:12-13"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">주제 성구 본문</label>
            <input
              value={store.themeVerse}
              onChange={(e) => store.setField("themeVerse", e.target.value)}
              placeholder="성구 본문 입력"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">연간 목표</label>
            <button onClick={addGoal} className="flex items-center gap-1 text-xs text-primary font-medium">
              <Plus className="h-3 w-3" /> 추가
            </button>
          </div>
          {store.goals.map((g, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
              <input
                value={g}
                onChange={(e) => updateGoal(i, e.target.value)}
                placeholder="목표 입력"
                className="flex-1 rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button onClick={() => removeGoal(i)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
