"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePlanStore } from "@/lib/store/plan-store";
import { useProfile } from "@/lib/hooks/useProfile";
import type { BudgetItem, StaffItem } from "@/types/plan";
import { Sparkles, Loader2, Plus, Trash2, Upload } from "lucide-react";

function genId() { return Math.random().toString(36).slice(2, 10); }

export default function BudgetStaffPlan() {
  const store = usePlanStore();
  const { data: profile } = useProfile();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadAnalysis, setUploadAnalysis] = useState("");

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prompt", "이 예산안/재정 문서에서 항목별 예산, 부서별 예산, 인력 정보를 추출해주세요.");
      const res = await fetch("/api/plan/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUploadAnalysis(data.analysis);
      toast.success("예산 자료 분석 완료");
    } catch {
      toast.error("파일 분석 실패");
    } finally {
      setUploading(false);
    }
  }

  async function generate() {
    if (!profile) return;
    setLoading(true);
    try {
      const eventsStr = store.specialEvents.map((e) => `${e.date} ${e.name} (${e.department}, 예산:${e.budget ?? '미정'})`).join("\n");
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "budget",
          context: {
            departments: profile.departments,
            events: eventsStr || "없음",
            uploadAnalysis: uploadAnalysis || undefined,
          },
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.setField("budgetPlan", (data.budgetItems ?? []).map((b: any) => ({ id: genId(), ...b })));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      store.setField("staffPlan", (data.staffItems ?? []).map((s: any) => ({ id: genId(), ...s })));
      toast.success("예산/인력 계획 생성 완료");
    } catch {
      toast.error("생성 실패");
    } finally {
      setLoading(false);
    }
  }

  function addBudget() {
    const item: BudgetItem = {
      id: genId(), department: "", category: "", item: "",
      unitPrice: 0, quantity: 1, total: 0, priority: "B", rationale: "",
    };
    store.setField("budgetPlan", [...store.budgetPlan, item]);
  }

  function addStaff() {
    const item: StaffItem = {
      id: genId(), department: "", role: "", person: "TBD", authority: "",
    };
    store.setField("staffPlan", [...store.staffPlan, item]);
  }

  function updateBudget(id: string, field: keyof BudgetItem, val: string | number) {
    store.setField("budgetPlan",
      store.budgetPlan.map((b) => {
        if (b.id !== id) return b;
        const updated = { ...b, [field]: val };
        if (field === "unitPrice" || field === "quantity") {
          updated.total = (Number(updated.unitPrice) || 0) * (Number(updated.quantity) || 0);
        }
        return updated;
      })
    );
  }

  function updateStaff(id: string, field: keyof StaffItem, val: string) {
    store.setField("staffPlan",
      store.staffPlan.map((s) => (s.id === id ? { ...s, [field]: val } : s))
    );
  }

  const totalBudget = store.budgetPlan.reduce((s, b) => s + (b.total || 0), 0);

  return (
    <div className="space-y-6">
      {/* 파일 업로드 */}
      <div className="rounded-lg border border-dashed border-border p-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
          <Upload className="h-4 w-4" /> 기존 예산안 업로드 (선택사항)
        </div>
        <input type="file" accept=".pdf,.docx,.xlsx,.csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} className="text-sm" />
        {uploading && <p className="text-xs text-primary mt-1"><Loader2 className="inline h-3 w-3 animate-spin" /> 분석 중...</p>}
      </div>

      <div className="flex gap-2">
        <button onClick={generate} disabled={loading} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          AI 예산/인력 생성
        </button>
      </div>

      {/* 예산표 */}
      {store.budgetPlan.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h3 className="text-lg font-semibold">예산표</h3>
            <button onClick={addBudget} className="flex items-center gap-1 text-xs text-primary"><Plus className="h-3 w-3" /> 항목 추가</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="py-1.5 text-left">부서</th>
                  <th className="py-1.5 text-left">항목</th>
                  <th className="py-1.5 text-right">단가</th>
                  <th className="py-1.5 text-right">수량</th>
                  <th className="py-1.5 text-right">합계</th>
                  <th className="py-1.5">순위</th>
                  <th className="py-1.5 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {store.budgetPlan.map((b) => (
                  <tr key={b.id} className="border-b border-border/50">
                    <td><input value={b.department} onChange={(e) => updateBudget(b.id, "department", e.target.value)} className="w-full border-0 bg-transparent py-1 text-xs focus:outline-none" /></td>
                    <td><input value={b.item} onChange={(e) => updateBudget(b.id, "item", e.target.value)} className="w-full border-0 bg-transparent py-1 text-xs focus:outline-none" /></td>
                    <td className="text-right"><input type="number" value={b.unitPrice} onChange={(e) => updateBudget(b.id, "unitPrice", parseInt(e.target.value) || 0)} className="w-20 border-0 bg-transparent py-1 text-xs text-right focus:outline-none" /></td>
                    <td className="text-right"><input type="number" value={b.quantity} onChange={(e) => updateBudget(b.id, "quantity", parseInt(e.target.value) || 0)} className="w-12 border-0 bg-transparent py-1 text-xs text-right focus:outline-none" /></td>
                    <td className="text-right font-medium">{(b.total || 0).toLocaleString()}</td>
                    <td className="text-center">
                      <select value={b.priority} onChange={(e) => updateBudget(b.id, "priority", e.target.value)} className="border-0 bg-transparent text-xs">
                        <option value="A">A</option><option value="B">B</option><option value="C">C</option>
                      </select>
                    </td>
                    <td>
                      <button onClick={() => store.setField("budgetPlan", store.budgetPlan.filter((x) => x.id !== b.id))} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-right font-semibold text-sm">총 예산: {totalBudget.toLocaleString()}원</div>
        </section>
      )}

      {/* 인력 배치표 */}
      {store.staffPlan.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h3 className="text-lg font-semibold">인력 배치표</h3>
            <button onClick={addStaff} className="flex items-center gap-1 text-xs text-primary"><Plus className="h-3 w-3" /> 추가</button>
          </div>
          {store.staffPlan.map((s) => (
            <div key={s.id} className="flex gap-2 items-center">
              <input value={s.department} onChange={(e) => updateStaff(s.id, "department", e.target.value)} placeholder="부서" className="flex-1 rounded border border-border px-2 py-1 text-xs" />
              <input value={s.role} onChange={(e) => updateStaff(s.id, "role", e.target.value)} placeholder="역할" className="flex-1 rounded border border-border px-2 py-1 text-xs" />
              <input value={s.person} onChange={(e) => updateStaff(s.id, "person", e.target.value)} placeholder="담당자" className="w-24 rounded border border-border px-2 py-1 text-xs" />
              <input value={s.authority} onChange={(e) => updateStaff(s.id, "authority", e.target.value)} placeholder="권한" className="flex-1 rounded border border-border px-2 py-1 text-xs" />
              <button onClick={() => store.setField("staffPlan", store.staffPlan.filter((x) => x.id !== s.id))} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
