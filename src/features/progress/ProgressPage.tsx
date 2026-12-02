// 6.5 진행 현황 — 세로 단계 표시. 지금은 "2주 체험" 단계.
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/Button';
import { CheckIcon } from '../../components/icons';
import Screen from '../../components/Screen';
import { formatManwon, pricing, pricingTotal } from '../../data/pricing';
import { findShop } from '../../data/shops';

type StepState = 'done' | 'current' | 'todo';

const steps: { title: string; desc: string; state: StepState; accent?: boolean }[] = [
  { title: '가게 고르기', desc: '리포트를 보고 이어받을 가게를 골랐어요.', state: 'done' },
  { title: '2주 체험', desc: '약정을 맺고 사장님과 2주 동안 같이 일해요.', state: 'current', accent: true },
  { title: '잇는 방식 정하기', desc: '남길 것과 바꿀 것을 같이 정해요.', state: 'todo' },
  { title: '계약', desc: '임대차 계약은 제휴 공인중개사가 진행해요.', state: 'todo' },
  { title: '안착 6개월', desc: '장부, 홍보, 새 단장을 도와드려요.', state: 'todo', accent: true },
];

export default function ProgressPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const shop = findShop(id);
  if (!shop) return <Navigate to="/" replace />;

  const costs = [
    { label: '착수금', value: formatManwon(pricing.deposit) },
    { label: '승계 패키지', value: formatManwon(pricing.package) },
    {
      label: '안착 구독',
      value: `월 ${formatManwon(pricing.subscriptionMonthly)} × ${pricing.subscriptionMonths}개월`,
    },
  ];

  return (
    <Screen
      title="진행 현황"
      back={`/shops/${shop.id}?unlocked=1`}
      bottom={
        <Button variant="outline" onClick={() => navigate('/')}>
          처음으로
        </Button>
      }
    >
      <p className="text-[13px] font-semibold text-sub">{shop.alias}</p>
      <p className="mt-1 text-[21px] font-extrabold leading-snug text-brand">
        2주 체험 신청을 받았어요.
        <br />
        사장님께 일정을 여쭤볼게요.
      </p>

      <ol className="mt-7">
        {steps.map((s, i) => (
          <Step key={s.title} n={i + 1} {...s} last={i === steps.length - 1} />
        ))}
      </ol>

      <section className="mt-4 rounded-3xl bg-mist p-5">
        <h2 className="text-[16px] font-bold text-brand">비용 안내</h2>
        <dl className="mt-3 space-y-2 text-[15px]">
          {costs.map((c) => (
            <div key={c.label} className="flex justify-between gap-2">
              <dt className="text-sub">{c.label}</dt>
              <dd className="text-right font-semibold text-ink">{c.value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-2 border-t border-line pt-3">
            <dt className="font-bold text-brand">합계</dt>
            <dd className="text-[18px] font-extrabold text-brand">{formatManwon(pricingTotal)}</dd>
          </div>
        </dl>
      </section>
    </Screen>
  );
}

function Step({
  n,
  title,
  desc,
  state,
  accent,
  last,
}: {
  n: number;
  title: string;
  desc: string;
  state: StepState;
  accent?: boolean;
  last: boolean;
}) {
  // 동그라미 색: 완료=초록, 주황 단계(차별점)=주황, 나머지=회색 테두리
  const dot =
    state === 'done'
      ? 'bg-brand text-white'
      : accent
        ? 'bg-accent text-white'
        : 'border-2 border-line bg-white text-sub';

  return (
    <li className="relative flex gap-4 pb-6">
      {!last && <span aria-hidden className="absolute left-[17px] top-10 h-[calc(100%-36px)] w-0.5 bg-line" />}
      <span
        className={`relative flex size-9 shrink-0 items-center justify-center rounded-full text-[15px] font-bold ${dot} ${
          state === 'current' ? 'ring-4 ring-accent/25' : ''
        }`}
      >
        {state === 'done' ? <CheckIcon /> : n}
      </span>
      <div className={`pt-1 ${state === 'current' ? 'rounded-2xl' : ''}`}>
        <p className={`flex items-center gap-2 text-[17px] font-bold ${accent ? 'text-accent' : 'text-brand'}`}>
          {title}
          {state === 'current' && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">진행 중</span>
          )}
          {state === 'done' && <span className="text-[12px] font-semibold text-sub">완료</span>}
        </p>
        <p className="mt-0.5 text-[14px] leading-relaxed text-sub">{desc}</p>
      </div>
    </li>
  );
}
