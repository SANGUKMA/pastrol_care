import { z } from "zod/v4";

export const departmentSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "부서명을 입력하세요"),
  leader: z.string().optional(),
  description: z.string().optional(),
});

export const worshipServiceSchema = z.object({
  type: z.enum(["SUNDAY_MAIN", "SUNDAY_AFTERNOON", "WEDNESDAY", "FRIDAY", "DAWN"]),
  name: z.string(),
  dayOfWeek: z.number().min(-1).max(6),
  time: z.string(),
  enabled: z.boolean(),
});

export const profileSchema = z.object({
  churchName: z.string().min(1, "교회명을 입력하세요"),
  denomination: z.enum([
    "PRESBYTERIAN_TONGHAP",
    "PRESBYTERIAN_HAPDONG",
    "PRESBYTERIAN_KOSHIN",
    "METHODIST",
    "BAPTIST",
    "FULL_GOSPEL",
    "HOLINESS",
    "LUTHERAN",
  ]),
  pastorName: z.string().min(1, "목사 이름을 입력하세요"),
  churchSize: z.enum(["SMALL", "MEDIUM", "LARGE", "MEGA"]),
  memberCount: z.number().int().positive().optional(),
  departments: z.array(departmentSchema),
  worshipServices: z.array(worshipServiceSchema),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
