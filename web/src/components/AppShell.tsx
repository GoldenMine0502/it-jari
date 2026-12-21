// 앱 전체 틀 — 휴대폰에서는 화면 가득, 넓은 화면(노트북·프로젝터)에서는 가운데 아이폰 모양 틀(폭 420px) 안에 보여 줘요.
// 넓은 화면 배경(민트 화이트)에는 초록·골드 빛이 천천히 떠다니고, 화면이 바뀔 때마다 옆에서 스르륵 들어와요.
import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { SCROLL_ROOT_ID, scrollToTop } from '../lib/scrollRoot';
import { AppIcon, BrandName } from './Brand';
import Splash from './Splash';

export default function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  // 화면이 바뀌면 맨 위로 (휴대폰 틀 안 스크롤 + 모바일 창 스크롤 둘 다)
  useEffect(() => {
    scrollToTop();
  }, [pathname]);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-mist sm:flex sm:h-dvh sm:items-center sm:justify-center sm:overflow-hidden sm:p-6">
      {/* 넓은 화면 배경: 천천히 떠다니는 빛 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block">
        <div className="absolute -left-40 -top-40 size-[520px] animate-float rounded-full bg-brand-light/30 blur-3xl" />
        <div className="absolute -bottom-48 right-[-10%] size-[560px] animate-float-slow rounded-full bg-accent-light/35 blur-3xl" />
      </div>

      {/* 틀 바깥 소개 — 아주 넓은 화면에서만 */}
      <aside className="relative hidden animate-fade-up lg:mr-20 lg:flex lg:max-w-xs lg:flex-col">
        <AppIcon size={72} animated />
        <p className="mt-6 text-6xl text-ink">
          <BrandName />
        </p>
        <p className="mt-4 text-2xl font-extrabold tracking-tight text-brand-dark">끝과 시작을 함께.</p>
        <p className="mt-3 text-lg font-medium leading-relaxed text-ink/85">
          은퇴하는 가게의 자리와 단골을
          <br />
          다음 사장님이 이어받아요.
        </p>
        <p className="mt-10 text-sm text-sub">in-it · 인천대학교</p>
      </aside>

      {/* 아이폰 틀 */}
      <div className="relative flex min-h-dvh w-full flex-col bg-white sm:h-[min(880px,calc(100dvh-48px))] sm:min-h-0 sm:w-[420px] sm:shrink-0 sm:overflow-hidden sm:rounded-[54px] sm:shadow-phone">
        <Splash />
        <StatusBar />
        <div id={SCROLL_ROOT_ID} className="flex flex-1 flex-col sm:overflow-y-auto sm:overscroll-contain">
          <div key={pathname} className="flex flex-1 animate-page-in flex-col">
            {children}
          </div>
        </div>
        {/* 아래 홈 막대 자리 — 탭 막대·입력 칸이 둥근 모서리에 가리지 않게 (실제 아이폰의 아래 안전 영역) */}
        <div aria-hidden className="relative hidden h-6 shrink-0 bg-white sm:block">
          <span className="absolute bottom-2 left-1/2 h-[5px] w-32 -translate-x-1/2 rounded-full bg-ink/35" />
        </div>
      </div>
    </div>
  );
}

/** 넓은 화면의 휴대폰 틀에서만 보이는 상태 표시줄 (9:41 + 다이내믹 아일랜드) */
function StatusBar() {
  return (
    <div aria-hidden className="relative z-30 hidden h-12 shrink-0 items-center justify-between bg-white px-8 text-[15px] font-semibold text-ink sm:flex">
      <span className="w-14">9:41</span>
      <span className="absolute left-1/2 top-2.5 h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-black" />
      <span className="flex w-14 items-center justify-end gap-1.5">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" opacity=".4" />
          <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" />
          <path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4z" fill="currentColor" opacity=".5" />
        </svg>
      </span>
    </div>
  );
}
