// 6.2 추천 가게 목록 — 1단계 공개: 익명 요약만
import { Link, Navigate } from 'react-router-dom';
import { ModeBadges } from '../../components/Badges';
import { ChevronIcon, PinIcon } from '../../components/icons';
import Screen from '../../components/Screen';
import { categoryLabel } from '../../data/labels';
import { shops } from '../../data/shops';
import { rankShops, type MatchResult } from '../../lib/match';
import { loadPreferences } from '../../lib/preferences';

export default function ShopListPage() {
  const prefs = loadPreferences();
  // 조건 없이 바로 들어오면 조건 입력으로 돌려보내요.
  if (!prefs) return <Navigate to="/match" replace />;
  const results = rankShops(shops, prefs);

  return (
    <Screen title="추천 가게" back="/match" tone="mist">
      <p className="text-[19px] font-bold leading-snug text-brand">
        조건에 맞는 가게 <span className="text-accent">{results.length}곳</span>을 찾았어요.
      </p>
      <p className="mt-1 text-[13px] text-sub">처음에는 가게 이름 없이 요약만 보여 드려요.</p>

      <ul className="mt-5 space-y-3">
        {results.map((r, i) => (
          <li key={r.shop.id}>
            <ShopCard result={r} top={i === 0} />
          </li>
        ))}
      </ul>
    </Screen>
  );
}

function ShopCard({ result: { shop, score, reason }, top }: { result: MatchResult; top: boolean }) {
  return (
    <Link
      to={`/shops/${shop.id}`}
      className={`block rounded-3xl border-2 bg-white p-5 transition hover:border-brand/40 ${
        top ? 'border-brand' : 'border-transparent'
      }`}
    >
      {/* 맞는 정도 */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ScoreRing score={score} />
          <p className="text-[14px] font-bold text-brand">
            내 조건과 <span className="text-[17px]">{score}%</span> 맞아요
          </p>
        </div>
        {top && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">가장 잘 맞아요</span>}
      </div>
      <p className="mt-1.5 text-[13px] text-sub">{reason}</p>

      <hr className="my-4 border-line" />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[19px] font-bold text-brand">{shop.alias}</h2>
          <p className="mt-1 text-[14px] text-ink">
            {categoryLabel[shop.category]} · <b className="font-semibold">{shop.years}년</b> · 연 매출 {shop.revenueBand}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[13px] text-sub">
            <PinIcon />
            {shop.area}
          </p>
        </div>
        <span className="mt-1 text-sub">
          <ChevronIcon />
        </span>
      </div>

      <div className="mt-3">
        <ModeBadges modes={shop.modes} />
      </div>

      <p className="mt-4 rounded-2xl bg-mist px-4 py-3 text-[14px] leading-relaxed text-ink">
        <span className="mr-1 font-semibold text-brand">사장님 한마디</span>“{shop.ownerNote}”
      </p>
    </Link>
  );
}

/** 점수를 작은 원 그래프로 */
function ScoreRing({ score }: { score: number }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" stroke="#DFE7E2" strokeWidth="4" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="#123D2C"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${(c * score) / 100} ${c}`}
        transform="rotate(-90 18 18)"
      />
    </svg>
  );
}
