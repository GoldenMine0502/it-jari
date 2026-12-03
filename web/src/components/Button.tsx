// 버튼 세 가지: primary(주황, 누를 것) / outline(테두리만) / dark(짙은 초록)
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'outline' | 'dark';

const styles: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:brightness-95 active:brightness-90',
  outline: 'border-2 border-brand bg-white text-brand hover:bg-mist',
  dark: 'bg-brand text-white hover:brightness-110',
};

export default function Button({
  variant = 'primary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl px-4 text-[17px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
      {...rest}
    />
  );
}
