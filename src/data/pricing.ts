// 가격은 팀이 세운 가정이에요(명세서 12장). 바뀌면 이 파일만 고치면 돼요. 단위: 만 원
export const pricing = {
  deposit: 30, // 교육비 — 전체 리포트 열람 + 2주 체험 (발표 자료의 "교육비")
  package: 300, // 승계 프로그램 (인수인계 + 6개월 안착)
  subscriptionMonthly: 15, // 안착 구독 (월)
  subscriptionMonths: 6,
} as const;

export const pricingTotal =
  pricing.deposit + pricing.package + pricing.subscriptionMonthly * pricing.subscriptionMonths;

/** 30 → "30만 원", 3000 → "3,000만 원", 12400 → "1억 2,400만 원" */
export function formatManwon(v: number): string {
  if (v >= 10000) {
    const eok = Math.floor(v / 10000);
    const rest = v % 10000;
    return rest ? `${eok}억 ${rest.toLocaleString('ko-KR')}만 원` : `${eok}억 원`;
  }
  return `${v.toLocaleString('ko-KR')}만 원`;
}
