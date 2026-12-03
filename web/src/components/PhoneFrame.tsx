// 모바일에서는 화면 가득, 넓은 화면(프로젝터)에서는 가운데 휴대폰 틀(폭 420px)로 보여 줘요.
import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { pathname, search } = useLocation();

  // 화면이 바뀌면 맨 위로 (휴대폰 틀 안 스크롤 + 모바일 창 스크롤 둘 다)
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <div className="min-h-dvh sm:flex sm:items-center sm:justify-center sm:p-6">
      {/* 틀 바깥 장식 문구 — 넓은 화면에서만 */}
      <aside className="hidden lg:mr-16 lg:block lg:max-w-xs">
        <p className="text-5xl font-extrabold tracking-tight text-white">잇자리</p>
        <p className="mt-4 text-lg leading-relaxed text-white/70">
          은퇴하는 가게의 자리와 단골을
          <br />
          강화로 들어오는 청년이 이어받아요.
        </p>
        <p className="mt-10 text-sm text-white/40">팀 인잇 · 인천대학교</p>
      </aside>

      <div className="relative flex min-h-dvh w-full flex-col bg-white sm:h-[min(880px,calc(100dvh-48px))] sm:min-h-0 sm:w-[420px] sm:overflow-hidden sm:rounded-[44px] sm:border-[10px] sm:border-brand-dark sm:shadow-2xl">
        <div ref={scrollRef} className="flex flex-1 flex-col sm:overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
