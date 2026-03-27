export type Denomination =
  | "PRESBYTERIAN_TONGHAP"
  | "PRESBYTERIAN_HAPDONG"
  | "PRESBYTERIAN_KOSHIN"
  | "METHODIST"
  | "BAPTIST"
  | "FULL_GOSPEL"
  | "HOLINESS"
  | "LUTHERAN";

export type ChurchSize = "SMALL" | "MEDIUM" | "LARGE" | "MEGA";

export type WorshipType =
  | "SUNDAY_MAIN"
  | "SUNDAY_AFTERNOON"
  | "WEDNESDAY"
  | "FRIDAY"
  | "DAWN";

export interface Department {
  id: string;
  name: string;
  leader?: string;
  description?: string;
}

export interface WorshipService {
  type: WorshipType;
  name: string;
  dayOfWeek: number; // 0=Sun, 1=Mon, ..., 6=Sat
  time: string; // HH:mm
  enabled: boolean;
}

export interface ChurchProfileData {
  id?: string;
  churchName: string;
  denomination: Denomination;
  pastorName: string;
  churchSize: ChurchSize;
  memberCount?: number;
  departments: Department[];
  worshipServices: WorshipService[];
}
