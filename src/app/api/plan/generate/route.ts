import { NextRequest, NextResponse } from "next/server";
import { generateWithSchema, withRetry } from "@/lib/gemini/client";
import {
  buildVisionPrompt,
  buildDiagnosisPrompt,
  buildQuarterlyThemePrompt,
  buildKpiPrompt,
  buildVerseMappingPrompt,
  buildEventsPrompt,
  buildBudgetPrompt,
} from "@/lib/gemini/prompts/plan";
import {
  visionSchema,
  diagnosisSchema,
  quarterlyThemeSchema,
  kpiSchema,
  verseMappingSchema,
  eventsSchema,
  budgetSchema,
} from "@/lib/gemini/schemas/plan-schema";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { type, context } = body;

  try {
    let result: unknown;

    switch (type) {
      case "vision":
        result = await withRetry(() =>
          generateWithSchema(buildVisionPrompt(context), visionSchema)
        );
        break;

      case "diagnosis":
        result = await withRetry(() =>
          generateWithSchema(buildDiagnosisPrompt(context), diagnosisSchema)
        );
        break;

      case "quarterly":
        result = await withRetry(() =>
          generateWithSchema(buildQuarterlyThemePrompt(context), quarterlyThemeSchema)
        );
        break;

      case "kpi":
        result = await withRetry(() =>
          generateWithSchema(buildKpiPrompt(context), kpiSchema)
        );
        break;

      case "verses":
        result = await withRetry(() =>
          generateWithSchema(buildVerseMappingPrompt(context), verseMappingSchema)
        );
        break;

      case "events":
        result = await withRetry(() =>
          generateWithSchema(buildEventsPrompt(context), eventsSchema)
        );
        break;

      case "budget":
        result = await withRetry(() =>
          generateWithSchema(buildBudgetPrompt(context), budgetSchema)
        );
        break;

      default:
        return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error(`[plan/generate] ${type} error:`, err);
    return NextResponse.json(
      { error: "AI 생성 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
