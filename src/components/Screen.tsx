// 모든 화면의 공통 뼈대: 위쪽 막대(유리) + 본문 + 아래 버튼 막대(유리) + 맨 아래 "시연용" 문구
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackIcon } from './icons';

interface Props {
  title?: string;
  back?: boolean | string; // true: 뒤로 가기, 문자열: 그 주소로
  children: ReactNode;
  bottom?: ReactNode; // 아래에 붙는 버튼 영역
  tone?: 'white' | 'mist';
}

export default function Screen({ title, back, children, bottom, tone = 'mist' }: Props) {
  const navigate = useNavigate();

  return (
    <div className={`flex flex-1 flex-col ${tone === 'mist' ? 'bg-mist' : 'bg-white'}`}>
      {(title || back) && (
        <header className="glass sticky top-0 z-20 border-b border-black/5 pt-[env(safe-area-inset-top)]">
          <div className="relative flex h-12 items-center justify-center px-12">
            {back && (
              <button
                type="button"
                aria-label="뒤로"
                onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
                className="press absolute left-1.5 flex size-10 items-center justify-center rounded-full text-brand-light hover:bg-brand/6"
              >
                <BackIcon />
              </button>
            )}
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-brand">{title}</h1>
          </div>
        </header>
      )}

      <main className="flex-1 px-4 pb-6 pt-5">{children}</main>

      {bottom && (
        <div className="glass sticky bottom-0 z-20 border-t border-black/5 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          {bottom}
        </div>
      )}

      <DemoNotice />
    </div>
  );
}

export function DemoNotice() {
  return (
    <p className="bg-mist px-5 py-3 text-center text-[11px] text-sub/80">
      시연용 화면입니다. 가게 정보는 모두 가상입니다.
    </p>
  );
}
