"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useProfile, useSaveProfile } from "@/lib/hooks/useProfile";
import {
  DENOMINATIONS,
  CHURCH_SIZES,
  DEFAULT_DEPARTMENTS,
  DEFAULT_WORSHIP_SERVICES,
} from "@/lib/utils/constants";
import type { ChurchProfileData, Department, WorshipService } from "@/types/profile";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function ChurchProfileForm() {
  const router = useRouter();
  const { data: existing, isLoading } = useProfile();
  const saveMutation = useSaveProfile();

  const [form, setForm] = useState<ChurchProfileData>({
    churchName: "",
    denomination: "PRESBYTERIAN_TONGHAP",
    pastorName: "",
    churchSize: "MEDIUM",
    memberCount: undefined,
    departments: DEFAULT_DEPARTMENTS.map((name) => ({
      id: generateId(),
      name,
    })),
    worshipServices: DEFAULT_WORSHIP_SERVICES,
  });

  useEffect(() => {
    if (existing) {
      setForm(existing);
    }
  }, [existing]);

  function updateField<K extends keyof ChurchProfileData>(
    key: K,
    value: ChurchProfileData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addDepartment() {
    setForm((prev) => ({
      ...prev,
      departments: [...prev.departments, { id: generateId(), name: "" }],
    }));
  }

  function removeDepartment(id: string) {
    setForm((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d.id !== id),
    }));
  }

  function updateDepartment(id: string, name: string) {
    setForm((prev) => ({
      ...prev,
      departments: prev.departments.map((d) =>
        d.id === id ? { ...d, name } : d
      ),
    }));
  }

  function toggleWorship(type: string) {
    setForm((prev) => ({
      ...prev,
      worshipServices: prev.worshipServices.map((ws) =>
        ws.type === type ? { ...ws, enabled: !ws.enabled } : ws
      ),
    }));
  }

  function updateWorshipTime(type: string, time: string) {
    setForm((prev) => ({
      ...prev,
      worshipServices: prev.worshipServices.map((ws) =>
        ws.type === type ? { ...ws, time } : ws
      ),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveMutation.mutateAsync(form);
      toast.success("프로필이 저장되었습니다");
      router.push("/");
    } catch {
      toast.error("저장에 실패했습니다");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-8">
      {/* 기본 정보 */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold border-b border-border pb-2">
          기본 정보
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">교회명 *</label>
            <input
              type="text"
              value={form.churchName}
              onChange={(e) => updateField("churchName", e.target.value)}
              placeholder="예: 새소망교회"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">담임목사 *</label>
            <input
              type="text"
              value={form.pastorName}
              onChange={(e) => updateField("pastorName", e.target.value)}
              placeholder="예: 김목사"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">교단 *</label>
            <select
              value={form.denomination}
              onChange={(e) => updateField("denomination", e.target.value as ChurchProfileData["denomination"])}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {DENOMINATIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">교회 규모 *</label>
            <select
              value={form.churchSize}
              onChange={(e) => updateField("churchSize", e.target.value as ChurchProfileData["churchSize"])}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {CHURCH_SIZES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label} ({s.range})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">교인 수</label>
            <input
              type="number"
              value={form.memberCount ?? ""}
              onChange={(e) =>
                updateField(
                  "memberCount",
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
              placeholder="선택 입력"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </section>

      {/* 부서 목록 */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h2 className="text-lg font-semibold">부서 목록</h2>
          <button
            type="button"
            onClick={addDepartment}
            className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            부서 추가
          </button>
        </div>

        <div className="space-y-2">
          {form.departments.map((dept) => (
            <div key={dept.id} className="flex items-center gap-2">
              <input
                type="text"
                value={dept.name}
                onChange={(e) => updateDepartment(dept.id, e.target.value)}
                placeholder="부서명"
                className="flex-1 rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                onClick={() => removeDepartment(dept.id)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 예배 시간 */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold border-b border-border pb-2">
          예배 시간 설정
        </h2>

        <div className="space-y-3">
          {form.worshipServices.map((ws) => (
            <div
              key={ws.type}
              className="flex items-center gap-4 rounded-lg border border-border p-3"
            >
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={ws.enabled}
                  onChange={() => toggleWorship(ws.type)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span className="text-sm font-medium w-24">{ws.name}</span>
              </label>
              <input
                type="time"
                value={ws.time}
                onChange={(e) => updateWorshipTime(ws.type, e.target.value)}
                disabled={!ws.enabled}
                className="rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 저장 */}
      <button
        type="submit"
        disabled={saveMutation.isPending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {saveMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {existing ? "프로필 수정" : "프로필 저장"}
      </button>
    </form>
  );
}
