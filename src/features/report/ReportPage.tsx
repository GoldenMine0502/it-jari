// 6.3 가게 리포트 — 시연의 중심. ?unlocked=1 이면 (라) 구역이 풀려요.
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Screen from '../../components/Screen';
import { findShop } from '../../data/shops';
import { track } from '../../lib/track';
import { useTrackOnce } from '../../lib/useTrackOnce';
import AssetsSection from './sections/AssetsSection';
import LegendSection from './sections/LegendSection';
import MoneySection from './sections/MoneySection';
import PlaceSection from './sections/PlaceSection';
import SummarySection from './sections/SummarySection';

export default function ReportPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const shop = findShop(id);
  const unlocked = params.get('unlocked') === '1';

  useTrackOnce('shop_view', { shopId: id, unlocked }, `${id}-${unlocked}`);

  if (!shop) return <Navigate to="/shops" replace />;

  return (
    <Screen title={shop.alias} back="/shops" tone="mist">
      <div className="space-y-3">
        <SummarySection shop={shop} />
        <PlaceSection shop={shop} />
        <AssetsSection shop={shop} />
        <MoneySection
          shop={shop}
          unlocked={unlocked}
          onUnlock={() => navigate(`/shops/${shop.id}/unlock`)}
          onTrial={() => {
            track('trial_apply', { shopId: shop.id });
            navigate(`/progress/${shop.id}`);
          }}
        />
        <LegendSection />
      </div>
    </Screen>
  );
}
