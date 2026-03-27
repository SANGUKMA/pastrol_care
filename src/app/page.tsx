"use client";

import Link from "next/link";
import { useProfile } from "@/lib/hooks/useProfile";
import { DENOMINATIONS, CHURCH_SIZES } from "@/lib/utils/constants";
import { Church, BookOpen, CalendarDays, ArrowRight, Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { data: profile, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Church className="h-16 w-16 text-muted-foreground/40 mb-4" />
        <h2 className="text-xl font-semibold mb-2">환영합니다</h2>
        <p className="text-muted-foreground mb-6 max-w-sm">
          연간 목회계획과 573회 설교일정을 AI로 생성합니다.<br />
          먼저 교회 프로필을 등록해주세요.
        </p>
        <Link
          href="/profile"
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          교회 프로필 등록
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const denom = DENOMINATIONS.find((d) => d.value === profile.denomination);
  const size = CHURCH_SIZES.find((s) => s.value === profile.churchSize);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">대시보드</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {profile.churchName} 목회계획 현황
        </p>
      </div>

      {/* 프로필 요약 */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">{profile.churchName}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {denom?.label} | {size?.label} ({size?.range}) | 담임 {profile.pastorName}
              {profile.memberCount ? ` | ${profile.memberCount}명` : ""}
            </p>
          </div>
          <Link
            href="/profile"
            className="text-xs font-medium text-primary hover:underline"
          >
            수정
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {profile.departments.map((dept) => (
            <span
              key={dept.id}
              className="rounded-full bg-muted px-3 py-1 text-xs font-medium"
            >
              {dept.name}
            </span>
          ))}
        </div>
      </div>

      {/* 빠른 액션 */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/plan"
          className="group flex items-center gap-4 rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-sm transition-all"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">연간 목회계획 생성</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              7단계 위자드로 AI 목회계획 수립
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </Link>

        <Link
          href="/sermon"
          className="group flex items-center gap-4 rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-sm transition-all"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">설교일정 생성</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              573회 연간 설교일정 AI 생성
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </Link>
      </div>
    </div>
  );
}
