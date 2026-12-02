// 잇자리 시연용 데이터 타입. 명세서 7장을 그대로 옮기고, 매칭에 필요한 필드(convertibleTo)만 더했어요.

/** 확인함 / 사장님 말씀 / 미확인 */
export type Status = 'verified' | 'stated' | 'unknown';

export type Category = 'food' | 'cafe' | 'retail' | 'stay';
export type Mode = 'keep' | 'change' | 'placeOnly';

export interface Shop {
  id: string;
  alias: string; // "강화읍 떡집 A" — 실제 상호는 쓰지 않아요
  category: Category;
  /** 바꿔 잇기·자리만 잇기로 들어올 수 있는 업종. 매칭 점수에서 '업종 일치'를 판단할 때 써요. */
  convertibleTo: Category[];
  years: number;
  area: string;
  revenueBand: string;
  modes: Mode[];
  transferPriceRange: [number, number]; // 만 원
  ownerNote: string;
  reason: { text: string; status: Status };
  place: {
    footTraffic: { weekday: number; weekend: number; peak: string; status: Status };
    nearby: { sameCategory: number; marketDistanceM: number; busStopDistanceM: number; status: Status };
    reviews: { rating: number; count: number; tags: string[]; status: Status };
    summary: string;
  };
  assets: { place: string; regulars: string; equipment: string; knowhow: string };
  allowedUse: { text: string; status: Status };
  locked: {
    revenue: { year: number; amount: number }[]; // 3년, 만 원
    trendNote: string;
    rent: { deposit: number; monthly: number; status: Status };
    landlord: { text: string; status: Status };
  };
}
