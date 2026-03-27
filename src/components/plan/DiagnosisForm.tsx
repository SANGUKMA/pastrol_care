"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePlanStore } from "@/lib/store/plan-store";
import { Sparkles, Upload, Loader2, FileText } from "lucide-react";

export default function DiagnosisForm() {
  const store = usePlanStore();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prompt", "이 문서에서 교회 전년도 성과 데이터를 분석해주세요: 출석 현황, 헌금 통계, 새가족 현황, 주요 사역 성과, 문제점 등을 추출하세요.");
      const res = await fetch("/api/plan/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error();
      const data = await res.json();
      store.setField("uploadAnalyses", [...store.uploadAnalyses, data.analysis]);
      toast.success(`${data.fileName} 분석 완료`);
    } catch {
      toast.error("파일 분석 실패");
    } finally {
      setUploading(false);
    }
  }

  async function generateDiagnosis() {
    if (store.uploadAnalyses.length === 0) {
      toast.error("먼저 자료를 업로드하세요");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "diagnosis",
          context: { uploadAnalysis: store.uploadAnalyses.join("\n\n---\n\n") },
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      store.setField("diagnosis", data);
      toast.success("진단 분석 완료");
    } catch {
      toast.error("진단 생성 실패");
    } finally {
      setLoading(false);
    }
  }

  const d = store.diagnosis;

  return (
    <div className="space-y-6">
      {/* 파일 업로드 영역 */}
      <div className="rounded-lg border border-dashed border-border p-6 text-center">
        <Upload className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground mb-3">
          전년도 보고서, 통계 자료를 업로드하세요 (PDF, DOCX, XLSX, CSV, 이미지)
        </p>
        <input
          type="file"
          accept=".pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg"
          multiple
          onChange={(e) => {
            const files = e.target.files;
            if (files) Array.from(files).forEach(handleUpload);
          }}
          className="text-sm"
        />
        {uploading && <p className="text-xs text-primary mt-2"><Loader2 className="inline h-3 w-3 animate-spin" /> 분석 중...</p>}
      </div>

      {/* 업로드 결과 */}
      {store.uploadAnalyses.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">업로드 분석 결과 ({store.uploadAnalyses.length}건)</h3>
          {store.uploadAnalyses.map((a, i) => (
            <div key={i} className="rounded-lg bg-muted p-3 text-xs text-muted-foreground max-h-24 overflow-y-auto flex items-start gap-2">
              <FileText className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{a.slice(0, 200)}...</span>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={generateDiagnosis}
        disabled={loading || store.uploadAnalyses.length === 0}
        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        AI 진단 분석
      </button>

      {/* 진단 결과 (수정 가능) */}
      {d.summary && (
        <div className="space-y-4">
          <DiagSection label="성과 하이라이트" items={d.highlights} onChange={(v) => store.setField("diagnosis", { ...d, highlights: v })} />
          <DiagSection label="약점/미흡" items={d.weaknesses} onChange={(v) => store.setField("diagnosis", { ...d, weaknesses: v })} />
          <DiagSection label="핵심 교훈" items={d.lessons} onChange={(v) => store.setField("diagnosis", { ...d, lessons: v })} />
          <DiagSection label="개선 과제" items={d.improvements} onChange={(v) => store.setField("diagnosis", { ...d, improvements: v })} />
          <div className="space-y-1.5">
            <label className="text-sm font-medium">종합 요약</label>
            <textarea
              value={d.summary}
              onChange={(e) => store.setField("diagnosis", { ...d, summary: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      )}

      {/* 자료 없으면 수동 입력 안내 */}
      {store.uploadAnalyses.length === 0 && !d.summary && (
        <p className="text-xs text-muted-foreground">
          * 자료가 없으면 이 단계를 건너뛰고 다음으로 진행할 수 있습니다.
        </p>
      )}
    </div>
  );
}

function DiagSection({ label, items, onChange }: { label: string; items: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {items.map((item, i) => (
        <input
          key={i}
          value={item}
          onChange={(e) => {
            const next = [...items];
            next[i] = e.target.value;
            onChange(next);
          }}
          className="w-full rounded-lg border border-border px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      ))}
    </div>
  );
}
