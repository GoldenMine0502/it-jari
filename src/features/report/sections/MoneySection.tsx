// (라) 매출과 임대 조건 — 잠금 / 풀림
// 잠겨 있을 때는 진짜 숫자를 화면(DOM)에 아예 넣지 않아요. 흐린 가짜 막대만 그려요.
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis } from 'recharts';
import Button from '../../../components/Button';
import { LockIcon } from '../../../components/icons';
import { formatManwon, pricing } from '../../../data/pricing';
import type { Shop } from '../../../data/types';
import { Row, Section } from './Section';

interface Props {
  shop: Shop;
  unlocked: boolean;
  onUnlock: () => void;
  onTrial: () => void;
}

export default function MoneySection({ shop, unlocked, onUnlock, onTrial }: Props) {
  return (
    <Section
      title="매출과 임대 조건"
      extra={
        !unlocked && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-light to-brand px-2 py-0.5 text-[11px] font-semibold text-white">
            <LockIcon size={11} />
            잠김
          </span>
        )
      }
    >
      {unlocked ? <Unlocked shop={shop} onTrial={onTrial} /> : <Locked onUnlock={onUnlock} />}
    </Section>
  );
}

function Locked({ onUnlock }: { onUnlock: () => void }) {
  return (
    <div>
      <div className="relative overflow-hidden rounded-[20px] bg-mist">
        {/* 흐린 가짜 그래프와 표 — 진짜 값이 아니에요 */}
        <div aria-hidden className="select-none p-4 blur-[6px]">
          <div className="flex h-32 items-end justify-around gap-4 px-2">
            {[88, 80, 72].map((h, i) => (
              <div key={i} className="w-12 rounded-t-lg bg-brand/50" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex justify-between">
                <div className="h-3 w-20 rounded bg-sub/40" />
                <div className="h-3 w-24 rounded bg-sub/40" />
              </div>
            ))}
          </div>
        </div>
        {/* 반짝이는 빛이 지나가요 */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/30 text-brand">
          <span className="flex size-16 animate-wiggle items-center justify-center rounded-[20px] bg-white shadow-lift">
            <LockIcon />
          </span>
        </div>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-ink">
        최근 3년 매출, 월세와 보증금, 건물주 확인 내용은 <b className="font-semibold text-brand">착수금을 낸 뒤</b> 볼 수
        있어요.
      </p>
      <Button className="mt-4" onClick={onUnlock}>
        {pricing.deposit}만 원 내고 전체 리포트 보기
      </Button>
    </div>
  );
}

function Unlocked({ shop, onTrial }: { shop: Shop; onTrial: () => void }) {
  const { revenue, trendNote, rent, landlord } = shop.locked;
  const last = revenue.length - 1;
  const data = revenue.map((r) => ({ year: `${r.year}년`, amount: r.amount }));
  // 움직임 줄이기 설정을 켠 사람에게는 막대 애니메이션을 끄고 바로 보여 줘요.
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  return (
    <div>
      <p className="text-[13px] font-semibold text-sub">최근 3년 매출</p>
      <div className="mt-2 h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#6B7C73', fontSize: 13 }} />
            <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={56} isAnimationActive={!reduceMotion} animationDuration={700}>
              {data.map((_, i) => (
                <Cell key={i} fill={i === last ? '#123D2C' : '#A9BDB2'} />
              ))}
              <LabelList
                dataKey="amount"
                position="top"
                formatter={(v) => formatManwon(Number(v)).replace(' 원', '')}
                style={{ fill: '#3D5247', fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 animate-fade-up rounded-[16px] bg-mist px-4 py-3 text-[15px] font-semibold text-brand">{trendNote}</p>

      <div className="mt-4">
        <Row label="월세와 보증금" status={rent.status}>
          {rent.status === 'unknown' ? (
            <span className="text-sub">아직 확인하지 못했어요</span>
          ) : (
            <>
              보증금 <b className="font-semibold">{formatManwon(rent.deposit)}</b> · 월세{' '}
              <b className="font-semibold">{formatManwon(rent.monthly)}</b>
            </>
          )}
        </Row>
        <Row label="건물주 확인" status={landlord.status}>
          {landlord.text}
        </Row>
      </div>

      <Button className="mt-5" onClick={onTrial}>
        2주 체험 신청하기
      </Button>
      <p className="mt-2 text-center text-[12px] text-sub">약정을 맺고 사장님과 2주 동안 같이 일해 봐요</p>
    </div>
  );
}
