// 맞는 정도 계산 (명세서 6.2). AI가 아니라 단순 규칙이에요.
//   업종 일치 40 · 잇는 방식 가능 30 · 예산 범위 안 20 · 기본 10  = 100점
//   "아직 못 정했어요" / "잘 모르겠어요"는 해당 항목 절반 점수.
//   바꿔 잇기·자리만 잇기로 원하는 업종이 들어갈 수 있으면 업종 점수 30점(그대로 일치보다 조금 낮게).
import { categoryLabel, modeLabel } from '../data/labels';
import type { Category, Shop } from '../data/types';
import { budgetRange, type Preferences } from './preferences';

export interface MatchResult {
  shop: Shop;
  score: number; // 0~100
  reason: string; // 카드에 보여 줄 이유 한 줄
}

// "카페·디저트로", "음식점으로"처럼 조사까지 붙인 이름
const toCategory: Record<Category, string> = {
  food: '음식점으로',
  cafe: '카페·디저트로',
  retail: '판매 가게로',
  stay: '숙박·체험으로',
};

const SCORE = { category: 40, categoryConverted: 30, mode: 30, budget: 20, base: 10 } as const;

function overlaps([aMin, aMax]: [number, number], [bMin, bMax]: [number, number]): boolean {
  // 경계가 딱 맞닿는 경우(3,000 / 3,000)는 범위 밖으로 봐요.
  return aMin < bMax && bMin < aMax;
}

export function scoreShop(shop: Shop, p: Preferences): MatchResult {
  let score = SCORE.base;

  // 1) 잇는 방식
  const modeOk = p.mode === 'unsure' ? null : shop.modes.includes(p.mode);
  score += modeOk === null ? SCORE.mode / 2 : modeOk ? SCORE.mode : 0;

  // 2) 업종 — 그대로 일치 / 바꿔서 일치 / 불일치
  const canConvert =
    p.mode !== 'keep' && (shop.modes.includes('change') || shop.modes.includes('placeOnly'));
  let categoryHit: 'same' | 'converted' | 'none' | 'undecided' = 'none';
  if (p.category === 'undecided') categoryHit = 'undecided';
  else if (shop.category === p.category) categoryHit = 'same';
  else if (canConvert && shop.convertibleTo.includes(p.category)) categoryHit = 'converted';

  score +=
    categoryHit === 'same'
      ? SCORE.category
      : categoryHit === 'converted'
        ? SCORE.categoryConverted
        : categoryHit === 'undecided'
          ? SCORE.category / 2
          : 0;

  // 3) 예산
  const budgetOk = overlaps(budgetRange[p.budget], shop.transferPriceRange);
  if (budgetOk) score += SCORE.budget;

  return { shop, score, reason: buildReason(shop, p, categoryHit, modeOk, budgetOk) };
}

function buildReason(
  shop: Shop,
  p: Preferences,
  categoryHit: 'same' | 'converted' | 'none' | 'undecided',
  modeOk: boolean | null,
  budgetOk: boolean,
): string {
  if (categoryHit === 'converted' && modeOk !== false) {
    return `${toCategory[p.category as Category]} 바꿔 잇기가 가능한 자리예요`;
  }
  if (categoryHit === 'same' && modeOk) {
    return `${categoryLabel[shop.category]} 가게를 ${modeLabel[p.mode as keyof typeof modeLabel]} 이을 수 있어요`;
  }
  if (!budgetOk) return '예상 양도대금이 준비한 돈과 차이가 있어요';
  if (modeOk === false) {
    return `${shop.modes.map((m) => modeLabel[m]).join('·')} 잇기만 가능한 가게예요`;
  }
  return '준비한 돈 안에서 시작할 수 있는 가게예요';
}

/** 점수 높은 순. 같으면 업력이 긴 가게를 위로. */
export function rankShops(shops: Shop[], p: Preferences): MatchResult[] {
  return shops
    .map((s) => scoreShop(s, p))
    .sort((a, b) => b.score - a.score || b.shop.years - a.shop.years);
}
