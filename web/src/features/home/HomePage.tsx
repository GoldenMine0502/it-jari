// 시작 화면 — 로그인 전에는 두 갈래(이어받기 / 넘기기), 로그인 뒤에는 역할에 맞는 바로가기
// 브랜드 시안: 위 머리글(로고+이름) → 그라데이션 유리 히어로 카드 → '세 가지 약속' 가로 카드 3개
import type { ComponentType } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon, BrandName } from '../../components/Brand';
import Button from '../../components/Button';
import { ArrowRightIcon, CalendarIcon, LeafIcon, StoreIcon } from '../../components/icons';
import { Footer } from '../../components/Screen';
import TabBar from '../../components/TabBar';
import { roleLabel } from '../../data/labels';
import { useAuth } from '../../lib/auth';
import { nth } from '../../lib/stagger';

const promises: { Icon: ComponentType; text: string; sub: string; accent?: boolean }[] = [
  { Icon: StoreIcon, text: '확인된 가게만 올라와요', sub: '코디네이터가 직접 찾아가 확인해요' },
  { Icon: CalendarIcon, text: '2주 동안 같이 일해 보고 정해요', sub: '사장님 옆에서 먼저 배워 봐요', accent: true },
  { Icon: LeafIcon, text: '계약 뒤 6개월까지 도와드려요', sub: '장부·홍보·새 단장까지', accent: true },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-mist">
      {/* 민트 배경 위로 초록·골드 빛이 천천히 떠다녀요 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 top-40 size-72 animate-float rounded-full bg-brand-light/25 blur-3xl" />
        <div className="absolute -left-24 top-[420px] size-72 animate-float-slow rounded-full bg-accent-light/30 blur-3xl" />
      </div>

      {/* 머리글 — 로고 + 이름 */}
      <header className="glass sticky top-0 z-20 border-b border-line/70 pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center gap-2 px-5">
          <AppIcon variant="mark" size={30} />
          <p className="text-[21px] text-ink">
            <BrandName />
          </p>
          {user && (
            <span className="ml-auto truncate rounded-full bg-brand/8 px-3 py-1 text-[12px] font-semibold text-brand-dark">
              {user.name} 님 · {roleLabel[user.role]}
            </span>
          )}
        </div>
      </header>

      <main className="stagger relative flex-1 px-4 pt-5">
        {/* 히어로 — 에메랄드 → 딥그린 → 골드 그라데이션 유리 카드 */}
        <section
          style={nth(0)}
          className="glass-hero relative overflow-hidden rounded-[30px] bg-hero px-5 pb-6 pt-7 text-center text-white"
        >
          <div aria-hidden className="absolute -left-10 -top-16 size-48 animate-float rounded-full bg-white/12 blur-2xl" />
          <div aria-hidden className="absolute -bottom-20 -right-10 size-56 animate-float-slow rounded-full bg-brand-light/25 blur-3xl" />

          <div className="relative">
            <span className="inline-flex rounded-full glass-chip px-3.5 py-1 text-[13px] font-semibold">
              강화 가게 잇기
            </span>
            <h1 className="mt-4 flex items-center justify-center gap-2.5 text-[44px] leading-none">
              <AppIcon variant="mark" tone="light" size={46} />
              <BrandName />
            </h1>
            <p className="mt-4 text-[17px] font-semibold leading-relaxed">
              은퇴하는 가게의 자리와 단골을
              <br />
              이어받아 시작하세요.
            </p>

            <div className="mt-6 space-y-2.5">
              {!user && (
                <>
                  {/* 조건 고르기부터 — 전에 고른 값이 남아 있어도 빈 상태로 시작해요 */}
                  <Button onClick={() => navigate('/match', { state: { fresh: true } })}>
                    가게를 이어받고 싶어요
                    <ArrowRightIcon />
                  </Button>
                  <Button variant="glass" onClick={() => navigate('/signup?role=owner')}>
                    가게를 넘기고 싶어요
                  </Button>
                  <p className="pt-1.5 text-[14px] text-white">
                    이미 회원이에요?{' '}
                    <button type="button" onClick={() => navigate('/login')} className="font-bold text-white underline underline-offset-2">
                      로그인
                    </button>
                  </p>
                </>
              )}
              {user?.role === 'seeker' && (
                <>
                  <Button onClick={() => navigate('/shops')}>
                    맞는 가게 보기
                    <ArrowRightIcon />
                  </Button>
                  <Button variant="glass" onClick={() => navigate('/match')}>
                    내 조건 바꾸기
                  </Button>
                </>
              )}
              {user?.role === 'owner' && (
                <>
                  <Button onClick={() => navigate('/owner/listings/new')}>
                    가게 올리기
                    <ArrowRightIcon />
                  </Button>
                  <Button variant="glass" onClick={() => navigate('/owner/listings')}>
                    내 가게 관리
                  </Button>
                </>
              )}
              {user?.role === 'admin' && (
                <>
                  <Button onClick={() => navigate('/admin')}>
                    관리자 화면
                    <ArrowRightIcon />
                  </Button>
                  <Button variant="glass" onClick={() => navigate('/shops')}>
                    올라간 가게 보기
                  </Button>
                </>
              )}
            </div>
          </div>
        </section>

        <h2 style={nth(1)} className="mt-8 px-1 text-[15px] font-bold text-ink">
          세 가지 약속
        </h2>
        <ol style={nth(2)} className="mt-3 grid grid-cols-3 gap-2.5">
          {promises.map((p, i) => (
            <li key={p.text} className="rounded-[20px] bg-white p-3 pb-3.5 shadow-card ring-1 ring-line/60">
              <span
                aria-hidden
                className={`flex size-9 items-center justify-center rounded-[11px] ${
                  p.accent
                    ? 'bg-gradient-to-br from-accent-light to-accent text-brand-deep'
                    : 'bg-gradient-to-br from-brand-light to-brand text-white'
                }`}
              >
                <p.Icon />
              </span>
              <p className="mt-3 text-[14px] font-bold leading-snug text-ink">
                <span className="sr-only">{i + 1}. </span>
                {p.text}
              </p>
              <p className="mt-1 text-[12px] leading-snug text-sub">{p.sub}</p>
            </li>
          ))}
        </ol>

        <p style={nth(3)} className="mt-8 border-t border-line pt-4 text-center text-[12px] text-sub">
          시연용 화면입니다. 가게 정보는 모두 가상입니다.
        </p>
      </main>

      <div className="relative mt-2">
        <Footer />
      </div>
      <TabBar />
    </div>
  );
}
