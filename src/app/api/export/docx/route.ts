import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, AlignmentType, BorderStyle,
} from "docx";

export async function POST(req: NextRequest) {
  const { planId } = await req.json();

  const rawPlan = await prisma.annualPlan.findUnique({
    where: { id: planId },
    include: { profile: true, sermonPlans: { include: { sermons: { orderBy: { date: "asc" } } } } },
  });

  if (!rawPlan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const plan = {
    ...rawPlan,
    goals: JSON.parse(rawPlan.goals) as string[],
    quarterlyThemes: JSON.parse(rawPlan.quarterlyThemes),
    monthlyPlans: JSON.parse(rawPlan.monthlyPlans),
    departmentPlans: JSON.parse(rawPlan.departmentPlans),
    specialEvents: JSON.parse(rawPlan.specialEvents),
    budgetPlan: JSON.parse(rawPlan.budgetPlan),
  };

  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  };

  const sections = [];

  // 표지
  sections.push(
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 3000 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: `${plan.year}년 연간 목회계획서`, bold: true, size: 52 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 400 },
      children: [new TextRun({ text: plan.profile.churchName, size: 36 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200 },
      children: [new TextRun({ text: `"${plan.vision}"`, italics: true, size: 28 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200 },
      children: [new TextRun({ text: `${plan.themeVerseRef} - ${plan.themeVerse}`, size: 22 })],
    }),
  );

  // 연간 목표
  sections.push(
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("1. 연간 비전 및 목표")] }),
    new Paragraph({ children: [new TextRun({ text: `비전: ${plan.vision}`, bold: true })] }),
  );
  plan.goals.forEach((g: string, i: number) => {
    sections.push(new Paragraph({ children: [new TextRun(`${i + 1}. ${g}`)] }));
  });

  // 분기별 주제
  sections.push(
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("2. 분기별 주제")] }),
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plan.quarterlyThemes.forEach((qt: any) => {
    sections.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun(`${qt.quarter}분기: ${qt.theme}`)],
      }),
      new Paragraph({ children: [new TextRun(qt.description)] }),
      new Paragraph({ children: [new TextRun({ text: `${qt.keyVerseRef} - ${qt.keyVerse}`, italics: true })] }),
    );
  });

  // 월별 계획
  sections.push(
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("3. 월별 목회 계획")] }),
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plan.monthlyPlans.forEach((mp: any) => {
    sections.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun(`${mp.month}월: ${mp.theme}`)],
      }),
      new Paragraph({ children: [new TextRun({ text: `성구: ${mp.keyVerseRef}`, italics: true })] }),
      new Paragraph({ children: [new TextRun(mp.direction)] }),
    );
  });

  // 설교 일정표
  const sermonPlan = plan.sermonPlans[0];
  if (sermonPlan?.sermons.length) {
    sections.push(
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("4. 설교 일정표")] }),
    );

    const worshipTypes = ["SUNDAY_MAIN", "SUNDAY_AFTERNOON", "WEDNESDAY", "FRIDAY"];
    const labels: Record<string, string> = {
      SUNDAY_MAIN: "주일대예배", SUNDAY_AFTERNOON: "오후예배",
      WEDNESDAY: "수요예배", FRIDAY: "금요예배",
    };

    for (const wt of worshipTypes) {
      const filtered = sermonPlan.sermons.filter((s) => s.worshipType === wt);
      if (filtered.length === 0) continue;

      sections.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          children: [new TextRun(labels[wt])],
        }),
      );

      const headerRow = new TableRow({
        children: ["날짜", "본문", "제목", "핵심 메시지"].map((h) =>
          new TableCell({
            borders: noBorder,
            width: { size: 25, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 18 })] })],
          })
        ),
      });

      const rows = filtered.map(
        (s) =>
          new TableRow({
            children: [s.date, s.bibleReference, s.title, s.keyMessage].map(
              (v) =>
                new TableCell({
                  borders: noBorder,
                  children: [new Paragraph({ children: [new TextRun({ text: v, size: 18 })] })],
                })
            ),
          })
      );

      sections.push(new Table({ rows: [headerRow, ...rows] }));
    }
  }

  const doc = new Document({
    sections: [{ children: sections }],
  });

  const buffer = await Packer.toBuffer(doc);

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${plan.year}_pastoral_plan.docx"`,
    },
  });
}
