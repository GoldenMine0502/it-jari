// 버튼: primary(주황, 누를 것) / outline(테두리만) / dark(짙은 초록) / ghost(글자만)
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'outline' | 'dark' | 'ghost' | 'danger';

const styles: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:brightness-95 active:brightness-90',
  outline: 'border-2 border-brand bg-white text-brand hover:bg-mist',
  dark: 'bg-brand text-white hover:brightness-110',
  ghost: 'text-brand hover:bg-mist',
  danger: 'border-2 border-[#d92d20] bg-white text-[#d92d20] hover:bg-[#fdecec]',
};

const sizes = { lg: 'h-14 text-[17px] rounded-2xl', md: 'h-11 text-[15px] rounded-xl', sm: 'h-9 px-3 text-[13px] rounded-lg' };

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
      className={`flex w-full items-center justify-center gap-2 px-4 font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading ? <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : children}
    </button>
  );
}
