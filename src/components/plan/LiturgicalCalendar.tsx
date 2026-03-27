"use client";

import { useEffect } from "react";
import { usePlanStore } from "@/lib/store/plan-store";
import { useProfile } from "@/lib/hooks/useProfile";
import { calculateLiturgicalYear } from "@/lib/liturgical/calendar";
import { filterByDenomination } from "@/lib/liturgical/denominations";
import type { LiturgicalColor } from "@/types/liturgical";
import { CalendarDays, Check } from "lucide-react";

const COLOR_MAP: Record<LiturgicalColor, { bg: string; border?: string }> = {
  purple: { bg: "bg-[#6b21a8]" },
  white: { bg: "bg-[#fafaf9]", border: "border border-border" },
  red: { bg: "bg-[#dc2626]" },
  green: { bg: "bg-[#16a34a]" },
  black: { bg: "bg-[#171717]" },
  gold: { bg: "bg-[#ca8a04]" },
};

export default function LiturgicalCalendar() {
  const store = usePlanStore();
  const { data: profile } = useProfile();

  useEffect(() => {
    if (!profile) return;
    const allEvents = calculateLiturgicalYear(store.year);
    const filtered = filterByDenomination(allEvents, profile.denomination);
    store.setField("liturgicalEvents", filtered);
  }, [store.year, profile]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 p-3 text-sm">
        <Check className="h-4 w-4 text-primary" />
        <span>
          {store.year}년 교회력 절기가 자동 계산되었습니다 ({store.liturgicalEvents.length}개 절기)
        </span>
      </div>

      {/* 연도 선택 */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">연도:</label>
        <input
          type="number"
          value={store.year}
          onChange={(e) => store.setField("year", parseInt(e.target.value))}
          className="w-24 rounded-lg border border-border px-3 py-1.5 text-sm"
        />
      </div>

      {/* 절기 테이블 */}
      {store.liturgicalEvents.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="py-2 pr-4">날짜</th>
                <th className="py-2 pr-4">절기</th>
                <th className="py-2 pr-4">구분</th>
                <th className="py-2">전례색</th>
              </tr>
            </thead>
            <tbody>
              {store.liturgicalEvents.map((event, i) => {
                const d = event.date instanceof Date ? event.date : new Date(String(event.date));
                const colorInfo = COLOR_MAP[event.color];
                return (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-2.5 pr-4 whitespace-nowrap font-mono text-xs">
                      {d.toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })}
                    </td>
                    <td className="py-2.5 pr-4 font-medium">{event.nameKo}</td>
                    <td className="py-2.5 pr-4 text-xs text-muted-foreground">
                      {event.isMoveable ? "이동축일" : "고정축일"}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`inline-block h-3.5 w-3.5 rounded-full ${colorInfo.bg} ${colorInfo.border ?? ""}`} />
                        <span className="text-xs text-muted-foreground">{event.color}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <CalendarDays className="h-12 w-12 mx-auto mb-2 opacity-30" />
          <p>절기를 계산 중...</p>
        </div>
      )}
    </div>
  );
}
