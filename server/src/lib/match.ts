// 가게 추천 점수 — 지식 기반 규칙 + 가중합. 아직 쌓인 거래 기록이 없어서, 학습 없이 팀이 정한 기준표로 계산해요.
//
// 세 축을 따로 매겨요. 서로 더해서 보여 주지 않아요(한 축이 좋다고 다른 축의 문제가 가려지면 안 되니까요).
//   fit         맞는 정도   — 청년이 고른 조건 ↔ 가게
//   viability   버틸 가능성 — 가게 자체 (매출·임대료·자리)
//   feasibility 성사 가능성 — 실제로 넘겨받을 수 있나 (시기·건물주·자료)
//
// 축 점수 = Σ(가중치 × 값 × 확인 계수) ÷ Σ(값이 있는 항목의 가중치) × 100
//   - 가게를 걸러 내지 않아요. 가게 수가 적어서 조건에 안 맞아도 감점하고 이유를 보여 줘요.
//   - 자료가 없는 항목은 분모에서 빼요. 관리자가 아직 못 채운 가게가 나쁜 가게로 보이면 안 되니까요.
//   - 확인 계수: 같은 값이라도 자료로 확인한 것이 사장님 말씀보다 점수가 높아요.
//   - 연속 값(매출·임대료 비율 등)은 고정 구간표로 바꿔요. 가게 몇 곳끼리 비교하면 기준이 매번 흔들려요.
//   - 치명적인 항목이 있으면 축 점수에 상한을 걸어요.
//
// 비공개 값(3년 매출·월세·건물주 협의·매출 자료)은 그 값을 볼 수 있는 사람에게 계산해 줄 때만 써요.
// 기준표(MATCH_RULES)의 숫자는 모두 팀이 세운 가정이에요. 바꾸려면 이 묶음만 고치면 돼요.
import { z } from 'zod';
import {
  BUDGETS,
  formatManwon,
  RESIDENCES,
  REVENUE_BANDS,
  VERIFIABLE_FIELDS,
  WANT_CATEGORIES,
  WANT_MODES,
  type Budget,
  type Category,
  type HandoverWhen,
  type LandlordState,
  type ListingMatch,
  type ListingPrivate,
  type ListingPublic,
  type MatchAxis,
  type MatchPart,
  type Mode,
  type Preferences,
  type RankedListing,
  type RevenueDocs,
  type Status,
} from '../../../shared/domain.ts';

/** 청년이 고른 조건 (저장할 때도, 목록을 부를 때도 같은 검사) */
export const prefsSchema = z.object({
  category: z.enum(WANT_CATEGORIES),
  mode: z.enum(WANT_MODES),
  budget: z.enum(BUDGETS),
  residence: z.enum(RESIDENCES),
});

/** 주소 뒤에 붙은 조건(?category=…&mode=…&budget=…&residence=…). 하나도 없으면 null, 일부만 있거나 틀리면 오류. */
export function prefsFromQuery(query: unknown): Preferences | null {
  const q = (query ?? {}) as Record<string, unknown>;
  return Object.keys(prefsSchema.shape).some((k) => q[k] !== undefined) ? prefsSchema.parse(q) : null;
}

/** [기준값, 점수] — 위에서부터 처음 맞는 줄의 점수를 써요. */
type Steps = readonly (readonly [number, number])[];

export const MATCH_RULES = {
  /** 확인 계수 */
  confidence: { verified: 1, stated: 0.8, unknown: 0.6 } as Record<Status, number>,
  /** 목록 순서를 정할 때만 쓰는 비중. 화면에는 세 축을 따로 보여 줘요. */
  overall: { fit: 0.5, viability: 0.3, feasibility: 0.2 },
  /** 준비한 돈 구간 (만 원) */
  budget: { low: [0, 1000], mid: [1000, 3000], high: [3000, Infinity] } as Record<Budget, [number, number]>,

  fit: {
    weights: { category: 35, mode: 25, budget: 25, residence: 15 },
    category: { same: 1, converted: 0.75, undecided: 0.5, none: 0 },
    modeUnsure: 0.5,
    /** 양도대금 아래쪽이 준비한 돈의 이 배수 안이면 '조금 높음'으로 절반 점수 */
    budgetNearRatio: 1.2,
    budgetNear: 0.5,
    /** 오가면서 할 사람에게: 육지에서 다리(강화대교·초지대교)까지의 가까움 */
    commute: {
      강화읍: 1, 선원면: 1, 불은면: 1, 길상면: 1,
      송해면: 0.7, 하점면: 0.7, 내가면: 0.7, 양도면: 0.7, 화도면: 0.7, 양사면: 0.7,
      교동면: 0.4, 삼산면: 0.4, // 다리를 한 번 더 건너요
      서도면: 0.1, // 배로만 가요
    } as Record<string, number>,
    /** 원하는 업종이나 방식이 아예 안 되는 가게의 상한 */
    cap: 50,
  },

  viability: {
    weights: { revenue: 25, trend: 15, rent: 15, price: 10, years: 10, traffic: 10, rivals: 5, access: 5, reviews: 5 },
    /** 매출 구간(REVENUE_BANDS 순서)의 가운데 값, 만 원. 공개 전에는 이 값으로 어림해요. */
    bandMid: [2000, 4000, 6500, 9000, 12500, 17500, 25000],
    /** 연 매출(만 원) 이상 */
    revenue: { steps: [[20000, 1], [15000, 0.9], [10000, 0.8], [8000, 0.65], [5000, 0.5], [3000, 0.35]] as Steps, rest: 0.2 },
    /** 해마다 평균 매출 증감률 이상 */
    trend: { steps: [[0.03, 1], [-0.02, 0.85], [-0.06, 0.6], [-0.12, 0.35]] as Steps, rest: 0.1 },
    /** 월세 × 12 ÷ 연 매출 이하 */
    rent: { steps: [[0.05, 1], [0.1, 0.8], [0.15, 0.5], [0.2, 0.3]] as Steps, rest: 0.1 },
    /** 양도대금(가운데 값) ÷ 연 매출 이하 */
    price: { steps: [[0.15, 1], [0.3, 0.8], [0.5, 0.55], [0.8, 0.3]] as Steps, rest: 0.1 },
    /** 업력(년) 이상 */
    years: { steps: [[30, 1], [20, 0.9], [10, 0.75], [5, 0.55]] as Steps, rest: 0.35 },
    /** 하루 평균 유동 인구(명) 이상 — (평일×5 + 주말×2) ÷ 7 */
    traffic: { steps: [[3000, 1], [2000, 0.85], [1000, 0.65], [500, 0.45]] as Steps, rest: 0.25 },
    /** 반경 300m 같은 업종 수 이하 */
    rivals: { steps: [[2, 1], [5, 0.7], [9, 0.45]] as Steps, rest: 0.25 },
    /** 시장·버스 정류장 중 가까운 쪽까지 거리(m) 이하 */
    access: { steps: [[150, 1], [300, 0.8], [600, 0.55]] as Steps, rest: 0.3 },
    /** 별점 이상. 리뷰가 이보다 적으면 점수에 넣지 않아요. */
    reviews: { steps: [[4.5, 1], [4.2, 0.85], [3.8, 0.65], [3.5, 0.45]] as Steps, rest: 0.25, minCount: 10 },
    /** 매출이 해마다 이만큼 넘게 줄거나, 월세가 매출의 이 비율을 넘으면 상한 */
    capTrendBelow: -0.12,
    capRentAbove: 0.2,
    cap: 60,
  },

  feasibility: {
    weights: { timing: 25, landlord: 25, verified: 20, modes: 15, docs: 15 },
    timing: { now: 1, '1y': 0.8, '3y': 0.5, '5y': 0.3 } as Record<HandoverWhen, number>,
    landlord: { agreed: 1, talked: 0.6, not_yet: 0.2 } as Record<LandlordState, number>,
    /** 자료 확인 항목 하나의 값 */
    verified: { verified: 1, stated: 0.5, unknown: 0 } as Record<Status, number>,
    /** 고를 수 있는 잇는 방식 수 → 값 (1가지, 2가지, 3가지) */
    modes: [0.55, 0.8, 1],
    docs: { yes: 1, partial: 0.6, hard: 0.2 } as Record<RevenueDocs, number>,
    /** 건물주와 아직 이야기하지 않은 가게의 상한 */
    capLandlordNotYet: 50,
  },

  /** '다만 …'으로 약점을 덧붙이는 기준 — 값이 이보다 낮고, 그 항목 때문에 깎인 가중치가 이만큼 이상 */
  weakBelow: 0.6,
  weakLoss: 5,
} as const;

// ── 이름표 ─────────────────────────────────────────────────────────────

const CATEGORY_NAME: Record<Category, string> = { food: '음식', cafe: '카페·디저트', retail: '판매', stay: '숙박·체험' };
const TO_CATEGORY: Record<Category, string> = {
  food: '음식점으로',
  cafe: '카페·디저트로',
  retail: '판매 가게로',
  stay: '숙박·체험으로',
};
const MODE_NAME: Record<Mode, string> = { keep: '그대로', change: '바꿔서', placeOnly: '자리만' };
const TIMING_NOTE: Record<HandoverWhen, string> = {
  now: '바로 넘길 수 있어요',
  '1y': '1년 안에 넘기려고 해요',
  '3y': '3년 안에 넘기려고 해요',
  '5y': '5년 안에 넘기려고 해요',
};
const LANDLORD_NOTE: Record<LandlordState, string> = {
  agreed: '건물주가 새 임차인과 계약하기로 했어요',
  talked: '건물주와 이야기해 봤어요',
  not_yet: '건물주와 아직 이야기하지 않았어요',
};
const DOCS_NOTE: Record<RevenueDocs, string> = {
  yes: '매출 자료를 보여 줄 수 있어요',
  partial: '매출 자료를 일부만 보여 줄 수 있어요',
  hard: '매출 자료를 보여 주기 어려워요',
};
const LOCKED_NOTE = '사장님이 정보를 공개하면 계산해요';
const NO_PLACE_NOTE = '코디네이터가 확인하고 있어요';

// ── 도구 ───────────────────────────────────────────────────────────────

const atLeast = (v: number, t: { steps: Steps; rest: number }) => t.steps.find(([limit]) => v >= limit)?.[1] ?? t.rest;
const atMost = (v: number, t: { steps: Steps; rest: number }) => t.steps.find(([limit]) => v <= limit)?.[1] ?? t.rest;
const num = (v: number) => Math.round(v).toLocaleString('ko-KR');
const pct = (v: number) => Math.round(v * 100);

function part(
  key: string,
  label: string,
  weight: number,
  value: number | null,
  note: string,
  status: Status | null = null,
  locked = false,
): MatchPart {
  return { key, label, weight, value, status, locked, note };
}

/** 좋은 점을 먼저, 가중치를 크게 깎은 약점이 있으면 '다만 …'으로 덧붙여요. */
function reasonOf(parts: MatchPart[]): string {
  const present = parts.filter((p): p is MatchPart & { value: number } => p.value !== null);
  const strong = present.filter((p) => p.value >= 0.5).sort((a, b) => b.weight * b.value - a.weight * a.value)[0];
  const weak = present
    .filter((p) => p.value < MATCH_RULES.weakBelow && p.weight * (1 - p.value) >= MATCH_RULES.weakLoss && p !== strong)
    .sort((a, b) => b.weight * (1 - b.value) - a.weight * (1 - a.value))[0];
  if (strong && weak) return `${strong.note}. 다만 ${weak.note}`;
  return (strong ?? weak ?? present[0])?.note ?? '';
}

function axis(parts: MatchPart[], cap: number | null, reason = reasonOf(parts)): MatchAxis {
  let sum = 0;
  let total = 0;
  for (const p of parts) {
    if (p.value === null) continue;
    sum += p.weight * p.value * (p.status ? MATCH_RULES.confidence[p.status] : 1);
    total += p.weight;
  }
  const raw = total ? Math.round((sum / total) * 100) : 0;
  const capped = cap !== null && raw > cap;
  return { score: capped ? cap : raw, capped, reason, parts };
}

// ── 맞는 정도 ──────────────────────────────────────────────────────────

function fitAxis(l: ListingPublic, p: Preferences): MatchAxis {
  const R = MATCH_RULES.fit;
  const W = R.weights;

  const modeOk = p.mode === 'unsure' ? null : l.modes.includes(p.mode);
  const modeNote =
    modeOk === null
      ? '잇는 방식은 가게를 보고 정하면 돼요'
      : modeOk
        ? `${MODE_NAME[p.mode as Mode]} 잇기가 가능해요`
        : `${l.modes.map((m) => MODE_NAME[m]).join('·')} 잇기만 가능한 가게예요`;

  // 바꿔 잇기·자리만 잇기로 원하는 업종이 들어갈 수 있으면 '바꿔서 가능' — 그대로 일치보다 조금 낮게.
  const canConvert = p.mode !== 'keep' && (l.modes.includes('change') || l.modes.includes('placeOnly'));
  const hit: keyof typeof R.category =
    p.category === 'undecided'
      ? 'undecided'
      : l.category === p.category
        ? 'same'
        : canConvert && l.convertibleTo.includes(p.category)
          ? 'converted'
          : 'none';
  const want = p.category === 'undecided' ? null : p.category;
  const categoryNote =
    hit === 'undecided'
      ? '업종은 아직 정하지 않았어요'
      : hit === 'same'
        ? `${CATEGORY_NAME[l.category]} 가게예요`
        : hit === 'converted'
          ? `${TO_CATEGORY[want!]} 바꿔 잇기가 가능한 자리예요`
          : `${TO_CATEGORY[want!]} 바꾸기는 어려운 자리예요`;

  // 준비한 돈으로 시작할 수 있나 — 예상 양도대금의 아래쪽이 준비한 돈 안이면 돼요. (준비한 돈보다 싼 가게는 감점하지 않아요.)
  const budgetMax = MATCH_RULES.budget[p.budget][1];
  const budgetValue = l.transferMin < budgetMax ? 1 : l.transferMin <= budgetMax * R.budgetNearRatio ? R.budgetNear : 0;
  const budgetNote =
    budgetValue === 1
      ? '준비한 돈 안에서 시작할 수 있어요'
      : budgetValue > 0
        ? '예상 양도대금이 준비한 돈보다 조금 높아요'
        : '예상 양도대금이 준비한 돈과 차이가 있어요';

  let residenceValue: number | null = 1;
  let residenceNote = p.residence === 'living' ? '강화에 살고 있어서 오가기 쉬워요' : '이사 오면 가게 가까이에서 지낼 수 있어요';
  if (p.residence === 'commuting') {
    residenceValue = R.commute[l.area] ?? null;
    residenceNote =
      residenceValue === null
        ? '오가는 길은 아직 확인하지 못했어요'
        : residenceValue >= 1
          ? `${l.area}은 다리에서 가까워 오가기 쉬운 편이에요`
          : residenceValue >= 0.7
            ? `${l.area}은 섬 안쪽이라 오가는 데 시간이 더 걸려요`
            : residenceValue >= 0.4
              ? `${l.area}은 다리를 한 번 더 건너야 해요`
              : `${l.area}은 배를 타야 해서 오가며 하기 어려워요`;
  }

  const parts = [
    // '바꿀 수 있다'는 사장님이 적은 가능 업종에 기대요 → 그 항목의 확인 표시를 따라가요.
    part('category', '업종', W.category, R.category[hit], categoryNote, hit === 'converted' ? l.verification.allowedUse : null),
    part('mode', '잇는 방식', W.mode, modeOk === null ? R.modeUnsure : modeOk ? 1 : 0, modeNote),
    part('budget', '준비한 돈', W.budget, budgetValue, budgetNote),
    part('residence', '오가는 길', W.residence, residenceValue, residenceNote),
  ];

  const reason =
    hit === 'converted' && modeOk !== false
      ? categoryNote
      : hit === 'same' && modeOk
        ? `${CATEGORY_NAME[l.category]} 가게를 ${MODE_NAME[p.mode as Mode]} 이을 수 있어요`
        : budgetValue < 1
          ? budgetNote
          : modeOk === false
            ? modeNote
            : hit === 'none'
              ? categoryNote
              : '준비한 돈 안에서 시작할 수 있는 가게예요';

  return axis(parts, hit === 'none' || modeOk === false ? R.cap : null, reason);
}

// ── 버틸 가능성 ────────────────────────────────────────────────────────

function viabilityAxis(l: ListingPublic, priv: ListingPrivate | null): MatchAxis {
  const R = MATCH_RULES.viability;
  const W = R.weights;
  const v = l.verification;

  const rev = priv ? priv.revenue.filter((r) => r.amount > 0).sort((a, b) => a.year - b.year) : [];
  const first = rev[0];
  const last = rev[rev.length - 1];
  const bandIndex = (REVENUE_BANDS as readonly string[]).indexOf(l.revenueBand);
  // 공개된 실제 매출이 있으면 그 값, 없으면 매출 구간의 가운데 값
  const annual: number | null = last ? last.amount : (R.bandMid[bandIndex] ?? null);

  const revenue = part(
    'revenue',
    '매출 규모',
    W.revenue,
    annual === null ? null : atLeast(annual, R.revenue),
    last ? `${last.year}년 매출이 ${formatManwon(last.amount)}이에요` : `연 매출이 ${l.revenueBand}이에요`,
    v.revenue,
  );

  let growth: number | null = null;
  let trend: MatchPart;
  if (!priv) {
    trend = part('trend', '매출 추세', W.trend, null, LOCKED_NOTE, null, true);
  } else if (!first || !last || last.year === first.year) {
    trend = part('trend', '매출 추세', W.trend, null, rev.length ? '매출 자료가 한 해뿐이라 추세를 알 수 없어요' : '매출 자료가 아직 없어요');
  } else {
    growth = Math.pow(last.amount / first.amount, 1 / (last.year - first.year)) - 1;
    const p = pct(Math.abs(growth));
    const span = last.year - first.year + 1;
    trend = part(
      'trend',
      '매출 추세',
      W.trend,
      atLeast(growth, R.trend),
      p === 0 ? `${span}년 동안 매출이 거의 그대로예요` : `${span}년 동안 매출이 해마다 평균 ${p}%씩 ${growth > 0 ? '늘었어요' : '줄었어요'}`,
      v.revenue,
    );
  }

  let rentRatio: number | null = null;
  let rent: MatchPart;
  if (!priv) {
    rent = part('rent', '임대료 부담', W.rent, null, LOCKED_NOTE, null, true);
  } else if (priv.monthlyRent === null || !last) {
    rent = part('rent', '임대료 부담', W.rent, null, priv.monthlyRent === null ? '월세를 아직 확인하지 못했어요' : '매출 자료가 아직 없어요');
  } else {
    rentRatio = (priv.monthlyRent * 12) / last.amount;
    rent = part('rent', '임대료 부담', W.rent, atMost(rentRatio, R.rent), `한 해 월세가 매출의 ${pct(rentRatio)}%예요`, v.rent);
  }

  const priceRatio = annual ? (l.transferMin + l.transferMax) / 2 / annual : null;
  const price = part(
    'price',
    '양도대금 부담',
    W.price,
    priceRatio === null ? null : atMost(priceRatio, R.price),
    priceRatio === null ? '매출을 알 수 없어 비교하지 못했어요' : `예상 양도대금이 한 해 매출의 ${pct(priceRatio)}% 정도예요`,
    v.revenue,
  );

  const years = part('years', '업력', W.years, atLeast(l.years, R.years), `${l.years}년째 하고 있는 가게예요`);

  const pl = l.place;
  const traffic = pl
    ? (() => {
        const daily = (pl.footTraffic.weekday * 5 + pl.footTraffic.weekend * 2) / 7;
        return part('traffic', '유동 인구', W.traffic, atLeast(daily, R.traffic), `하루 평균 ${num(daily)}명이 지나다녀요`, pl.footTraffic.status);
      })()
    : part('traffic', '유동 인구', W.traffic, null, NO_PLACE_NOTE);
  const rivals = pl
    ? part(
        'rivals',
        '주변 같은 업종',
        W.rivals,
        atMost(pl.nearby.sameCategory, R.rivals),
        `반경 300m 안에 같은 업종이 ${pl.nearby.sameCategory}곳 있어요`,
        pl.nearby.status,
      )
    : part('rivals', '주변 같은 업종', W.rivals, null, NO_PLACE_NOTE);
  const access = pl
    ? (() => {
        const d = Math.min(pl.nearby.marketDistanceM, pl.nearby.busStopDistanceM);
        return part('access', '찾아오기 쉬움', W.access, atMost(d, R.access), `시장이나 버스 정류장까지 ${num(d)}m예요`, pl.nearby.status);
      })()
    : part('access', '찾아오기 쉬움', W.access, null, NO_PLACE_NOTE);
  const reviews = !pl
    ? part('reviews', '손님 평', W.reviews, null, NO_PLACE_NOTE)
    : pl.reviews.count < R.reviews.minCount
      ? part('reviews', '손님 평', W.reviews, null, '리뷰가 아직 적어서 점수에 넣지 않았어요')
      : part(
          'reviews',
          '손님 평',
          W.reviews,
          atLeast(pl.reviews.rating, R.reviews),
          `별점 ${pl.reviews.rating.toFixed(1)}, 리뷰 ${num(pl.reviews.count)}개예요`,
          pl.reviews.status,
        );

  const fatal = (growth !== null && growth < R.capTrendBelow) || (rentRatio !== null && rentRatio > R.capRentAbove);
  return axis([revenue, trend, rent, price, years, traffic, rivals, access, reviews], fatal ? R.cap : null);
}

// ── 성사 가능성 ────────────────────────────────────────────────────────

function feasibilityAxis(l: ListingPublic, priv: ListingPrivate | null): MatchAxis {
  const R = MATCH_RULES.feasibility;
  const W = R.weights;

  const timing = part('timing', '넘길 시기', W.timing, R.timing[l.handoverWhen], TIMING_NOTE[l.handoverWhen]);

  const landlord = priv
    ? part('landlord', '건물주 협의', W.landlord, R.landlord[priv.landlordState], LANDLORD_NOTE[priv.landlordState], l.verification.landlord)
    : part('landlord', '건물주 협의', W.landlord, null, LOCKED_NOTE, null, true);

  const statuses = VERIFIABLE_FIELDS.map((f) => l.verification[f]);
  const nVerified = statuses.filter((s) => s === 'verified').length;
  const verified = part(
    'verified',
    '자료 확인',
    W.verified,
    statuses.reduce((sum, s) => sum + R.verified[s], 0) / statuses.length,
    nVerified ? `${statuses.length}가지 중 ${nVerified}가지를 자료로 확인했어요` : '아직 자료로 확인한 항목이 없어요',
  );

  const names = l.modes.map((m) => MODE_NAME[m]).join('·');
  const modes = part(
    'modes',
    '고를 수 있는 방식',
    W.modes,
    R.modes[Math.min(l.modes.length, R.modes.length) - 1] ?? null,
    l.modes.length > 1 ? `${names} 잇기 중에 고를 수 있어요` : `${names} 잇기만 가능해요`,
  );

  const docs = priv
    ? part('docs', '매출 자료', W.docs, R.docs[priv.revenueDocs], DOCS_NOTE[priv.revenueDocs])
    : part('docs', '매출 자료', W.docs, null, LOCKED_NOTE, null, true);

  return axis([timing, landlord, verified, modes, docs], priv?.landlordState === 'not_yet' ? R.capLandlordNotYet : null);
}

// ── 밖에서 쓰는 것 ─────────────────────────────────────────────────────

/** 가게 한 곳의 점수. priv 는 이 요청을 보낸 사람이 볼 수 있을 때만 넘겨요. */
export function scoreListing(l: ListingPublic, priv: ListingPrivate | null, prefs: Preferences | null): ListingMatch {
  const fit = prefs ? fitAxis(l, prefs) : null;
  const viability = viabilityAxis(l, priv);
  const feasibility = feasibilityAxis(l, priv);
  const O = MATCH_RULES.overall;
  return {
    fit,
    viability,
    feasibility,
    overall: fit ? Math.round(fit.score * O.fit + viability.score * O.viability + feasibility.score * O.feasibility) : null,
  };
}

/**
 * 공개 목록의 점수와 순서. 공개 값만으로 계산해요.
 * 순서: 상위 노출(광고) 가게 먼저 → 종합 점수 → 업력. 조건이 없으면 점수 없이 광고·업력 순.
 */
export function rankListings(listings: ListingPublic[], prefs: Preferences | null): RankedListing[] {
  return listings
    .map((l) => ({ ...l, match: scoreListing(l, null, prefs) }))
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) || (b.match.overall ?? 0) - (a.match.overall ?? 0) || b.years - a.years,
    );
}
