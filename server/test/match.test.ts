// 추천 점수 단위 테스트 — DB 없이 도는 순수 계산.
//   cd server && npm test
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { ListingPrivate, ListingPublic, PlaceInfo, Preferences, Verification } from '../../shared/domain.ts';
import { MATCH_RULES, prefsFromQuery, rankListings, scoreListing } from '../src/lib/match.ts';

const allStatus = (s: Verification['reason']): Verification => ({
  reason: s,
  assets: s,
  allowedUse: s,
  revenue: s,
  rent: s,
  landlord: s,
});

const listing = (over: Partial<ListingPublic> = {}): ListingPublic => ({
  id: 1,
  alias: '강화읍 떡집 A',
  category: 'food',
  convertibleTo: ['cafe', 'food'],
  years: 32,
  area: '강화읍',
  areaDetail: '풍물시장 근처',
  revenueBand: '1억~1억 5천만 원',
  modes: ['keep', 'change'],
  transferMin: 1500,
  transferMax: 2500,
  handoverWhen: '1y',
  ownerNote: '',
  reason: '',
  assets: { place: '', regulars: '', equipment: '', knowhow: '' },
  allowedUse: '',
  place: null,
  verification: allStatus('verified'),
  status: 'active',
  featured: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...over,
});

const priv = (over: Partial<ListingPrivate> = {}): ListingPrivate => ({
  revenue: [
    { year: 2023, amount: 13800 },
    { year: 2024, amount: 13200 },
    { year: 2025, amount: 12400 },
  ],
  deposit: 3000,
  monthlyRent: 110,
  landlordState: 'agreed',
  landlordNote: '',
  revenueDocs: 'yes',
  ...over,
});

const place: PlaceInfo = {
  footTraffic: { weekday: 1850, weekend: 3420, peak: '', status: 'verified' },
  nearby: { sameCategory: 3, marketDistanceM: 120, busStopDistanceM: 90, status: 'verified' },
  reviews: { rating: 4.6, count: 214, tags: [], status: 'verified' },
  summary: '',
};

// 시연 조건: 카페 · 바꿔 잇기 · 1,000만~3,000만 원 · 이사할 생각
const demo: Preferences = { category: 'cafe', mode: 'change', budget: 'mid', residence: 'moving' };

const partOf = (parts: { key: string; value: number | null }[], key: string) => parts.find((p) => p.key === key)!;

describe('기준표', () => {
  test('축마다 가중치 합이 100', () => {
    for (const w of [MATCH_RULES.fit.weights, MATCH_RULES.viability.weights, MATCH_RULES.feasibility.weights]) {
      assert.equal(Object.values(w).reduce((a, b) => a + b, 0), 100);
    }
    const o = MATCH_RULES.overall;
    assert.equal(o.fit + o.viability + o.feasibility, 1);
  });
});

describe('맞는 정도', () => {
  test('바꿔 잇기로 원하는 업종이 되는 가게', () => {
    const { fit } = scoreListing(listing(), null, demo);
    // 업종(바꿔서) 35×0.75 + 방식 25 + 준비한 돈 25 + 오가는 길 15 = 91.25
    assert.equal(fit!.score, 91);
    assert.equal(fit!.capped, false);
    assert.equal(fit!.reason, '카페·디저트로 바꿔 잇기가 가능한 자리예요');
  });

  test('조건이 없으면 맞는 정도와 종합 점수가 없어요', () => {
    const m = scoreListing(listing(), null, null);
    assert.equal(m.fit, null);
    assert.equal(m.overall, null);
    assert.ok(m.viability.score > 0 && m.feasibility.score > 0);
  });

  test("'바꿀 수 있다'는 사장님 말씀이면 확인한 것보다 낮아요", () => {
    const verified = scoreListing(listing(), null, demo).fit!.score;
    const stated = scoreListing(listing({ verification: { ...allStatus('verified'), allowedUse: 'stated' } }), null, demo).fit!;
    assert.ok(stated.score < verified);
    assert.equal(stated.score, 86); // 35×0.75×0.8 + 65 = 86
  });

  test('원하는 방식이 안 되는 가게는 상한 50', () => {
    const { fit } = scoreListing(listing({ modes: ['keep'] }), null, { ...demo, category: 'food' });
    // 업종 35 + 방식 0 + 돈 25 + 길 15 = 75 → 상한
    assert.equal(fit!.score, 50);
    assert.equal(fit!.capped, true);
    assert.equal(fit!.reason, '그대로 잇기만 가능한 가게예요');
  });

  test('준비한 돈: 더 싼 가게는 감점 없음, 조금 비싸면 절반, 많이 비싸면 0', () => {
    const budget = (min: number, max: number, b: Preferences['budget']) =>
      partOf(scoreListing(listing({ transferMin: min, transferMax: max }), null, { ...demo, budget: b }).fit!.parts, 'budget').value;
    assert.equal(budget(500, 800, 'high'), 1);
    assert.equal(budget(1500, 2500, 'mid'), 1);
    assert.equal(budget(3200, 4800, 'mid'), 0.5); // 3,000만 × 1.2 안
    assert.equal(budget(4000, 5000, 'mid'), 0);
  });

  test('오가면서 할 사람은 지역에 따라 달라요', () => {
    const commute = (area: string) =>
      partOf(scoreListing(listing({ area }), null, { ...demo, residence: 'commuting' }).fit!.parts, 'residence').value;
    assert.equal(commute('강화읍'), 1);
    assert.equal(commute('교동면'), 0.4);
    assert.equal(commute('서도면'), 0.1);
    assert.equal(partOf(scoreListing(listing({ area: '서도면' }), null, demo).fit!.parts, 'residence').value, 1);
  });
});

describe('버틸 가능성', () => {
  test('공개 값만: 매출 구간·양도대금·업력으로 어림', () => {
    const { viability } = scoreListing(listing({ verification: allStatus('stated') }), null, null);
    // 매출 25×0.8×0.8 + 양도대금 10×0.8×0.8 + 업력 10×1 = 32.4 / 45
    assert.equal(viability.score, 72);
    assert.deepEqual(
      viability.parts.filter((p) => p.locked).map((p) => p.key),
      ['trend', 'rent'],
    );
    assert.equal(partOf(viability.parts, 'traffic').value, null);
  });

  test('자료가 없는 항목은 0점이 아니라 빼고 계산', () => {
    const without = scoreListing(listing(), null, null).viability.score;
    const zeroPlace: PlaceInfo = {
      ...place,
      footTraffic: { ...place.footTraffic, weekday: 0, weekend: 0 },
      nearby: { ...place.nearby, sameCategory: 30, marketDistanceM: 5000, busStopDistanceM: 5000 },
      reviews: { ...place.reviews, rating: 2 },
    };
    assert.ok(scoreListing(listing({ place: zeroPlace }), null, null).viability.score < without);
    assert.ok(scoreListing(listing({ place }), null, null).viability.score >= without - 5);
  });

  test('공개된 뒤에는 3년 매출·월세로 정밀하게', () => {
    const { viability } = scoreListing(listing(), priv(), null);
    // 매출 25×0.8 + 추세 15×0.6 + 임대료 15×0.5 + 양도대금 10×0.8 + 업력 10 = 54.5 / 75
    assert.equal(viability.score, 73);
    assert.equal(partOf(viability.parts, 'trend').value, 0.6); // 해마다 평균 −5%
    assert.equal(partOf(viability.parts, 'rent').value, 0.5); // 1,320 ÷ 12,400 = 11%
    assert.ok(viability.parts.every((p) => !p.locked));
  });

  test('월세가 매출의 20%를 넘으면 상한 60', () => {
    const { viability } = scoreListing(listing({ place }), priv({ revenue: [{ year: 2025, amount: 30000 }], monthlyRent: 600 }), null);
    assert.equal(viability.capped, true);
    assert.equal(viability.score, 60);
  });

  test('확인한 자료가 사장님 말씀보다 점수가 높아요', () => {
    const v = scoreListing(listing({ place }), priv(), null).viability.score;
    const s = scoreListing(listing({ place, verification: allStatus('stated') }), priv(), null).viability.score;
    assert.ok(v > s);
  });
});

describe('성사 가능성', () => {
  test('공개 값만: 시기·자료 확인·방식', () => {
    const { feasibility } = scoreListing(listing({ verification: allStatus('stated') }), null, null);
    // 시기 25×0.8 + 자료 확인 20×0.5 + 방식 15×0.8 = 42 / 60
    assert.equal(feasibility.score, 70);
  });

  test('공개된 뒤: 건물주 동의·매출 자료까지', () => {
    const { feasibility } = scoreListing(listing(), priv(), null);
    // 20 + 25 + 20 + 12 + 15 = 92
    assert.equal(feasibility.score, 92);
  });

  test('건물주와 아직 이야기 전이면 상한 50', () => {
    const { feasibility } = scoreListing(listing({ handoverWhen: 'now' }), priv({ landlordState: 'not_yet' }), null);
    assert.equal(feasibility.capped, true);
    assert.equal(feasibility.score, 50);
    assert.match(feasibility.reason, /건물주와 아직 이야기하지 않았어요/);
  });
});

describe('목록 순서', () => {
  const ttok = listing({ id: 1, alias: '떡집 A' });
  const gukbap = listing({ id: 2, alias: '국밥집 B', years: 24, modes: ['keep'], convertibleTo: ['food'], transferMin: 2000, transferMax: 3500 });
  const hardware = listing({
    id: 3,
    alias: '철물점 C',
    category: 'retail',
    years: 41,
    modes: ['placeOnly', 'change'],
    convertibleTo: ['cafe', 'retail', 'stay'],
    transferMin: 3200,
    transferMax: 4800,
  });

  test('시연 조건에서 떡집 A 가 맨 위, 가게를 걸러 내지 않아요', () => {
    const ranked = rankListings([gukbap, hardware, ttok], demo);
    assert.deepEqual(ranked.map((l) => l.alias), ['떡집 A', '철물점 C', '국밥집 B']);
    // 버틸 가능성 38/45 → 84, 성사 가능성 52/60 → 87
    assert.equal(ranked[0]!.match.viability.score, 84);
    assert.equal(ranked[0]!.match.feasibility.score, 87);
    assert.equal(ranked[0]!.match.overall, 88); // 91×0.5 + 84×0.3 + 87×0.2 = 88.1
    assert.equal(ranked[2]!.match.fit!.score, 40); // 업종·방식 둘 다 안 맞아도 목록에는 남아요 (돈 25 + 길 15)
  });

  test('광고 가게는 점수와 상관없이 맨 위', () => {
    const ad = listing({ id: 9, category: 'stay', convertibleTo: ['stay'], modes: ['keep'], featured: true, transferMin: 9000, transferMax: 9999 });
    assert.equal(rankListings([ttok, ad], demo)[0]!.id, 9);
  });

  test('조건이 없으면 광고 → 업력 순', () => {
    assert.deepEqual(rankListings([gukbap, ttok, hardware], null).map((l) => l.id), [3, 1, 2]);
  });

  test('공개 목록에는 비공개 값으로 계산한 항목이 없어요', () => {
    for (const l of rankListings([ttok], demo)) {
      const locked = [...l.match.viability.parts, ...l.match.feasibility.parts].filter((p) => p.locked);
      assert.deepEqual(locked.map((p) => p.key), ['trend', 'rent', 'landlord', 'docs']);
      assert.ok(locked.every((p) => p.value === null));
    }
  });
});

describe('주소 뒤 조건', () => {
  test('하나도 없으면 null, 다 있으면 조건', () => {
    assert.equal(prefsFromQuery({}), null);
    assert.equal(prefsFromQuery(undefined), null);
    assert.deepEqual(prefsFromQuery({ ...demo }), demo);
  });

  test('일부만 있거나 틀린 값이면 오류', () => {
    assert.throws(() => prefsFromQuery({ category: 'cafe' }));
    assert.throws(() => prefsFromQuery({ ...demo, budget: 'huge' }));
  });
});
