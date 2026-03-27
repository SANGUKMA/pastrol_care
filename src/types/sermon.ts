import type { WorshipType } from "./profile";
import type { LiturgicalSeason } from "./liturgical";

export type SermonStyle = "EXPOSITORY" | "TOPICAL" | "LITURGICAL";
export type GenerationStatus = "PENDING" | "GENERATING" | "GENERATED" | "FAILED";

export interface SermonData {
  id?: string;
  date: string; // YYYY-MM-DD
  worshipType: WorshipType;
  title: string;
  bibleReference: string; // 예: "창 1:1-31"
  bibleBook: string;
  bibleChapter: number;
  bibleVerseStart: number;
  bibleVerseEnd?: number;
  keyMessage: string;
  liturgicalSeason?: LiturgicalSeason;
  quarterlyTheme?: string;
  monthlyTheme?: string;
  seriesName?: string;
  isEdited: boolean;
  orderIndex: number;
}

export interface SermonPlanData {
  id?: string;
  annualPlanId: string;
  year: number;
  status: GenerationStatus;
  sermons: SermonData[];
}

export interface SermonConfig {
  worshipType: WorshipType;
  style: SermonStyle;
  bibleBook?: string; // 강해설교 시 성경책
  startChapter?: number;
  startVerse?: number;
}

export interface SermonGenerationConfig {
  annualPlanId: string;
  year: number;
  configs: SermonConfig[];
}

export interface BatchProgress {
  phase: "A" | "B" | "C" | "DONE" | "ERROR";
  worshipType?: WorshipType;
  quarter?: number;
  month?: number;
  batch: number;
  total: number;
  progress: number; // 0~100
  message: string;
}
