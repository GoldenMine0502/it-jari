// (나) 자리와 평판 — 공개. "공공 데이터와 지도 리뷰로 자동 작성" 배지
import { SparkIcon } from '../../../components/icons';
import type { Shop } from '../../../data/types';
import { Row, Section } from './Section';

const n = (v: number) => v.toLocaleString('ko-KR');
const m = (v: number) => (v === 0 ? '시장 안' : `${n(v)}m`);

export default function PlaceSection({ shop }: { shop: Shop }) {
  const { footTraffic: ft, nearby, reviews, summary } = shop.place;

  return (
    <Section
      title="자리와 평판"
      extra={
        <span className="inline-flex items-center gap-1 rounded-full border border-brand/25 px-2 py-0.5 text-[11px] font-semibold text-brand">
          <SparkIcon />
          공공 데이터와 지도 리뷰로 자동 작성
        </span>
      }
    >
      {/* 한 문단 요약 — 미리 써 둔 글이에요 (AI 호출 없음) */}
      <p className="mb-4 rounded-[18px] bg-mist px-4 py-3 text-[15px] leading-relaxed text-ink">{summary}</p>

      <Row label="지나다니는 사람 (하루 평균)" status={ft.status}>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="평일" value={`${n(ft.weekday)}명`} />
          <Stat label="주말" value={`${n(ft.weekend)}명`} />
        </div>
        <p className="mt-2 text-[13px] text-sub">많은 시간대 · {ft.peak}</p>
      </Row>

      <Row label="주변 (반경 300m)" status={nearby.status}>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="같은 업종" value={`${nearby.sameCategory}곳`} />
          <Stat label="시장까지" value={m(nearby.marketDistanceM)} />
          <Stat label="버스 정류장" value={m(nearby.busStopDistanceM)} />
        </div>
      </Row>

      <Row label="손님 평" status={reviews.status}>
        <p>
          <span className="text-[20px] font-bold text-brand"><span className="text-accent">★</span> {reviews.rating.toFixed(1)}</span>
          <span className="ml-1.5 text-[13px] text-sub">리뷰 {n(reviews.count)}개</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {reviews.tags.map((t) => (
            <span key={t} className="rounded-full bg-mist px-2.5 py-1 text-[13px] text-ink">
              #{t}
            </span>
          ))}
        </div>
      </Row>
    </Section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] bg-mist px-3 py-2">
      <p className="text-[11px] leading-tight text-sub">{label}</p>
      <p className="mt-0.5 text-[16px] font-bold text-brand">{value}</p>
    </div>
  );
}
