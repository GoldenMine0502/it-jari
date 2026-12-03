// 모든 화면의 공통 뼈대: 위쪽 막대 + 본문 + (아래 버튼 영역 | 탭 막대)
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BackIcon } from './icons';
import TabBar from './TabBar';

interface Props {
  title?: string;
  back?: boolean | string; // true: 뒤로 가기, 문자열: 그 주소로
  right?: ReactNode; // 위쪽 막대 오른쪽
  children: ReactNode;
  bottom?: ReactNode; // 아래에 붙는 버튼 영역
  tabs?: boolean; // 아래 탭 막대
  tone?: 'white' | 'mist';
  footer?: boolean;
}

export default function Screen({ title, back, right, children, bottom, tabs, tone = 'white', footer = true }: Props) {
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
          <h1 className={`flex-1 truncate text-[17px] font-bold text-brand ${back ? '' : 'pl-3'}`}>{title}</h1>
          {right && <div className="pr-2">{right}</div>}
        </header>
      )}

      <main className="flex-1 px-5 pb-6 pt-5">{children}</main>

      {footer && <Footer />}

      {bottom && (
        <div className="sticky bottom-0 z-20 border-t border-line/70 bg-white/95 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          {bottom}
        </div>
      )}
      {tabs && !bottom && <TabBar />}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="px-5 pb-4 pt-2 text-center text-[11px] leading-relaxed text-sub/80">
      <Link to="/terms" className="underline-offset-2 hover:underline">
        이용약관
      </Link>
      <span className="mx-1.5">·</span>
      <Link to="/privacy" className="font-semibold underline-offset-2 hover:underline">
        개인정보처리방침
      </Link>
      <span className="mx-1.5">·</span>
      팀 인잇
    </footer>
  );
}
