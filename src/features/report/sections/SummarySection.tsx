// (가) 요약 — 공개
import { ModeBadges, StatusMark } from '../../../components/Badges';
import { PinIcon } from '../../../components/icons';
import { categoryLabel } from '../../../data/labels';
import type { Shop } from '../../../data/types';

export default function SummarySection({ shop }: { shop: Shop }) {
  return (
    <section className="relative -mx-4 -mt-5 overflow-hidden rounded-b-[32px] bg-gradient-to-br from-brand-light via-brand to-brand-dark px-5 pb-6 pt-5 text-white">
      <div aria-hidden className="absolute -right-16 -top-16 size-56 animate-float rounded-full bg-accent/30 blur-3xl" />
      <div className="relative">
      <p className="text-[13px] font-semibold text-white/60">가게 리포트</p>
      <h1 className="mt-1 text-[26px] font-extrabold leading-tight">{shop.alias}</h1>
      <p className="mt-2 text-[15px] text-white/85">
        {categoryLabel[shop.category]} · {shop.years}년째 · 연 매출 {shop.revenueBand}
      </p>
      <p className="mt-1 flex items-center gap-1 text-[13px] text-white/65">
        <PinIcon />
        {shop.area}
      </p>
      <div className="mt-3 [&_span]:bg-white/12 [&_span]:text-white">
        <ModeBadges modes={shop.modes} />
      </div>

      <div className="mt-5 animate-fade-up rounded-[20px] bg-white p-4 text-ink shadow-lift [animation-delay:150ms]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-sub">가게를 넘기려는 이유</p>
          <StatusMark status={shop.reason.status} />
        </div>
        <p className="mt-1.5 text-[15px] leading-relaxed">{shop.reason.text}</p>
      </div>
      </div>
    </section>
  );
}
