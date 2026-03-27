import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (id) {
    const plan = await prisma.annualPlan.findUnique({ where: { id } });
    if (!plan) return NextResponse.json(null, { status: 404 });
    return NextResponse.json(deserializePlan(plan));
  }

  const plans = await prisma.annualPlan.findMany({
    orderBy: { createdAt: "desc" },
    include: { profile: true },
  });
  return NextResponse.json(plans.map(deserializePlan));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const plan = await prisma.annualPlan.create({
    data: serializePlan(body),
  });
  return NextResponse.json(deserializePlan(plan));
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...rest } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const plan = await prisma.annualPlan.update({
    where: { id },
    data: serializePlan(rest),
  });
  return NextResponse.json(deserializePlan(plan));
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await prisma.annualPlan.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializePlan(data: any) {
  return {
    profileId: data.profileId,
    year: data.year,
    vision: data.vision ?? "",
    themeVerse: data.themeVerse ?? "",
    themeVerseRef: data.themeVerseRef ?? "",
    goals: JSON.stringify(data.goals ?? []),
    quarterlyThemes: JSON.stringify(data.quarterlyThemes ?? []),
    monthlyPlans: JSON.stringify(data.monthlyPlans ?? []),
    departmentPlans: JSON.stringify(data.departmentPlans ?? []),
    specialEvents: JSON.stringify(data.specialEvents ?? []),
    liturgicalEvents: JSON.stringify(data.liturgicalEvents ?? []),
    bibleVerseMapping: JSON.stringify(data.bibleVerseMapping ?? []),
    previousYearDiagnosis: JSON.stringify(data.previousYearDiagnosis ?? {}),
    budgetPlan: JSON.stringify(data.budgetPlan ?? []),
    staffPlan: JSON.stringify(data.staffPlan ?? []),
    uploadedFiles: JSON.stringify(data.uploadedFiles ?? []),
    status: data.status ?? "DRAFT",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deserializePlan(plan: any) {
  return {
    ...plan,
    goals: JSON.parse(plan.goals),
    quarterlyThemes: JSON.parse(plan.quarterlyThemes),
    monthlyPlans: JSON.parse(plan.monthlyPlans),
    departmentPlans: JSON.parse(plan.departmentPlans),
    specialEvents: JSON.parse(plan.specialEvents),
    liturgicalEvents: JSON.parse(plan.liturgicalEvents),
    bibleVerseMapping: JSON.parse(plan.bibleVerseMapping),
    previousYearDiagnosis: JSON.parse(plan.previousYearDiagnosis),
    budgetPlan: JSON.parse(plan.budgetPlan),
    staffPlan: JSON.parse(plan.staffPlan),
    uploadedFiles: JSON.parse(plan.uploadedFiles),
  };
}
