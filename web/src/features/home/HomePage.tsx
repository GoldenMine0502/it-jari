// 시작 화면 — "끝과 시작을 함께"
// 머리글 → 모토 히어로(로고가 그려져요) → 두 갈래 타일(시작하는 분 / 마무리하는 분)
// → 지금 올라온 가게(가로로 넘겨요) → 끝에서 시작까지 네 걸음 → 세 가지 약속
import type { ComponentType, ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatManwon, type ListingPublic } from '@shared/domain';
import { AppIcon, BrandName } from '../../components/Brand';
import { ArrowRightIcon, CalendarIcon, ChevronIcon, LeafIcon, PinIcon, SearchIcon, StoreIcon } from '../../components/icons';
import { Footer } from '../../components/Screen';
import TabBar from '../../components/TabBar';
import { categoryLabel, roleLabel } from '../../data/labels';
import { useAuth } from '../../lib/auth';
import { shopsEntry } from '../../lib/preferences';
import { nth } from '../../lib/stagger';
import { useApi } from '../../lib/useApi';

const promises: { Icon: ComponentType; text: string; sub: string; accent?: boolean }[] = [
  { Icon: StoreIcon, text: '확인된 가게만 올라와요', sub: '코디네이터가 직접 찾아가 확인해요' },
  { Icon: CalendarIcon, text: '2주 동안 같이 일해 보고 정해요', sub: '사장님 옆에서 먼저 배워 봐요', accent: true },
  { Icon: LeafIcon, text: '계약 뒤 6개월까지 도와드려요', sub: '장부·홍보·새 단장까지', accent: true },
];

// 끝(사장님의 마무리)에서 시작(청년의 첫날)까지
const steps = ['문의', '정보 공개', '2주 체험', '계약'];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading } = useApi<{ listings: ListingPublic[] }>('/listings');
  const shops = data?.listings.slice(0, 6) ?? [];

  return (
    <div className="relative flex flex-1 flex-col overflow-clip bg-mist">
      {/* 민트 배경 위로 초록·골드 빛이 천천히 떠다녀요 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 top-40 size-72 animate-float rounded-full bg-brand-light/25 blur-3xl" />
        <div className="absolute -left-24 top-[460px] size-72 animate-float-slow rounded-full bg-accent-light/30 blur-3xl" />
      </div>

      {/* 머리글 — 로고 + 이름 */}
      <header className="glass sticky top-0 z-20 border-b border-line/70 pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center gap-2 px-5">
          <AppIcon variant="mark" size={30} />
          <h1 className="text-[21px] text-ink">
            <BrandName />
          </h1>
          {user ? (
            <Link
              to="/my"
              className="press ml-auto flex max-w-[55%] items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-[12px] font-semibold text-brand-dark shadow-card"
            >
              <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-dark to-brand-deep text-[12px] font-bold text-white">
                {user.name.slice(0, 1)}
              </span>
              <span className="truncate">
                {user.name} 님 · {roleLabel[user.role]}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="press ml-auto rounded-full bg-white px-3.5 py-1.5 text-[13px] font-bold text-brand-dark shadow-card"
            >
              로그인
            </button>
          )}
        </div>
      </header>

      <main className="stagger relative flex-1 px-4 pt-4">
        {/* 히어로 — 모토. 오른쪽에서 로고가 그려져요: 고리(끝) → 줄기 → 잎(시작) */}
        <section style={nth(0)} className="glass-hero relative overflow-hidden rounded-[30px] bg-hero px-6 pb-16 pt-6 text-white">
          <div aria-hidden className="absolute -left-10 -top-16 size-48 animate-float rounded-full bg-white/12 blur-2xl" />
          <div aria-hidden className="absolute -bottom-20 -right-10 size-56 animate-float-slow rounded-full bg-brand-light/25 blur-3xl" />
          {/* 글자 뒤 그늘 — 왼쪽 아래 골드 빛 위에서도 흰 글자가 또렷하게 */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-brand-deep/55 via-brand-deep/15 to-transparent" />
          <div aria-hidden className="sheen" />

          {/* 로고 엠블럼 */}
          <div aria-hidden className="absolute -right-5 top-5 flex size-[136px] items-center justify-center">
            <span className="absolute inset-0 animate-breathe rounded-full bg-white/10 blur-xl" />
            <span className="glass-chip absolute inset-2 rounded-full" />
            <span className="relative animate-float-slow">
              <AppIcon variant="mark" tone="light" size={84} animated />
            </span>
          </div>

          <div className="relative pr-[104px]">
            <span className="glass-chip inline-flex rounded-full px-3 py-1 text-[12px] font-semibold">인천 가게 잇기</span>
            <p className="mt-4 text-[32px] font-extrabold leading-[1.18] tracking-tight">
              끝과 시작을
              <br />
              함께.
            </p>
          </div>
          <p className="relative mt-3 text-[15px] font-medium leading-relaxed text-white">
            은퇴하는 가게의 자리와 단골을
            <br />
            이어받아 시작하세요.
          </p>
        </section>

        {/* 두 갈래 — 히어로에 살짝 걸쳐서 떠 있어요 */}
        <div style={nth(1)} className="relative z-10 -mt-11 grid grid-cols-2 gap-2.5 px-2">
          {!user && (
            <>
              <EntryTile
                gold
                chip="시작하는 분"
                title="가게를 이어받고 싶어요"
                sub="조건 4가지만 고르면 맞는 가게를 보여 드려요"
                Icon={SearchIcon}
                onClick={() => navigate('/match', { state: { fresh: true } })}
              />
              <EntryTile
                chip="마무리하는 사장님"
                title="가게를 넘기고 싶어요"
                sub="가입 없이 먼저 적어 볼 수 있어요"
                Icon={StoreIcon}
                onClick={() => navigate('/owner/listings/new')}
              />
            </>
          )}
          {user?.role === 'seeker' && (
            <>
              <EntryTile gold chip="시작하는 분" title="맞는 가게 보기" sub="내 조건에 잘 맞는 순서로 보여 드려요" Icon={SearchIcon} onClick={() => navigate(shopsEntry())} />
              <EntryTile chip="내 조건" title="내 조건 바꾸기" sub="업종·방식·예산을 다시 골라요" Icon={LeafIcon} onClick={() => navigate('/match')} />
            </>
          )}
          {user?.role === 'owner' && (
            <>
              <EntryTile gold chip="마무리하는 사장님" title="가게 올리기" sub="못 넘기면 비용은 0원이에요" Icon={StoreIcon} onClick={() => navigate('/owner/listings/new')} />
              <EntryTile chip="내 가게" title="내 가게 관리" sub="올린 가게와 문의를 확인해요" Icon={LeafIcon} onClick={() => navigate('/owner/listings')} />
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <EntryTile gold chip="관리자" title="관리자 화면" sub="심사·광고·중개료를 확인해요" Icon={StoreIcon} onClick={() => navigate('/admin')} />
              <EntryTile chip="둘러보기" title="올라간 가게 보기" sub="지금 목록에 보이는 가게" Icon={SearchIcon} onClick={() => navigate('/shops')} />
            </>
          )}
        </div>

        {/* 지금 올라온 가게 — 가로로 넘겨요 */}
        {(loading || shops.length > 0) && (
          <section style={nth(2)} className="mt-8">
            <SectionTitle
              right={
                <Link to="/shops" className="press flex items-center gap-0.5 text-[13px] font-semibold text-brand-dark">
                  전체 보기
                  <ChevronIcon />
                </Link>
              }
            >
              지금 이어받을 수 있는 가게
            </SectionTitle>
            <ul className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-3">
              {shops.length === 0
                ? [0, 1, 2].map((i) => (
                    <li key={i} aria-hidden className="relative h-[150px] w-[214px] shrink-0 overflow-hidden rounded-[22px] bg-white shadow-card">
                      <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-mist to-transparent" />
                    </li>
                  ))
                : shops.map((l) => (
                    <li key={l.id} className="w-[214px] shrink-0 snap-start">
                      <ShopChip listing={l} />
                    </li>
                  ))}
            </ul>
          </section>
        )}

        {/* 끝에서 시작까지 */}
        <section style={nth(3)} className="mt-6 rounded-[24px] bg-white p-5 shadow-card ring-1 ring-line/60">
          <p className="text-[15px] font-bold text-ink">끝에서 시작까지, 네 걸음</p>
          <p className="mt-0.5 text-[13px] text-sub">사장님의 마무리와 청년의 첫날을 같이 걸어요.</p>
          <ol className="relative mt-5 grid grid-cols-4">
            {/* 골드(끝) → 에메랄드(시작)로 이어지는 선 */}
            <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[15px] h-[3px] rounded-full bg-line" />
            <span
              aria-hidden
              className="absolute left-[12.5%] right-[12.5%] top-[15px] h-[3px] origin-left animate-line-grow rounded-full bg-gradient-to-r from-accent to-brand"
            />
            {steps.map((s, i) => (
              <li key={s} className="relative flex flex-col items-center gap-2 text-center">
                <span
                  style={{ animationDelay: `${400 + i * 220}ms` }}
                  className={`flex size-8 animate-pop items-center justify-center rounded-full text-[13px] font-bold shadow-card ring-4 ring-white ${
                    i === steps.length - 1
                      ? 'bg-gradient-to-br from-brand-light to-brand text-white'
                      : i === 0
                        ? 'bg-gradient-to-br from-accent-light to-accent text-brand-deep'
                        : 'bg-white text-brand-dark'
                  }`}
                >
                  {i === steps.length - 1 ? <LeafIcon size={16} /> : i + 1}
                </span>
                <span className="text-[12px] font-semibold text-ink">{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <div style={nth(4)}>
          <div className="mt-8">
            <SectionTitle>세 가지 약속</SectionTitle>
          </div>
          <ol className="mt-3 grid grid-cols-3 gap-2.5">
            {promises.map((p, i) => (
              <li key={p.text} className="rounded-[20px] bg-white p-3 pb-3.5 shadow-card ring-1 ring-line/60">
                <span
                  aria-hidden
                  className={`flex size-9 items-center justify-center rounded-[11px] shadow-card ${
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
        </div>
      </main>

      <div className="relative mt-6">
        <Footer />
      </div>
      <TabBar />
    </div>
  );
}

function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between px-1">
      <h2 className="text-[17px] font-extrabold tracking-tight text-ink">{children}</h2>
      {right}
    </div>
  );
}

/** 두 갈래 타일 — gold: 지금 가장 누를 것 */
function EntryTile({
  gold = false,
  chip,
  title,
  sub,
  Icon,
  onClick,
}: {
  gold?: boolean;
  chip: string;
  title: string;
  sub: string;
  Icon: ComponentType;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press group relative flex min-h-[158px] flex-col overflow-hidden rounded-[24px] p-4 text-left ${
        gold ? 'bg-gradient-to-br from-accent-light to-accent text-brand-deep shadow-glow' : 'bg-white text-ink shadow-lift ring-1 ring-line/70'
      }`}
    >
      {gold && <span aria-hidden className="sheen" />}
      <span className="relative flex items-center justify-between">
        <span
          aria-hidden
          className={`flex size-9 items-center justify-center rounded-[12px] ${
            gold ? 'bg-brand-deep/12 text-brand-deep' : 'bg-gradient-to-br from-brand-light to-brand text-white shadow-card'
          }`}
        >
          <Icon />
        </span>
        <span
          aria-hidden
          className={`flex size-7 items-center justify-center rounded-full ${gold ? 'bg-brand-deep text-accent-light' : 'bg-mist text-brand-dark'}`}
        >
          <span className={gold ? 'animate-nudge' : ''}>
            <ArrowRightIcon size={15} />
          </span>
        </span>
      </span>
      <span className={`relative mt-auto block pt-3 text-[11px] font-bold ${gold ? 'text-brand-deep' : 'text-brand-dark'}`}>{chip}</span>
      <span className="relative mt-0.5 block text-[16px] font-extrabold leading-snug tracking-tight">{title}</span>
      <span className={`relative mt-1 block text-[12px] leading-snug ${gold ? 'font-medium text-brand-deep' : 'text-sub'}`}>{sub}</span>
    </button>
  );
}

/** 가로 목록의 가게 카드 — 목록 화면과 같은 요약만 (이름 없는 별칭) */
function ShopChip({ listing: l }: { listing: ListingPublic }) {
  return (
    <Link to={`/shops/${l.id}`} className="press relative block h-full rounded-[22px] bg-white p-4 shadow-card ring-1 ring-line/60">
      <span className="flex items-center gap-1.5">
        <span className="rounded-full bg-brand/8 px-2 py-0.5 text-[11px] font-semibold text-brand-dark">{categoryLabel[l.category]}</span>
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-deep">{l.years}년</span>
        {l.featured && <span className="ml-auto rounded-full border border-accent px-1.5 py-px text-[10px] font-bold text-accent-deep">광고</span>}
      </span>
      <span className="mt-2.5 block truncate text-[16px] font-bold text-brand-dark">{l.alias}</span>
      <span className="mt-1 flex items-center gap-1 truncate text-[12px] text-sub">
        <PinIcon />
        <span className="truncate">
          {l.area} {l.areaDetail}
        </span>
      </span>
      <span className="mt-3 block border-t border-line/80 pt-2.5 text-[11px] text-sub">예상 양도대금</span>
      <span className="block text-[13px] font-bold text-ink">
        {formatManwon(l.transferMin)}~{formatManwon(l.transferMax)}
      </span>
    </Link>
  );
}
