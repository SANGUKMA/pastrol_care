import { NextRequest, NextResponse } from "next/server";
import { analyzeFile, withRetry } from "@/lib/gemini/client";

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "image/png",
  "image/jpeg",
]);

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const prompt = (formData.get("prompt") as string) || "이 문서의 핵심 내용을 요약하고 주요 데이터를 추출해주세요.";

  if (!file) {
    return NextResponse.json({ error: "파일이 없습니다" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: `지원하지 않는 파일 형식: ${file.type}` },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");

    const analysis = await withRetry(() =>
      analyzeFile(base64, file.type, prompt)
    );

    return NextResponse.json({
      fileName: file.name,
      fileType: file.type,
      analysis,
    });
  } catch (err) {
    console.error("[plan/upload] error:", err);
    return NextResponse.json(
      { error: "파일 분석 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
