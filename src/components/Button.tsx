// 버튼 세 가지: primary(주황, 누를 것) / outline(옅은 초록 바탕) / dark(짙은 초록)
// 누르면 살짝 눌렸다가 튕기듯 돌아와요(press).
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'outline' | 'dark';

const styles: Record<Variant, string> = {
  primary: 'bg-gradient-to-b from-accent-light to-accent text-white shadow-glow hover:brightness-105',
  outline: 'bg-brand/8 text-brand hover:bg-brand/12',
  dark: 'bg-gradient-to-b from-brand-light to-brand text-white shadow-lift hover:brightness-110',
};

export default function Button({
  variant = 'primary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`press flex h-14 w-full items-center justify-center gap-2 rounded-[18px] px-4 text-[17px] font-bold tracking-tight disabled:cursor-not-allowed disabled:bg-none disabled:bg-sub/25 disabled:text-white disabled:shadow-none ${styles[variant]} ${className}`}
      {...rest}
    />
  );
}
