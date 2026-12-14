// 모바일에서는 화면 가득, 넓은 화면(프로젝터)에서는 가운데 아이폰 모양 틀(폭 420px)로 보여 줘요.
import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AppIcon, BrandName } from './Brand';
import Splash from './Splash';

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { pathname, search } = useLocation();

  // 화면이 바뀌면 맨 위로 (휴대폰 틀 안 스크롤 + 모바일 창 스크롤 둘 다)
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <div className="relative min-h-dvh overflow-hidden sm:flex sm:items-center sm:justify-center sm:p-6">
      {/* 넓은 화면 배경: 천천히 떠다니는 빛 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
        <div className="absolute -left-40 -top-40 size-[520px] animate-float rounded-full bg-brand-light/50 blur-3xl" />
        <div className="absolute -bottom-48 right-[-10%] size-[560px] animate-float-slow rounded-full bg-accent/25 blur-3xl" />
      </div>

      {/* 틀 바깥 장식 문구 — 넓은 화면에서만 */}
      <aside className="relative hidden animate-fade-up lg:mr-20 lg:block lg:max-w-xs">
        <AppIcon size={72} />
        <p className="mt-6 text-6xl font-extrabold tracking-tight text-white">
          <BrandName />
        </p>
        <p className="mt-4 text-lg leading-relaxed text-white/70">
          은퇴하는 가게의 자리와 단골을
          <br />
          강화로 들어오는 청년이 이어받아요.
        </p>
        <p className="mt-10 text-sm text-white/40">in-it · 인천대학교</p>
      </aside>

      <div className="relative flex min-h-dvh w-full flex-col bg-white sm:h-[min(880px,calc(100dvh-48px))] sm:min-h-0 sm:w-[420px] sm:overflow-hidden sm:rounded-[54px] sm:shadow-[0_0_0_10px_#050f0b,0_0_0_12px_#2a3a33,0_40px_80px_-20px_rgb(0_0_0/0.6)]">
        <Splash />
        <StatusBar dark={pathname === '/'} />
        <div ref={scrollRef} className="flex flex-1 flex-col sm:overflow-y-auto sm:overscroll-contain">
          {/* 화면이 바뀔 때마다 옆에서 스르륵 들어와요 */}
          <div key={pathname + search} className="flex flex-1 animate-page-in flex-col">
            {children}
          </div>
        </div>
        {/* 아래 홈 막대 */}
        <div aria-hidden className="pointer-events-none absolute bottom-2 left-1/2 hidden h-[5px] w-32 -translate-x-1/2 rounded-full bg-black/30 sm:block" />
      </div>
    </div>
  );
}

/** 넓은 화면의 휴대폰 틀에서만 보이는 가짜 상태 표시줄 (9:41 + 다이내믹 아일랜드) */
function StatusBar({ dark }: { dark: boolean }) {
  return (
    <div aria-hidden className={`relative z-30 hidden h-12 shrink-0 items-center justify-between px-8 text-[15px] font-semibold transition-colors duration-500 sm:flex ${
        dark ? 'bg-brand text-white' : 'bg-white text-black'
      }`}>
      <span className="w-14">9:41</span>
      <span className="absolute left-1/2 top-2.5 h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />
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
