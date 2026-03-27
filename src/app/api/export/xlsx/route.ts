import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import ExcelJS from "exceljs";

export async function POST(req: NextRequest) {
  const { planId } = await req.json();

  const rawPlan = await prisma.annualPlan.findUnique({
    where: { id: planId },
    include: {
      profile: true,
      sermonPlans: {
        include: { sermons: { orderBy: [{ date: "asc" }] } },
      },
    },
  });

  if (!rawPlan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const sermonPlan = rawPlan.sermonPlans[0];
  if (!sermonPlan) {
    return NextResponse.json({ error: "No sermon plan" }, { status: 404 });
  }

  const wb = new ExcelJS.Workbook();

  const worshipSheets: { type: string; label: string }[] = [
    { type: "SUNDAY_MAIN", label: "주일대예배" },
    { type: "SUNDAY_AFTERNOON", label: "오후예배" },
    { type: "WEDNESDAY", label: "수요예배" },
    { type: "FRIDAY", label: "금요예배" },
    { type: "DAWN", label: "새벽예배" },
  ];

  for (const { type, label } of worshipSheets) {
    const sermons = sermonPlan.sermons.filter((s) => s.worshipType === type);
    if (sermons.length === 0) continue;

    const ws = wb.addWorksheet(label);

    // Header
    ws.columns = [
      { header: "날짜", key: "date", width: 12 },
      { header: "절기", key: "season", width: 14 },
      { header: "본문(개역개정)", key: "ref", width: 18 },
      { header: "제목", key: "title", width: 30 },
      { header: "핵심 메시지", key: "message", width: 40 },
      { header: "시리즈", key: "series", width: 16 },
    ];

    // Style header
    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF2563EB" },
    };
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };

    for (const s of sermons) {
      ws.addRow({
        date: s.date,
        season: s.liturgicalSeason || "",
        ref: s.bibleReference,
        title: s.title,
        message: s.keyMessage,
        series: s.seriesName || "",
      });
    }
  }

  // 행사 일정 시트
  const events = JSON.parse(rawPlan.specialEvents);
  if (events.length > 0) {
    const ws = wb.addWorksheet("행사 일정");
    ws.columns = [
      { header: "날짜", key: "date", width: 12 },
      { header: "행사명", key: "name", width: 24 },
      { header: "카테고리", key: "category", width: 12 },
      { header: "담당", key: "dept", width: 12 },
      { header: "설명", key: "desc", width: 36 },
      { header: "예산", key: "budget", width: 14 },
    ];
    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const ev of events as any[]) {
      ws.addRow({
        date: ev.date,
        name: ev.name,
        category: ev.category,
        dept: ev.department,
        desc: ev.description,
        budget: ev.budget ?? "",
      });
    }
  }

  const buffer = await wb.xlsx.writeBuffer();

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${rawPlan.year}_sermon_schedule.xlsx"`,
    },
  });
}
