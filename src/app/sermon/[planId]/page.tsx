"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import type { SermonData } from "@/types/sermon";
import type { WorshipType } from "@/types/profile";
import { cn } from "@/lib/utils/cn";
import { Loader2, Edit3, Check, X } from "lucide-react";

const WORSHIP_TABS: { value: WorshipType | "ALL"; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "SUNDAY_MAIN", label: "주일대예배" },
  { value: "SUNDAY_AFTERNOON", label: "오후예배" },
  { value: "WEDNESDAY", label: "수요예배" },
  { value: "FRIDAY", label: "금요예배" },
  { value: "DAWN", label: "새벽예배" },
];

export default function SermonListPage() {
  const { planId } = useParams<{ planId: string }>();
  const [sermons, setSermons] = useState<SermonData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<WorshipType | "ALL">("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<SermonData>>({});

  useEffect(() => {
    fetch(`/api/sermon?planId=${planId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.sermons) setSermons(data.sermons);
      })
      .finally(() => setLoading(false));
  }, [planId]);

  const filtered = filter === "ALL" ? sermons : sermons.filter((s) => s.worshipType === filter);

  function startEdit(sermon: SermonData) {
    setEditingId(sermon.id!);
    setEditData({
      title: sermon.title,
      bibleReference: sermon.bibleReference,
      keyMessage: sermon.keyMessage,
    });
  }

  async function saveEdit() {
    if (!editingId) return;
    try {
      await fetch("/api/sermon", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId, ...editData }),
      });
      setSermons((prev) =>
        prev.map((s) =>
          s.id === editingId ? { ...s, ...editData, isEdited: true } : s
        )
      );
      setEditingId(null);
      toast.success("수정 완료");
    } catch {
      toast.error("수정 실패");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">설교 일정표</h1>
        <p className="text-sm text-muted-foreground mt-1">
          총 {sermons.length}회 설교
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {WORSHIP_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setFilter(t.value)}
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              filter === t.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
            {t.value !== "ALL" && (
              <span className="ml-1 opacity-70">
                ({sermons.filter((s) => s.worshipType === t.value).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="py-2 pr-3">날짜</th>
              <th className="py-2 pr-3">절기</th>
              <th className="py-2 pr-3">본문</th>
              <th className="py-2 pr-3">제목</th>
              <th className="py-2 pr-3">핵심 메시지</th>
              <th className="py-2 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((sermon) => (
              <tr key={sermon.id ?? sermon.orderIndex} className="border-b border-border/50">
                {editingId === sermon.id ? (
                  <>
                    <td className="py-2 pr-3 whitespace-nowrap">{sermon.date}</td>
                    <td className="py-2 pr-3 text-xs">{sermon.liturgicalSeason}</td>
                    <td className="py-2 pr-3">
                      <input
                        value={editData.bibleReference ?? ""}
                        onChange={(e) => setEditData((d) => ({ ...d, bibleReference: e.target.value }))}
                        className="w-full rounded border border-border px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        value={editData.title ?? ""}
                        onChange={(e) => setEditData((d) => ({ ...d, title: e.target.value }))}
                        className="w-full rounded border border-border px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        value={editData.keyMessage ?? ""}
                        onChange={(e) => setEditData((d) => ({ ...d, keyMessage: e.target.value }))}
                        className="w-full rounded border border-border px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2 flex gap-1">
                      <button onClick={saveEdit} className="text-primary">
                        <Check className="h-4 w-4" />
                      </button>
                      <button onClick={() => setEditingId(null)} className="text-muted-foreground">
                        <X className="h-4 w-4" />
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-2 pr-3 whitespace-nowrap">{sermon.date}</td>
                    <td className="py-2 pr-3 text-xs text-muted-foreground">{sermon.liturgicalSeason || "-"}</td>
                    <td className="py-2 pr-3 font-mono text-xs">{sermon.bibleReference}</td>
                    <td className="py-2 pr-3 font-medium">
                      {sermon.title}
                      {sermon.isEdited && (
                        <span className="ml-1 text-xs text-primary">(수정됨)</span>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-xs text-muted-foreground max-w-xs truncate">
                      {sermon.keyMessage}
                    </td>
                    <td className="py-2">
                      <button onClick={() => startEdit(sermon)} className="text-muted-foreground hover:text-primary">
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
