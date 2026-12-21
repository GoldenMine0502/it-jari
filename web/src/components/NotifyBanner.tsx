// 아이폰 알림처럼 위에서 톡 내려오는 배너. 몇 초 뒤 저절로, 또는 누르면 사라져요.
import { useEffect, useState } from 'react';
import { AppIcon } from './Brand';

interface Props {
  title: string;
  body: string;
  delayMs?: number;
  durationMs?: number;
}

export default function NotifyBanner({ title, body, delayMs = 1400, durationMs = 5200 }: Props) {
  const [phase, setPhase] = useState<'wait' | 'show' | 'gone'>('wait');

  useEffect(() => {
    const a = setTimeout(() => setPhase('show'), delayMs);
    const b = setTimeout(() => setPhase('gone'), delayMs + durationMs);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [delayMs, durationMs]);

  if (phase !== 'show') return null;

  return (
    // 높이 0짜리 sticky 자리에 걸어 두면 휴대폰 틀 안에서도, 실제 휴대폰에서도 맨 위에 붙어요.
    <div className="sticky top-2 z-40 h-0">
      <button
        type="button"
        role="status"
        onClick={() => setPhase('gone')}
        className="press absolute inset-x-2 bg-white/95 backdrop-blur-xl top-0 flex animate-banner-in items-start gap-3 rounded-[22px] p-3 text-left shadow-lift ring-1 ring-black/5"
      >
        <AppIcon size={38} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold text-ink">{title}</span>
            <span className="shrink-0 text-[12px] text-sub">지금</span>
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-ink/80">{body}</span>
        </span>
      </button>
    </div>
  );
}
