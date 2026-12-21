// 서비스 이름 "잇-자리"와 로고. 가운데 줄표(이어 주는 선)만 골드로 칠해요.
// 로고: 에메랄드에서 골드로 이어지는 둥근 고리(끝) 안에 초록 새싹(시작)이 걸쳐 ∞/S 모양을 이뤄요.
//       "끝과 시작을 잇는다". 24px 에서도 뭉개지지 않게 선 두 개 + 잎 하나로만 그려요.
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

// 로고 색 — CSS 변수(index.css @theme)를 그대로 써서 토큰과 어긋나지 않게
const tones: Record<Tone, { ring: [string, string]; leaf: [string, string]; vein: string; stem: [string, string] }> = {
  color: {
    ring: ['var(--color-brand)', 'var(--color-accent)'],
    leaf: ['var(--color-brand-light)', 'var(--color-brand-dark)'],
    vein: 'rgb(255 255 255 / 0.85)',
    stem: ['var(--color-accent)', 'var(--color-brand)'],
  },
  // 짙은 초록·그라데이션 위에 올릴 때
  light: {
    ring: ['#ffffff', 'var(--color-accent-light)'],
    leaf: ['var(--color-mist)', 'var(--color-brand-light)'],
    vein: 'rgb(15 110 85 / 0.55)',
    stem: ['var(--color-accent-light)', '#ffffff'],
  },
};

/** 로고 마크만 (배경 없음) */
export function LogoMark({ size = 32, tone = 'color', animated = false }: { size?: number; tone?: Tone; animated?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const t = tones[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden focusable="false" className="shrink-0">
      <defs>
        <linearGradient id={`${id}r`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0.3" stopColor={t.ring[0]} />
          <stop offset="0.8" stopColor={t.ring[1]} />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={t.leaf[0]} />
          <stop offset="1" stopColor={t.leaf[1]} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={t.stem[0]} />
          <stop offset="1" stopColor={t.stem[1]} />
        </linearGradient>
      </defs>
      {/* 고리 — 오른쪽 위가 열려 있고, 그 틈으로 새싹이 자라 나와요 */}
      <path
        d="M38.4 18.6A17.5 17.5 0 1 1 19.5 8.8"
        fill="none"
        stroke={`url(#${id}r)`}
        strokeWidth="4.6"
        strokeLinecap="round"
        {...(animated && { pathLength: 1, strokeDasharray: 1, className: 'animate-logo-ring' })}
      />
      {/* 새싹 줄기 — 고리 안쪽에서 S 로 휘어 올라 잎으로 이어져요 */}
      <path
        d="M10.5 35C14 27.5 21.5 33.5 23.5 27"
        fill="none"
        stroke={`url(#${id}s)`}
        strokeWidth="4"
        strokeLinecap="round"
        {...(animated && { pathLength: 1, strokeDasharray: 1, className: 'animate-logo-stem' })}
      />
      {/* 잎 — animated 면 줄기 끝(왼쪽 아래)에서 돋아나요 */}
      <g className={animated ? 'animate-logo-leaf [transform-box:fill-box] [transform-origin:0%_100%]' : undefined}>
        <path d="M22.5 28C21.5 18 29 10.5 42 8C42.5 20 35.5 27.5 22.5 28Z" fill={`url(#${id}l)`} />
        <path d="M25 25.5C29 20.5 33.5 15.5 39 11" fill="none" stroke={t.vein} strokeWidth="1.5" strokeLinecap="round" />
      </g>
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
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-white to-mist shadow-lift ring-1 ring-line/60"
    >
      <LogoMark size={size * 0.78} animated={animated} />
    </span>
  );
}
