// 서비스 이름 "잇-자리"와 로고. 가운데 줄표(이어 주는 선)만 골드로 칠해요.
// 로고: 한 줄로 이어진 무한대(∞). 왼쪽 고리(끝, 에메랄드)가 오른쪽 고리(시작, 골드)로 끊김 없이 이어져요.
//       "끝과 시작을 함께". 24px 에서도 뭉개지지 않게 굵은 선 하나로만 그려요.
import { useId } from 'react';

export const BRAND = '잇-자리';

export function BrandName({ className = '' }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      잇<span className="text-accent">-</span>자리
    </span>
  );
}

type Tone = 'color' | 'light';

// 로고 색 — CSS 변수(index.css @theme)를 그대로 써서 토큰과 어긋나지 않게. [왼쪽 고리, 가운데, 오른쪽 고리]
const tones: Record<Tone, [string, string, string]> = {
  color: ['var(--color-brand)', 'var(--color-brand-light)', 'var(--color-accent)'],
  // 짙은 초록·그라데이션 위에 올릴 때
  light: ['#ffffff', 'var(--color-mist)', 'var(--color-accent-light)'],
};

/** 무한대 한 줄 — 가운데에서 시작해 왼쪽 고리를 돌고, 다시 가운데를 지나 오른쪽 고리를 돌아와요 */
export const LOGO_PATH = 'M24 24C18.5 13 5.5 13.5 5.5 24C5.5 34.5 18.5 35 24 24C29.5 13 42.5 13.5 42.5 24C42.5 34.5 29.5 35 24 24Z';

/** 로고 마크만 (배경 없음). 가로로 긴 모양이라 size 는 높이 기준이고, 폭은 그 1.64배예요. animated: 선이 한 번에 이어 그려져요 */
export function LogoMark({ size = 32, tone = 'color', animated = false }: { size?: number; tone?: Tone; animated?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [from, mid, to] = tones[tone];
  return (
    <svg width={Math.round(size * 1.64)} height={size} viewBox="1 10 46 28" aria-hidden focusable="false" className="shrink-0">
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="5.5" y1="24" x2="42.5" y2="24">
          <stop offset="0.12" stopColor={from} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="0.88" stopColor={to} />
        </linearGradient>
      </defs>
      <path
        d={LOGO_PATH}
        fill="none"
        stroke={`url(#${id}g)`}
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...(animated && { pathLength: 1, strokeDasharray: 1, className: 'animate-logo-ring' })}
      />
      {/* 다 그려진 뒤에는 선을 따라 빛 한 점이 계속 흘러요 — 끝이 다시 시작으로 */}
      {animated && (
        <path
          d={LOGO_PATH}
          fill="none"
          stroke="rgb(255 255 255 / 0.7)"
          strokeWidth="2.4"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0.09 0.91"
          strokeDashoffset={1}
          className="animate-flow"
        />
      )}
    </svg>
  );
}

/**
 * 앱 아이콘처럼 생긴 로고.
 * - tile(기본): 흰 둥근 타일 위에 로고 — 알림 배너·시작 화면처럼 '앱 아이콘' 자리
 * - mark: 타일 없이 로고만 — 머리글·히어로
 */
export function AppIcon({
  size = 56,
  variant = 'tile',
  tone = 'color',
  animated = false,
}: {
  size?: number;
  variant?: 'tile' | 'mark';
  tone?: Tone;
  animated?: boolean;
}) {
  if (variant === 'mark') return <LogoMark size={size} tone={tone} animated={animated} />;
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, borderRadius: size * 0.27 }}
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-lift"
    >
      <LogoMark size={size * 0.46} animated={animated} />
    </span>
  );
}
