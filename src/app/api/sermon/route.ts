import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const planId = searchParams.get("planId");

  if (planId) {
    const sermonPlan = await prisma.sermonPlan.findUnique({
      where: { annualPlanId: planId },
      include: { sermons: { orderBy: [{ date: "asc" }, { worshipType: "asc" }] } },
    });
    return NextResponse.json(sermonPlan);
  }

  const plans = await prisma.sermonPlan.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { sermons: true } } },
  });
  return NextResponse.json(plans);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...data } = body;

  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const sermon = await prisma.sermon.update({
    where: { id },
    data: {
      title: data.title,
      bibleReference: data.bibleReference,
      bibleBook: data.bibleBook,
      bibleChapter: data.bibleChapter,
      bibleVerseStart: data.bibleVerseStart,
      bibleVerseEnd: data.bibleVerseEnd ?? null,
      keyMessage: data.keyMessage,
      isEdited: true,
    },
  });
  return NextResponse.json(sermon);
}
