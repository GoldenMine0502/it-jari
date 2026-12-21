// 아래 탭 막대 — 역할에 따라 칸이 달라요.
import { useEffect, type MouseEvent } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { loadPreferences, shopsEntry } from '../lib/preferences';
import { ChatIcon, HomeIcon, SearchIcon, ShieldIcon, StoreIcon, UserIcon } from './icons';

interface Item {
  to: string;
  label: string;
  Icon: React.ComponentType;
  badge?: number;
}

export default function TabBar() {
  const { user, unread } = useAuth();
  const navigate = useNavigate();

  // 청년이 다른 기기에서 고른 조건을 이 기기에도 받아 둬요 (아래 '가게 찾기'가 조건이 있는지 바로 알 수 있게)
  useEffect(() => {
    if (user?.role === 'seeker') void loadPreferences(true);
  }, [user?.id, user?.role]);

  // '가게 찾기' — 아직 조건을 고르지 않았으면 조건 고르기부터. 관리자는 조건이 없으니 그냥 목록.
  const pickFirst = (e: MouseEvent, to: string) => {
    if (to !== '/shops' || user?.role === 'admin' || shopsEntry() === '/shops') return;
    e.preventDefault();
    navigate('/match');
  };

  const items: Item[] = [{ to: '/', label: '홈', Icon: HomeIcon }];
  if (!user) {
    items.push({ to: '/shops', label: '가게 찾기', Icon: SearchIcon }, { to: '/login', label: '로그인', Icon: UserIcon });
  } else {
    if (user.role === 'owner') items.push({ to: '/owner/listings', label: '내 가게', Icon: StoreIcon });
    else items.push({ to: '/shops', label: '가게 찾기', Icon: SearchIcon });
    if (user.role === 'admin') items.push({ to: '/admin', label: '관리', Icon: ShieldIcon });
    else items.push({ to: '/chats', label: '대화', Icon: ChatIcon, badge: unread });
    items.push({ to: '/my', label: '내 정보', Icon: UserIcon });
  }

  return (
    <nav className="glass sticky bottom-0 z-30 grid border-t border-black/5 pb-[env(safe-area-inset-bottom)]" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map(({ to, label, Icon, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={(e) => pickFirst(e, to)}
          className={({ isActive }) =>
            `press relative flex flex-col items-center gap-0.5 pb-1.5 pt-1.5 text-[11px] font-semibold ${isActive ? 'text-brand-dark' : 'text-sub'}`
          }
        >
          {({ isActive }) => (
            <>
              {/* 지금 있는 탭은 아이콘 뒤에 옅은 초록 알약이 톡 튀어나와요 */}
              <span className="relative flex h-8 w-14 items-center justify-center">
                {isActive && <span aria-hidden className="absolute inset-0 animate-pop rounded-full bg-brand/12" />}
                <span className="relative">
                  <Icon />
                </span>
              </span>
              {label}
              {!!badge && (
                <span className="absolute left-1/2 top-1 ml-2.5 min-w-[18px] rounded-full bg-accent px-1 text-center text-[10px] font-bold leading-[18px] text-brand-deep shadow-card">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
