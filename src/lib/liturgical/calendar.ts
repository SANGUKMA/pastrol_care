import type { LiturgicalEvent, LiturgicalSeason, LiturgicalColor } from "@/types/liturgical";

/**
 * Anonymous Gregorian algorithm (Computus) — 부활절 날짜 계산
 */
export function calculateEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * 특정 날짜에 가장 가까운 주일(일요일) 반환
 */
function nearestSunday(date: Date): Date {
  const day = date.getDay();
  if (day === 0) return new Date(date);
  if (day <= 3) return addDays(date, -day); // 이전 주일
  return addDays(date, 7 - day); // 다음 주일
}

/**
 * 11월 셋째 주일 (한국 추수감사절)
 */
function thirdSundayOfNovember(year: number): Date {
  const nov1 = new Date(year, 10, 1); // Nov 1
  const dayOfWeek = nov1.getDay();
  const firstSunday = dayOfWeek === 0 ? nov1 : addDays(nov1, 7 - dayOfWeek);
  return addDays(firstSunday, 14); // 셋째 주일
}

/**
 * 대림절 1주: 12/25를 포함한 주(일요일)에서 4주 전 일요일
 * = 11/27~12/3 사이의 일요일
 */
function adventFirstSunday(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const christmasDay = christmas.getDay();
  // 성탄절 포함 주의 일요일
  const christmasSunday =
    christmasDay === 0 ? christmas : addDays(christmas, -christmasDay);
  return addDays(christmasSunday, -21); // 4주전 일요일 = -3주 = 대림절 1주
}

/**
 * 연간 교회력 절기 이벤트 목록 생성
 */
export function calculateLiturgicalYear(year: number): LiturgicalEvent[] {
  const easter = calculateEaster(year);
  const events: LiturgicalEvent[] = [];

  // 주현절 (1월 6일, 고정)
  events.push({
    name: "Epiphany",
    nameKo: "주현절",
    date: new Date(year, 0, 6),
    season: "EPIPHANY",
    color: "white",
    isMoveable: false,
  });

  // 재의 수요일 (사순절 시작) = 부활절 - 46일
  events.push({
    name: "Ash Wednesday",
    nameKo: "재의 수요일",
    date: addDays(easter, -46),
    season: "LENT",
    color: "purple",
    isMoveable: true,
  });

  // 종려주일 = 부활절 - 7일
  events.push({
    name: "Palm Sunday",
    nameKo: "종려주일",
    date: addDays(easter, -7),
    season: "HOLY_WEEK",
    color: "purple",
    isMoveable: true,
  });

  // 성금요일 = 부활절 - 2일
  events.push({
    name: "Good Friday",
    nameKo: "성금요일",
    date: addDays(easter, -2),
    season: "HOLY_WEEK",
    color: "black",
    isMoveable: true,
  });

  // 부활절
  events.push({
    name: "Easter",
    nameKo: "부활절",
    date: easter,
    season: "EASTER",
    color: "white",
    isMoveable: true,
  });

  // 승천일 = 부활절 + 39일
  events.push({
    name: "Ascension",
    nameKo: "승천일",
    date: addDays(easter, 39),
    season: "ASCENSION",
    color: "white",
    isMoveable: true,
  });

  // 성령강림절 = 부활절 + 49일
  events.push({
    name: "Pentecost",
    nameKo: "성령강림절",
    date: addDays(easter, 49),
    season: "PENTECOST",
    color: "red",
    isMoveable: true,
  });

  // 삼위일체주일 = 부활절 + 56일
  events.push({
    name: "Trinity Sunday",
    nameKo: "삼위일체주일",
    date: addDays(easter, 56),
    season: "TRINITY",
    color: "white",
    isMoveable: true,
  });

  // 추수감사절 = 11월 셋째 주일
  events.push({
    name: "Thanksgiving",
    nameKo: "추수감사절",
    date: thirdSundayOfNovember(year),
    season: "THANKSGIVING",
    color: "gold",
    isMoveable: true,
  });

  // 종교개혁주일 = 10/31 가장 가까운 주일
  events.push({
    name: "Reformation Sunday",
    nameKo: "종교개혁주일",
    date: nearestSunday(new Date(year, 9, 31)),
    season: "REFORMATION",
    color: "red",
    isMoveable: true,
  });

  // 대림절 1~4주
  const advent1 = adventFirstSunday(year);
  for (let w = 0; w < 4; w++) {
    events.push({
      name: `Advent ${w + 1}`,
      nameKo: `대림절 ${w + 1}주`,
      date: addDays(advent1, w * 7),
      season: "ADVENT",
      color: "purple",
      isMoveable: true,
    });
  }

  // 성탄절 (12월 25일, 고정)
  events.push({
    name: "Christmas",
    nameKo: "성탄절",
    date: new Date(year, 11, 25),
    season: "CHRISTMAS",
    color: "white",
    isMoveable: false,
  });

  // 날짜순 정렬
  events.sort((a, b) => a.date.getTime() - b.date.getTime());
  return events;
}

/**
 * 특정 날짜가 속한 교회력 절기 반환
 */
export function getLiturgicalSeason(
  date: Date,
  events: LiturgicalEvent[]
): LiturgicalSeason {
  const time = date.getTime();
  const sorted = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());

  // 대림절 체크 (대림절 1주 ~ 성탄절 전일)
  const advent1 = sorted.find((e) => e.name === "Advent 1");
  const christmas = sorted.find((e) => e.name === "Christmas");
  if (advent1 && christmas && time >= advent1.date.getTime() && time < christmas.date.getTime()) {
    return "ADVENT";
  }

  // 성탄절기 (12/25 ~ 1/5)
  if (christmas) {
    const epiphanyEve = new Date(date.getFullYear() + 1, 0, 5);
    if (time >= christmas.date.getTime() && time <= epiphanyEve.getTime()) {
      return "CHRISTMAS";
    }
  }

  // 주현절 (1/6)
  const epiphany = sorted.find((e) => e.name === "Epiphany");
  if (epiphany && isSameDay(date, epiphany.date)) return "EPIPHANY";

  // 사순절 (재의 수요일 ~ 종려주일 전일)
  const ashWed = sorted.find((e) => e.name === "Ash Wednesday");
  const palmSun = sorted.find((e) => e.name === "Palm Sunday");
  if (ashWed && palmSun && time >= ashWed.date.getTime() && time < palmSun.date.getTime()) {
    return "LENT";
  }

  // 고난주간 (종려주일 ~ 부활절 전일)
  const easter = sorted.find((e) => e.name === "Easter");
  if (palmSun && easter && time >= palmSun.date.getTime() && time < easter.date.getTime()) {
    return "HOLY_WEEK";
  }

  // 부활절기 (부활절 ~ 성령강림절 전일)
  const pentecost = sorted.find((e) => e.name === "Pentecost");
  if (easter && pentecost && time >= easter.date.getTime() && time < pentecost.date.getTime()) {
    return "EASTER";
  }

  // 성령강림절
  if (pentecost && isSameDay(date, pentecost.date)) return "PENTECOST";

  return "ORDINARY";
}

/**
 * 절기의 전례색 반환
 */
export function getLiturgicalColor(season: LiturgicalSeason): LiturgicalColor {
  const colorMap: Record<LiturgicalSeason, LiturgicalColor> = {
    ADVENT: "purple",
    CHRISTMAS: "white",
    EPIPHANY: "white",
    LENT: "purple",
    HOLY_WEEK: "purple",
    EASTER: "white",
    ASCENSION: "white",
    PENTECOST: "red",
    TRINITY: "white",
    ORDINARY: "green",
    THANKSGIVING: "gold",
    REFORMATION: "red",
  };
  return colorMap[season];
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
