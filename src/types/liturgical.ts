export type LiturgicalSeason =
  | "ADVENT"
  | "CHRISTMAS"
  | "EPIPHANY"
  | "LENT"
  | "HOLY_WEEK"
  | "EASTER"
  | "ASCENSION"
  | "PENTECOST"
  | "TRINITY"
  | "ORDINARY"
  | "THANKSGIVING"
  | "REFORMATION";

export type LiturgicalColor =
  | "purple"
  | "white"
  | "red"
  | "green"
  | "black"
  | "gold";

export interface LiturgicalEvent {
  name: string;
  nameKo: string;
  date: Date;
  season: LiturgicalSeason;
  color: LiturgicalColor;
  isMoveable: boolean; // 이동축일 여부
  description?: string;
}

export interface LiturgicalSeasonInfo {
  season: LiturgicalSeason;
  nameKo: string;
  color: LiturgicalColor;
  startDate: Date;
  endDate: Date;
}
