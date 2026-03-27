import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { generateSermonPlan } from "@/lib/gemini/batch";
import type { SermonGenerationConfig } from "@/types/sermon";
import type { AnnualPlanData } from "@/types/plan";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { annualPlanId, year, configs } = body as SermonGenerationConfig;

  // Plan 조회
  const rawPlan = await prisma.annualPlan.findUnique({
    where: { id: annualPlanId },
    include: { profile: true },
  });

  if (!rawPlan) {
    return new Response(JSON.stringify({ error: "Plan not found" }), { status: 404 });
  }

  const plan: AnnualPlanData = {
    id: rawPlan.id,
    profileId: rawPlan.profileId,
    year: rawPlan.year,
    vision: rawPlan.vision,
    themeVerse: rawPlan.themeVerse,
    themeVerseRef: rawPlan.themeVerseRef,
    goals: JSON.parse(rawPlan.goals),
    quarterlyThemes: JSON.parse(rawPlan.quarterlyThemes),
    monthlyPlans: JSON.parse(rawPlan.monthlyPlans),
    departmentPlans: JSON.parse(rawPlan.departmentPlans),
    specialEvents: JSON.parse(rawPlan.specialEvents),
    liturgicalEvents: JSON.parse(rawPlan.liturgicalEvents),
    bibleVerseMapping: JSON.parse(rawPlan.bibleVerseMapping),
    previousYearDiagnosis: JSON.parse(rawPlan.previousYearDiagnosis),
    budgetPlan: JSON.parse(rawPlan.budgetPlan),
    staffPlan: JSON.parse(rawPlan.staffPlan),
    status: rawPlan.status as AnnualPlanData["status"],
  };

  // SermonPlan 생성 (또는 기존 삭제 후 재생성)
  await prisma.sermonPlan.deleteMany({ where: { annualPlanId } });
  const sermonPlan = await prisma.sermonPlan.create({
    data: {
      annualPlanId,
      year,
      status: "GENERATING",
    },
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Heartbeat
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": heartbeat\n\n"));
      }, 30000);

      try {
        const gen = generateSermonPlan(
          { annualPlanId, year, configs },
          plan,
          rawPlan.profile.denomination,
          rawPlan.profile.churchSize
        );

        const batchSermons: { date: string; worshipType: string; title: string; bibleReference: string; bibleBook: string; bibleChapter: number; bibleVerseStart: number; bibleVerseEnd?: number; keyMessage: string; liturgicalSeason?: string; seriesName?: string; orderIndex: number }[] = [];

        for await (const progress of gen) {
          send(progress);

          if (progress.phase === "DONE") {
            // 일괄 저장
            if (batchSermons.length > 0) {
              await prisma.sermon.createMany({
                data: batchSermons.map((s) => ({
                  sermonPlanId: sermonPlan.id,
                  date: s.date,
                  worshipType: s.worshipType,
                  title: s.title,
                  bibleReference: s.bibleReference,
                  bibleBook: s.bibleBook,
                  bibleChapter: s.bibleChapter,
                  bibleVerseStart: s.bibleVerseStart,
                  bibleVerseEnd: s.bibleVerseEnd ?? null,
                  keyMessage: s.keyMessage,
                  liturgicalSeason: s.liturgicalSeason,
                  seriesName: s.seriesName ?? null,
                  orderIndex: s.orderIndex,
                })),
              });
            }

            await prisma.sermonPlan.update({
              where: { id: sermonPlan.id },
              data: { status: "GENERATED" },
            });
          }
        }
      } catch (err) {
        send({ phase: "ERROR", message: String(err) });
        await prisma.sermonPlan.update({
          where: { id: sermonPlan.id },
          data: { status: "FAILED" },
        });
      } finally {
        clearInterval(heartbeat);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
