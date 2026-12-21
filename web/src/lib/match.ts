// 추천 점수는 서버가 매겨요(server/src/lib/match.ts). 여기서는 조건을 주소에 붙이고, 받은 점수를 콘솔에 남겨요.
import type { ListingMatch, MatchAxis, Preferences, RankedListing } from '@shared/domain';

/** 조건을 목록·상세 주소 뒤에 붙여요. 조건이 없으면 빈 글자. */
export function prefsQuery(p: Preferences | null): string {
  if (!p) return '';
  return `?${new URLSearchParams({ category: p.category, mode: p.mode, budget: p.budget, residence: p.residence })}`;
}

export const AXES: { key: 'fit' | 'viability' | 'feasibility'; label: string }[] = [
  { key: 'fit', label: '맞는 정도' },
  { key: 'viability', label: '버틸 가능성' },
  { key: 'feasibility', label: '성사 가능성' },
];

const score = (a: MatchAxis | null) => (a ? a.score : null);

/** 목록: 가게마다 몇 점을 받았는지 받은 순서대로 */
export function logRanking(listings: RankedListing[], prefs: Preferences | null): void {
  console.info(`[잇-자리 점수] 가게 ${listings.length}곳`, prefs ?? '(조건 없음)');
  console.table(
    listings.map((l, i) => ({
      순위: i + 1,
      id: l.id,
      가게: l.alias,
      광고: l.featured,
      종합: l.match.overall,
      '맞는 정도': score(l.match.fit),
      '버틸 가능성': score(l.match.viability),
      '성사 가능성': score(l.match.feasibility),
    })),
  );
}

/** 리포트: 가게 한 곳의 축별 점수와 항목별 값 */
export function logMatch(listing: { id: number; alias: string }, match: ListingMatch): void {
  console.info(
    `[잇-자리 점수] #${listing.id} ${listing.alias} — 종합 ${match.overall ?? '-'} · ` +
      AXES.map((a) => `${a.label} ${score(match[a.key]) ?? '-'}`).join(' · '),
  );
  console.table(
    AXES.flatMap((a) =>
      (match[a.key]?.parts ?? []).map((p) => ({
        축: a.label,
        항목: p.label,
        가중치: p.weight,
        값: p.value,
        확인: p.status,
        잠김: p.locked,
        설명: p.note,
      })),
    ),
  );
}
