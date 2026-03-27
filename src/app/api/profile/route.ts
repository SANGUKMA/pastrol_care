import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { profileSchema } from "@/lib/validations/profile";

export async function GET() {
  const profile = await prisma.churchProfile.findFirst({
    orderBy: { createdAt: "desc" },
  });

  if (!profile) {
    return NextResponse.json(null);
  }

  return NextResponse.json({
    ...profile,
    departments: JSON.parse(profile.departments),
    worshipServices: JSON.parse(profile.worshipServices),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = profileSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  const data = parsed.data;

  const profile = await prisma.churchProfile.create({
    data: {
      churchName: data.churchName,
      denomination: data.denomination,
      pastorName: data.pastorName,
      churchSize: data.churchSize,
      memberCount: data.memberCount ?? null,
      departments: JSON.stringify(data.departments),
      worshipServices: JSON.stringify(data.worshipServices),
    },
  });

  return NextResponse.json({
    ...profile,
    departments: JSON.parse(profile.departments),
    worshipServices: JSON.parse(profile.worshipServices),
  });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...rest } = body;

  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const parsed = profileSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues }, { status: 400 });
  }

  const data = parsed.data;

  const profile = await prisma.churchProfile.update({
    where: { id },
    data: {
      churchName: data.churchName,
      denomination: data.denomination,
      pastorName: data.pastorName,
      churchSize: data.churchSize,
      memberCount: data.memberCount ?? null,
      departments: JSON.stringify(data.departments),
      worshipServices: JSON.stringify(data.worshipServices),
    },
  });

  return NextResponse.json({
    ...profile,
    departments: JSON.parse(profile.departments),
    worshipServices: JSON.parse(profile.worshipServices),
  });
}
