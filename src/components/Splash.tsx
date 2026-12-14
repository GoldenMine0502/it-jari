// 앱을 처음 열 때 잠깐 보이는 시작 화면 (한 번 연 탭에서는 다시 안 나와요).
// 화면 위에 그림만 얹는 거라 클릭을 막지 않아요(pointer-events-none).
import { useEffect, useState } from 'react';
import { AppIcon, BrandName } from './Brand';

const KEY = 'itjari_splash_seen';

export default function Splash() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // 저장이 막혀도 괜찮아요
    }
    const t = setTimeout(() => setShow(false), 2000);
    return () => clearTimeout(t);
  }, [show]);

  if (!show) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 sm:absolute flex animate-splash-out flex-col items-center justify-center bg-gradient-to-br from-brand-light via-brand to-brand-dark text-white"
    >
      <div className="absolute -right-16 top-10 size-64 rounded-full bg-accent/30 blur-3xl" />
      <div className="animate-pop">
        <AppIcon size={96} />
      </div>
      <p className="mt-6 animate-fade-up text-[40px] font-extrabold tracking-tight [animation-delay:250ms]">
        <BrandName />
      </p>
      <p className="mt-2 animate-fade-up text-[15px] text-white/70 [animation-delay:400ms]">닫힐 자리를, 이을 자리로</p>
      <p className="absolute bottom-10 animate-fade-up text-[13px] font-semibold tracking-[0.2em] text-white/45 [animation-delay:550ms]">
        in-it
      </p>
    </div>
  );
}
