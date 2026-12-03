// 모든 화면의 공통 뼈대: 위쪽 막대 + 본문 + 맨 아래 "시연용" 문구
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

export default function Screen({ title, back, children, bottom, tone = 'white' }: Props) {
  const navigate = useNavigate();

  return (
    <div className={`flex flex-1 flex-col ${tone === 'mist' ? 'bg-mist' : 'bg-white'}`}>
      {(title || back) && (
        <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line/70 bg-white/95 px-2 backdrop-blur">
          {back && (
            <button
              type="button"
              aria-label="뒤로"
              onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
              className="flex size-10 items-center justify-center rounded-full text-brand hover:bg-mist"
            >
              <BackIcon />
            </button>
          )}
          <h1 className={`truncate text-[17px] font-bold text-brand ${back ? '' : 'pl-3'}`}>{title}</h1>
        </header>
      )}

      <main className="flex-1 px-5 pb-6 pt-5">{children}</main>

      {bottom && (
        <div className="sticky bottom-0 z-20 border-t border-line/70 bg-white/95 px-5 pb-5 pt-3 backdrop-blur">
          {bottom}
        </div>
      )}

      <DemoNotice />
    </div>
  );
}

export function DemoNotice() {
  return (
    <p className="bg-mist px-5 py-3 text-center text-[11px] text-sub">
      시연용 화면입니다. 가게 정보는 모두 가상입니다.
    </p>
  );
}
