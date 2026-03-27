"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import PlanWizard from "@/components/plan/PlanWizard";
import { usePlanStore } from "@/lib/store/plan-store";
import { useProfile } from "@/lib/hooks/useProfile";
import { Loader2 } from "lucide-react";

export default function PlanPage() {
  const router = useRouter();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { setField, reset, ...store } = usePlanStore();

  useEffect(() => {
    if (profile?.id) {
      setField("profileId", profile.id);
    }
  }, [profile, setField]);

  async function handleComplete() {
    if (!store.profileId) {
      toast.error("프로필이 필요합니다");
      return;
    }

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: store.profileId,
          year: store.year,
          vision: store.vision,
          themeVerse: store.themeVerse,
          themeVerseRef: store.themeVerseRef,
          goals: store.goals,
          quarterlyThemes: store.quarterlyThemes,
          monthlyPlans: store.monthlyPlans,
          departmentPlans: store.departmentPlans,
          specialEvents: store.specialEvents,
          liturgicalEvents: store.liturgicalEvents.map((e) => ({
            ...e,
            date: e.date instanceof Date ? e.date.toISOString() : e.date,
          })),
          bibleVerseMapping: store.bibleVerseMapping,
          previousYearDiagnosis: store.diagnosis,
          budgetPlan: store.budgetPlan,
          staffPlan: store.staffPlan,
          status: "COMPLETED",
        }),
      });

      if (!res.ok) throw new Error("저장 실패");

      const plan = await res.json();
      toast.success("목회계획이 저장되었습니다");
      reset();
      router.push(`/plan/${plan.id}`);
    } catch {
      toast.error("저장에 실패했습니다");
    }
  }

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">먼저 교회 프로필을 등록해주세요.</p>
        <button
          onClick={() => router.push("/profile")}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          프로필 등록
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">연간 목회계획 생성</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {profile.churchName} | {store.year}년 목회계획
        </p>
      </div>
      <PlanWizard onComplete={handleComplete} />
    </div>
  );
}
