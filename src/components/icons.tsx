// 작은 아이콘 모음 (외부 아이콘 라이브러리 없이 오프라인에서도 보이게)
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" {...base} aria-hidden>
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export const ChevronIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" {...base} aria-hidden>
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export const LockIcon = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </svg>
);

export const CheckIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} strokeWidth={3} aria-hidden>
    <path d="M5 12l5 5L20 7" />
  </svg>
);

export const SparkIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
  </svg>
);

export const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" {...base} aria-hidden>
    <path d="M12 21s-7-6.1-7-11a7 7 0 0114 0c0 4.9-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

/** 확인 표시용 아이콘 — 이모지는 기기마다 글꼴이 달라 깨질 수 있어서 SVG로 그려요 */
export const VerifiedIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="11" fill="currentColor" />
    <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const StatedIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
    <path d="M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2h-9l-5 4v-4H4a2 2 0 01-2-2V6a2 2 0 012-2z" fill="currentColor" />
    <circle cx="8" cy="11" r="1.4" fill="#fff" />
    <circle cx="12" cy="11" r="1.4" fill="#fff" />
    <circle cx="16" cy="11" r="1.4" fill="#fff" />
  </svg>
);

export const UnknownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="11" fill="currentColor" />
    <path d="M9.2 9.3a2.9 2.9 0 015.6 1c0 1.9-2.8 2.4-2.8 4.2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="12" cy="18" r="1.4" fill="#fff" />
  </svg>
);

export const SproutIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 21v-9" />
    <path d="M12 12C12 7 8 5 4 5c0 4 3 7 8 7z" fill="currentColor" fillOpacity=".2" />
    <path d="M12 14c0-4 3-6 7-6 0 4-3 6-7 6z" fill="currentColor" fillOpacity=".2" />
  </svg>
);

export const ShieldIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden>
    <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const PeopleIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    <circle cx="17" cy="9" r="2.6" />
    <path d="M16.5 14.2c2.6.3 4.5 2.6 4.5 5.8" />
  </svg>
);

export const LeafIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden>
    <path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" />
    <path d="M5 19l7-7" />
  </svg>
);
