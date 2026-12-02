// (다) 넘겨받을 수 있는 것 — 공개. 자리 / 단골 / 설비 / 방식 네 칸
import { StatusMark } from '../../../components/Badges';
import type { Shop } from '../../../data/types';
import { Section } from './Section';

export default function AssetsSection({ shop }: { shop: Shop }) {
  const cells = [
    { key: '자리', text: shop.assets.place },
    { key: '단골', text: shop.assets.regulars },
    { key: '설비', text: shop.assets.equipment },
    { key: '방식', text: shop.assets.knowhow },
  ];

  return (
    <Section title="넘겨받을 수 있는 것">
      <div className="grid grid-cols-2 gap-2">
        {cells.map((c) => (
          <div key={c.key} className="rounded-[18px] bg-mist p-3.5">
            <p className="text-[15px] font-bold text-brand">{c.key}</p>
            <p className="mt-1 text-[13px] leading-snug text-ink">{c.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 rounded-[18px] border border-line/80 px-4 py-3">
        <p className="text-[14px] leading-relaxed text-ink">
          <span className="font-semibold text-brand">가능한 업종 </span>
          {shop.allowedUse.text}
        </p>
        <StatusMark status={shop.allowedUse.status} />
      </div>
    </Section>
  );
}
