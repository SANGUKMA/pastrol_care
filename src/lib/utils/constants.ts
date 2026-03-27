import type { Denomination, ChurchSize, WorshipType, WorshipService } from "@/types/profile";

export const DENOMINATIONS: {
  value: Denomination;
  label: string;
  liturgicalLevel: "full" | "active" | "partial" | "minimal";
}[] = [
  { value: "PRESBYTERIAN_TONGHAP", label: "장로교 (통합)", liturgicalLevel: "active" },
  { value: "PRESBYTERIAN_HAPDONG", label: "장로교 (합동)", liturgicalLevel: "partial" },
  { value: "PRESBYTERIAN_KOSHIN", label: "장로교 (고신)", liturgicalLevel: "partial" },
  { value: "METHODIST", label: "감리교", liturgicalLevel: "active" },
  { value: "BAPTIST", label: "침례교", liturgicalLevel: "minimal" },
  { value: "FULL_GOSPEL", label: "순복음", liturgicalLevel: "minimal" },
  { value: "HOLINESS", label: "성결교", liturgicalLevel: "partial" },
  { value: "LUTHERAN", label: "루터교", liturgicalLevel: "full" },
];

export const CHURCH_SIZES: { value: ChurchSize; label: string; range: string }[] = [
  { value: "SMALL", label: "소형", range: "~100명" },
  { value: "MEDIUM", label: "중형", range: "100~500명" },
  { value: "LARGE", label: "대형", range: "500~2000명" },
  { value: "MEGA", label: "메가", range: "2000명~" },
];

export const WORSHIP_TYPES: { value: WorshipType; label: string; dayOfWeek: number; defaultTime: string }[] = [
  { value: "SUNDAY_MAIN", label: "주일대예배", dayOfWeek: 0, defaultTime: "11:00" },
  { value: "SUNDAY_AFTERNOON", label: "오후예배", dayOfWeek: 0, defaultTime: "14:00" },
  { value: "WEDNESDAY", label: "수요예배", dayOfWeek: 3, defaultTime: "19:30" },
  { value: "FRIDAY", label: "금요예배", dayOfWeek: 5, defaultTime: "20:00" },
  { value: "DAWN", label: "새벽예배", dayOfWeek: -1, defaultTime: "05:30" },
];

export const DEFAULT_DEPARTMENTS = [
  "예배부", "교육부", "선교부", "새가족부", "봉사부", "찬양팀", "청년부", "재정부",
];

export const DEFAULT_WORSHIP_SERVICES: WorshipService[] = WORSHIP_TYPES.map((wt) => ({
  type: wt.value,
  name: wt.label,
  dayOfWeek: wt.dayOfWeek,
  time: wt.defaultTime,
  enabled: true,
}));
