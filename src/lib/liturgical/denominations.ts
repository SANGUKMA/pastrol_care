import type { Denomination } from "@/types/profile";
import type { LiturgicalEvent } from "@/types/liturgical";

/**
 * 교단별 절기 준수 설정
 * full: 전체 교회력
 * active: 주요 절기 + 전례색
 * partial: 대림절, 부활절 중심
 * minimal: 부활절, 성탄절 중심
 */
const DENOMINATION_SEASONS: Record<string, Set<string>> = {
  // 루터교: 전체 교회력
  LUTHERAN: new Set([
    "Epiphany", "Ash Wednesday", "Palm Sunday", "Good Friday",
    "Easter", "Ascension", "Pentecost", "Trinity Sunday",
    "Thanksgiving", "Reformation Sunday",
    "Advent 1", "Advent 2", "Advent 3", "Advent 4", "Christmas",
  ]),
  // 장로교(통합), 감리교: 적극 준수
  PRESBYTERIAN_TONGHAP: new Set([
    "Epiphany", "Ash Wednesday", "Palm Sunday", "Good Friday",
    "Easter", "Ascension", "Pentecost", "Trinity Sunday",
    "Thanksgiving", "Reformation Sunday",
    "Advent 1", "Advent 2", "Advent 3", "Advent 4", "Christmas",
  ]),
  METHODIST: new Set([
    "Epiphany", "Ash Wednesday", "Palm Sunday", "Good Friday",
    "Easter", "Ascension", "Pentecost", "Trinity Sunday",
    "Thanksgiving", "Reformation Sunday",
    "Advent 1", "Advent 2", "Advent 3", "Advent 4", "Christmas",
  ]),
  // 장로교(합동), 장로교(고신), 성결교: 부분 준수
  PRESBYTERIAN_HAPDONG: new Set([
    "Palm Sunday", "Good Friday", "Easter", "Pentecost",
    "Thanksgiving", "Reformation Sunday",
    "Advent 1", "Advent 2", "Advent 3", "Advent 4", "Christmas",
  ]),
  PRESBYTERIAN_KOSHIN: new Set([
    "Palm Sunday", "Good Friday", "Easter", "Pentecost",
    "Thanksgiving", "Reformation Sunday",
    "Advent 1", "Advent 2", "Advent 3", "Advent 4", "Christmas",
  ]),
  HOLINESS: new Set([
    "Palm Sunday", "Good Friday", "Easter", "Pentecost",
    "Thanksgiving",
    "Advent 1", "Advent 2", "Advent 3", "Advent 4", "Christmas",
  ]),
  // 침례교: 최소 준수
  BAPTIST: new Set([
    "Good Friday", "Easter", "Thanksgiving", "Christmas",
  ]),
  // 순복음: 최소 준수 + 성령강림절 강조
  FULL_GOSPEL: new Set([
    "Good Friday", "Easter", "Pentecost", "Thanksgiving", "Christmas",
  ]),
};

export function filterByDenomination(
  events: LiturgicalEvent[],
  denomination: Denomination
): LiturgicalEvent[] {
  const allowedSet = DENOMINATION_SEASONS[denomination];
  if (!allowedSet) return events;
  return events.filter((e) => allowedSet.has(e.name));
}
