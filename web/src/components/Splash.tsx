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
      className="pointer-events-none fixed inset-0 z-50 sm:absolute flex animate-splash-out flex-col items-center justify-center bg-hero text-white"
    >
      <div className="absolute -left-16 -top-10 size-64 rounded-full bg-white/10 blur-3xl" />
      <div className="animate-pop">
        <AppIcon size={96} animated />
      </div>
      <p className="mt-6 animate-fade-up text-[40px] [animation-delay:250ms]">
        <BrandName />
      </p>
      <p className="mt-2 animate-fade-up text-[15px] text-white/85 [animation-delay:400ms]">끝과 시작을 함께</p>
      <p className="absolute bottom-10 animate-fade-up text-[13px] font-semibold tracking-[0.2em] text-white/60 [animation-delay:550ms]">
        in-it
      </p>
    </div>
  );
}
