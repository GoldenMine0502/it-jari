// 버튼: primary(골드, 누를 것) / outline(옅은 초록 바탕) / dark(딥그린) / glass(히어로 위 반투명) / ghost(글자만) / danger(지우기·탈퇴)
// 평평한 단색 버튼 — 그라데이션·그림자 없이 색과 크기로만 눈에 띄게. 누르면 살짝 작아졌다 튕겨요.
// 골드 위 글자는 흰색이 아니라 가장 짙은 초록(brand-deep) — 흰 글자는 대비가 2.1:1 밖에 안 나와요.
// 누르면 살짝 눌렸다가 튕기듯 돌아와요(press).
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'outline' | 'dark' | 'glass' | 'ghost' | 'danger';

const styles: Record<Variant, string> = {
  primary: 'bg-accent text-brand-deep hover:brightness-105 active:brightness-95',
  outline: 'bg-brand/10 text-brand-dark hover:bg-brand/15',
  dark: 'bg-brand-dark text-white hover:brightness-110',
  glass: 'glass-chip text-white hover:brightness-110',
  ghost: 'text-brand-dark hover:bg-brand/6',
  danger: 'bg-danger-soft text-danger-strong hover:brightness-95',
};

const sizes = {
  lg: 'h-14 text-[17px] rounded-[16px]',
  md: 'h-11 text-[15px] rounded-[14px]',
  sm: 'h-9 px-3 text-[13px] rounded-[12px]',
};

export default function Button({
  variant = 'primary',
  size = 'lg',
  loading = false,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes; loading?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`press flex w-full items-center justify-center gap-2 px-4 font-semibold tracking-tight disabled:cursor-not-allowed disabled:bg-none disabled:bg-line disabled:text-sub disabled:shadow-none ${sizes[size]} ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading ? <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : children}
    </button>
  );
}
