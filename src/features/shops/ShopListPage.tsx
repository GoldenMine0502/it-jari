// 6.2 추천 가게 목록 — 1단계 공개: 익명 요약만
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ModeBadges } from '../../components/Badges';
import { ChevronIcon, PinIcon } from '../../components/icons';
import Screen from '../../components/Screen';
import { categoryLabel } from '../../data/labels';
import { shops } from '../../data/shops';
import { rankShops, type MatchResult } from '../../lib/match';
import { loadPreferences } from '../../lib/preferences';
import { nth } from '../../lib/stagger';

export default function ShopListPage() {
  const prefs = loadPreferences();
  // 조건 없이 바로 들어오면 조건 입력으로 돌려보내요.
  if (!prefs) return <Navigate to="/match" replace />;
  const results = rankShops(shops, prefs);

  return (
    <Screen title="추천 가게" back="/match" tone="mist">
      <div className="animate-fade-up px-1">
        <p className="text-[24px] font-extrabold leading-snug tracking-tight text-brand">
          맞는 가게 <span className="text-accent">{results.length}곳</span>을
          <br />
          찾았어요
        </p>
        <p className="mt-1.5 text-[13px] text-sub">처음에는 가게 이름 없이 요약만 보여 드려요.</p>
      </div>

      <ul className="stagger mt-5 space-y-3.5">
        {results.map((r, i) => (
          <li key={r.shop.id} style={nth(i + 1)}>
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
      className={`press relative block overflow-hidden rounded-[26px] bg-white p-5 hover:shadow-lift ${
        top ? 'shadow-lift ring-2 ring-brand-light/70' : 'shadow-card'
      }`}
    >
      {/* 맞는 정도 */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ScoreRing score={score} top={top} />
          <p className="text-[14px] font-bold text-brand">
            내 조건과 <span className="text-[17px]">{score}%</span> 맞아요
          </p>
        </div>
        {top && (
          <span className="animate-pop rounded-full bg-gradient-to-r from-accent-light to-accent px-2.5 py-1 text-[11px] font-bold text-white shadow-glow [animation-delay:400ms]">
            가장 잘 맞아요
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[13px] text-sub">{reason}</p>

      <hr className="my-4 border-line/80" />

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
        <span className="mt-1 flex size-8 items-center justify-center rounded-full bg-mist text-sub">
          <ChevronIcon />
        </span>
      </div>

      <div className="mt-3">
        <ModeBadges modes={shop.modes} />
      </div>

      <p className="mt-4 rounded-[16px] bg-mist px-4 py-3 text-[14px] leading-relaxed text-ink">
        <span className="mr-1 font-semibold text-brand">사장님 한마디</span>“{shop.ownerNote}”
      </p>
    </Link>
  );
}

/** 점수를 작은 원 그래프로 — 화면에 들어오면 0에서 차오르는 애니메이션 */
function ScoreRing({ score, top }: { score: number; top: boolean }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setShown(score), 250);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r={r} fill="none" stroke="#E8EEEA" strokeWidth="5" />
      <circle
        cx="20"
        cy="20"
        r={r}
        fill="none"
        stroke={top ? '#F36A3D' : '#1F6B4C'}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${(c * shown) / 100} ${c}`}
        transform="rotate(-90 20 20)"
        style={{ transition: 'stroke-dasharray 1.1s cubic-bezier(0.32, 0.72, 0, 1)' }}
      />
    </svg>
  );
}
