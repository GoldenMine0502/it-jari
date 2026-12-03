// 앱 전체 틀 — 휴대폰에서는 화면 가득, 넓은 화면에서는 가운데 폭 480px 기둥.
import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export default function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-brand sm:flex sm:justify-center">
      <aside className="hidden lg:sticky lg:top-0 lg:mr-16 lg:flex lg:h-dvh lg:max-w-xs lg:flex-col lg:justify-center">
        <p className="text-5xl font-extrabold tracking-tight text-white">잇자리</p>
        <p className="mt-4 text-lg leading-relaxed text-white/70">
          은퇴하는 가게의 자리와 단골을
          <br />
          강화로 들어오는 청년이 이어받아요.
        </p>
        <p className="mt-10 text-sm text-white/40">팀 인잇 · 인천대학교</p>
      </aside>
      <div className="relative flex min-h-dvh w-full flex-col bg-white sm:max-w-[480px] sm:shadow-2xl">{children}</div>
    </div>
  );
}
