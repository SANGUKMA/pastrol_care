import { generateWithSchema, withRetry } from "./client";
import {
  buildFrameworkPrompt,
  buildWeeklySermonPrompt,
  buildDawnSermonPrompt,
} from "./prompts/sermon";
import {
  frameworkSchema,
  weeklySermonSchema,
  dawnSermonSchema,
} from "./schemas/sermon-schema";
import type { SermonGenerationConfig, BatchProgress, SermonData } from "@/types/sermon";
import type { WorshipType } from "@/types/profile";
import type { AnnualPlanData, MonthlyPlan } from "@/types/plan";
import type { LiturgicalEvent } from "@/types/liturgical";

const WEEKLY_TYPES: WorshipType[] = ["SUNDAY_MAIN", "SUNDAY_AFTERNOON", "WEDNESDAY", "FRIDAY"];
const WORSHIP_LABELS: Record<WorshipType, string> = {
  SUNDAY_MAIN: "주일대예배",
  SUNDAY_AFTERNOON: "오후예배",
  WEDNESDAY: "수요예배",
  FRIDAY: "금요예배",
  DAWN: "새벽예배",
};

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function serializeEvents(events: LiturgicalEvent[]): string {
  return events
    .map((e) => {
      const d = e.date instanceof Date ? e.date.toISOString().split("T")[0] : String(e.date).split("T")[0];
      return `${d} - ${e.nameKo}`;
    })
    .join("\n");
}

function formatMonthlyThemes(plans: MonthlyPlan[], months: number[]): string {
  return plans
    .filter((p) => months.includes(p.month))
    .map((p) => `${p.month}월: ${p.theme} (${p.keyVerseRef})`)
    .join("\n");
}

function quarterMonths(quarter: number): number[] {
  const start = (quarter - 1) * 3 + 1;
  return [start, start + 1, start + 2];
}

export async function* generateSermonPlan(
  config: SermonGenerationConfig,
  plan: AnnualPlanData,
  denomination: string,
  churchSize: string
): AsyncGenerator<BatchProgress> {
  const TOTAL_BATCHES = 29;
  let batch = 0;
  const allSermons: SermonData[] = [];

  // ── Phase A: 골격 프레임워크 (1회) ──
  yield {
    phase: "A",
    batch: ++batch,
    total: TOTAL_BATCHES,
    progress: Math.round((batch / TOTAL_BATCHES) * 100),
    message: "연간 52주 골격 프레임워크 생성 중...",
  };

  const worshipConfigs = config.configs.map((c) => ({
    type: c.worshipType,
    style: c.style === "EXPOSITORY" ? "강해설교" : c.style === "TOPICAL" ? "주제별 설교" : "교회력 기반",
    bibleBook: c.bibleBook,
  }));

  let framework: { weeks: { weekNumber: number; startDate: string; endDate: string; liturgicalSeason: string; monthlyTheme: string; suggestedTheme: string }[] };
  try {
    framework = await withRetry(() =>
      generateWithSchema(
        buildFrameworkPrompt({
          denomination,
          churchSize,
          vision: plan.vision,
          themeVerse: plan.themeVerse,
          goals: plan.goals,
          liturgicalEvents: plan.liturgicalEvents as unknown as LiturgicalEvent[],
          monthlyPlans: plan.monthlyPlans,
          worshipConfigs,
        }),
        frameworkSchema
      )
    );
  } catch (err) {
    yield { phase: "ERROR", batch, total: TOTAL_BATCHES, progress: 0, message: `골격 생성 실패: ${err}` };
    return;
  }

  // ── Phase B: 주간예배 4종 x 4분기 = 16회 ──
  const weeklyResults: Record<string, SermonData[]> = {};

  for (const wt of WEEKLY_TYPES) {
    const cfg = config.configs.find((c) => c.worshipType === wt);
    if (!cfg) continue;

    const style = cfg.style === "EXPOSITORY" ? "강해설교" : cfg.style === "TOPICAL" ? "주제별 설교" : "교회력 기반";
    let previousLast: string | undefined;

    for (let q = 1; q <= 4; q++) {
      const label = WORSHIP_LABELS[wt];
      yield {
        phase: "B",
        worshipType: wt,
        quarter: q,
        batch: ++batch,
        total: TOTAL_BATCHES,
        progress: Math.round((batch / TOTAL_BATCHES) * 100),
        message: `${label} ${q}분기 생성 중...`,
      };

      const months = quarterMonths(q);
      const qWeeks = framework.weeks.filter((w) => {
        const m = parseInt(w.startDate.split("-")[1]);
        return months.includes(m);
      });

      try {
        const result = await withRetry(() =>
          generateWithSchema<{ sermons: SermonData[] }>(
            buildWeeklySermonPrompt({
              worshipType: wt,
              quarter: q,
              style,
              bibleBook: cfg.bibleBook,
              framework: JSON.stringify(qWeeks),
              liturgicalEvents: serializeEvents(
                (plan.liturgicalEvents as unknown as LiturgicalEvent[]).filter((e) => {
                  const d = e.date instanceof Date ? e.date : new Date(String(e.date));
                  return months.includes(d.getMonth() + 1);
                })
              ),
              monthlyThemes: formatMonthlyThemes(plan.monthlyPlans, months),
              previousLastSermon: previousLast,
            }),
            weeklySermonSchema
          )
        );

        const sermons = result.sermons.map((s, i) => ({
          ...s,
          worshipType: wt,
          isEdited: false,
          orderIndex: allSermons.length + i,
        }));

        allSermons.push(...sermons);
        if (!weeklyResults[`${wt}`]) weeklyResults[`${wt}`] = [];
        weeklyResults[`${wt}`].push(...sermons);

        if (sermons.length > 0) {
          const last = sermons[sermons.length - 1];
          previousLast = `${last.title} (${last.bibleReference})`;
        }
      } catch (err) {
        yield {
          phase: "ERROR",
          worshipType: wt,
          quarter: q,
          batch,
          total: TOTAL_BATCHES,
          progress: Math.round((batch / TOTAL_BATCHES) * 100),
          message: `${label} ${q}분기 생성 실패: ${err}`,
        };
      }

      // Rate limit delay (6초 - Free tier 10 RPM 대응)
      await new Promise((r) => setTimeout(r, 6000));
    }
  }

  // ── Phase C: 새벽예배 월별 12회 ──
  let previousDawnLast: string | undefined;

  for (let month = 1; month <= 12; month++) {
    yield {
      phase: "C",
      month,
      batch: ++batch,
      total: TOTAL_BATCHES,
      progress: Math.round((batch / TOTAL_BATCHES) * 100),
      message: `새벽예배 ${month}월 생성 중...`,
    };

    const mp = plan.monthlyPlans.find((m) => m.month === month);
    const daysInMonth = getDaysInMonth(config.year, month);

    // 해당 월 주간예배 요약
    const monthlyWeeklySermons = allSermons
      .filter((s) => {
        const m = parseInt(s.date.split("-")[1]);
        return m === month && s.worshipType !== "DAWN";
      })
      .map((s) => `${s.date} [${WORSHIP_LABELS[s.worshipType]}] ${s.title} (${s.bibleReference})`)
      .join("\n");

    try {
      const result = await withRetry(() =>
        generateWithSchema<{ sermons: SermonData[] }>(
          buildDawnSermonPrompt({
            month,
            monthlyTheme: mp?.theme ?? "",
            monthlyKeyVerse: mp?.keyVerseRef ?? "",
            weeklySermons: monthlyWeeklySermons || "없음",
            liturgicalEvents: serializeEvents(
              (plan.liturgicalEvents as unknown as LiturgicalEvent[]).filter((e) => {
                const d = e.date instanceof Date ? e.date : new Date(String(e.date));
                return d.getMonth() + 1 === month;
              })
            ),
            daysInMonth,
            previousLastSermon: previousDawnLast,
            year: config.year,
          }),
          dawnSermonSchema
        )
      );

      const sermons = result.sermons.map((s, i) => ({
        ...s,
        worshipType: "DAWN" as WorshipType,
        isEdited: false,
        orderIndex: allSermons.length + i,
      }));

      allSermons.push(...sermons);

      if (sermons.length > 0) {
        const last = sermons[sermons.length - 1];
        previousDawnLast = `${last.title} (${last.bibleReference})`;
      }
    } catch (err) {
      yield {
        phase: "ERROR",
        month,
        batch,
        total: TOTAL_BATCHES,
        progress: Math.round((batch / TOTAL_BATCHES) * 100),
        message: `새벽예배 ${month}월 생성 실패: ${err}`,
      };
    }

    await new Promise((r) => setTimeout(r, 6000));
  }

  // ── 완료 ──
  yield {
    phase: "DONE",
    batch: TOTAL_BATCHES,
    total: TOTAL_BATCHES,
    progress: 100,
    message: `설교일정 생성 완료 (총 ${allSermons.length}회)`,
  };
}
