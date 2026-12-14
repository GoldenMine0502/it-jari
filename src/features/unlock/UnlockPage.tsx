// 6.4 착수금 — 실제 결제는 없어요. 누가 눌렀는지 세는 게 목적이에요.
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/Button';
import ChoiceGroup from '../../components/ChoiceGroup';
import { SproutIcon } from '../../components/icons';
import Screen from '../../components/Screen';
import { pricing } from '../../data/pricing';
import { findShop } from '../../data/shops';
import { track } from '../../lib/track';
import { useTrackOnce } from '../../lib/useTrackOnce';

type Answer = 'yes' | 'cheaper' | 'no';

const answers: { value: Answer; label: string }[] = [
  { value: 'yes', label: '낼 거예요' },
  { value: 'cheaper', label: '가격이 낮으면 낼 거예요' },
  { value: 'no', label: '안 낼 거예요' },
];

export default function UnlockPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const shop = findShop(id);
  const [answer, setAnswer] = useState<Answer | null>(null);

  // 화면에 들어오는 순간 기록
  useTrackOnce('unlock_click', { shopId: id }, id ?? '');

  if (!shop) return <Navigate to="/shops" replace />;

  const choose = (v: Answer) => {
    setAnswer(v);
    track('unlock_answer', { shopId: shop.id, answer: v });
  };

  return (
    <Screen
      title="전체 리포트 보기"
      back={`/shops/${shop.id}`}
      bottom={
        <Button variant="dark" onClick={() => navigate(`/shops/${shop.id}?unlocked=1`)}>
          시연 계속 보기
        </Button>
      }
    >
      <div className="flex animate-fade-up flex-col items-center pt-6 text-center">
        <span className="flex size-20 animate-pop items-center justify-center rounded-[26px] bg-gradient-to-br from-accent-light to-accent text-white shadow-glow">
          <SproutIcon />
        </span>
        <h2 className="mt-5 text-[24px] font-extrabold leading-snug text-brand">아직 준비 중인 서비스예요.</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-sub">
          잇-자리는 지금 사업을 준비하고 있어요.
          <br />
          <b className="font-semibold text-ink">실제로 돈이 나가지 않아요.</b>
        </p>
      </div>

      <div className="mt-8 animate-fade-up rounded-[26px] bg-white p-5 shadow-card [animation-delay:150ms]">
        <p className="text-[16px] font-bold text-brand">
          교육비 {pricing.deposit}만 원이면 실제로 낼 생각이 있나요?
          <span className="ml-1 text-[13px] font-medium text-sub">(선택)</span>
        </p>
        <div className="mt-3">
          <ChoiceGroup name="교육비 의향" columns={1} options={answers} value={answer} onChange={choose} />
        </div>
        {answer && <p className="mt-3 animate-pop text-center text-[13px] font-semibold text-brand-light">답해 주셔서 고마워요!</p>}
      </div>
    </Screen>
  );
}
