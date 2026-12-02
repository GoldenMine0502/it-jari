// 화면 주소 모음. 해시 라우터라서 정적 호스팅에서 새로고침해도 깨지지 않아요.
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame';
import HomePage from '../features/home/HomePage';
import MatchPage from '../features/match/MatchPage';
import ShopListPage from '../features/shops/ShopListPage';
import ReportPage from '../features/report/ReportPage';
import UnlockPage from '../features/unlock/UnlockPage';
import ProgressPage from '../features/progress/ProgressPage';
import RegisterPage from '../features/register/RegisterPage';
import StatsPage from '../features/stats/StatsPage';

export default function App() {
  return (
    <HashRouter>
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/match" element={<MatchPage />} />
          <Route path="/shops" element={<ShopListPage />} />
          <Route path="/shops/:id" element={<ReportPage />} />
          <Route path="/shops/:id/unlock" element={<UnlockPage />} />
          <Route path="/progress/:id" element={<ProgressPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PhoneFrame>
    </HashRouter>
  );
}
