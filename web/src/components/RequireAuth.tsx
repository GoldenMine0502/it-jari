// 로그인(또는 특정 역할)이 필요한 화면 감싸기
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Role } from '@shared/domain';
import { useAuth } from '../lib/auth';
import { Loading } from './States';
import Screen from './Screen';

// guestOk: 로그인하지 않은 사람에게도 보여 줘요 (가입 전에 먼저 둘러보는 화면). 다른 역할로 로그인한 사람은 그대로 막아요.
export default function RequireAuth({ roles, guestOk = false, children }: { roles?: Role[]; guestOk?: boolean; children: ReactNode }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Loading />;
  if (!user && guestOk) return <>{children}</>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <Screen title="권한 없음" back="/" tabs>
        <p className="py-10 text-center text-[15px] text-sub">이 화면은 {roles.includes('owner') ? '사장님' : roles.includes('admin') ? '관리자' : '청년'} 계정으로만 볼 수 있어요.</p>
      </Screen>
    );
  }
  return <>{children}</>;
}
