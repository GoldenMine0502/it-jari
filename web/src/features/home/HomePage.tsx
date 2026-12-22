// 시작 화면 — "끝과 시작을 함께"
// 평평한 면과 큰 글자로: 머리글 → 모토(무한대 로고가 그려지고 빛이 흘러요) → 가장 누를 것(진한 초록 카드)
// → 다른 갈래(흰 줄 카드) → 지금 올라온 가게(가로로 넘겨요) → 끝에서 시작까지 네 걸음 → 세 가지 약속
import type { ComponentType, ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatManwon, type ListingPublic } from '@shared/domain';
import { AppIcon, BrandName, LogoMark } from '../../components/Brand';
import { ArrowRightIcon, CalendarIcon, ChevronIcon, LeafIcon, PinIcon, SearchIcon, ShieldIcon, StoreIcon } from '../../components/icons';
import { Footer } from '../../components/Screen';
import TabBar from '../../components/TabBar';
import { categoryLabel, roleLabel } from '../../data/labels';
import { useAuth } from '../../lib/auth';
import { shopsEntry } from '../../lib/preferences';
import { nth } from '../../lib/stagger';
import { useApi } from '../../lib/useApi';

const promises: { Icon: ComponentType; text: string; sub: string; gold?: boolean }[] = [
  { Icon: () => <ShieldIcon size={22} />, text: '확인된 가게만 올라와요', sub: '코디네이터가 직접 찾아가 확인해요' },
  { Icon: CalendarIcon, text: '2주 동안 같이 일해 보고 정해요', sub: '사장님 옆에서 먼저 배워 봐요', gold: true },
  { Icon: LeafIcon, text: '계약 뒤 6개월까지 도와드려요', sub: '장부·홍보·새 단장까지' },
];

// 끝(사장님의 마무리)에서 시작(청년의 첫날)까지
const steps = ['문의', '정보 공개', '2주 체험', '계약'];

interface Entry {
  label: string;
  title: string;
  sub: string;
  to: () => void;
}

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading } = useApi<{ listings: ListingPublic[] }>('/listings');
  const shops = data?.listings.slice(0, 6) ?? [];

  // 역할마다 가장 누를 것 하나(main) + 다른 갈래 하나(side)
  const entries: { main: Entry & { cta: string }; side: Entry & { Icon: ComponentType } } = !user
    ? {
        main: {
          label: '시작하는 분',
          title: '가게를 이어받고 싶어요',
          sub: '조건 4가지만 고르면 맞는 가게를 보여 드려요',
          cta: '조건 고르기',
          to: () => navigate('/match', { state: { fresh: true } }),
        },
        side: {
          label: '마무리하는 사장님',
          title: '가게를 넘기고 싶어요',
          sub: '가입 없이 먼저 적어 볼 수 있어요',
          Icon: StoreIcon,
          to: () => navigate('/owner/listings/new'),
        },
      }
    : user.role === 'seeker'
      ? {
          main: { label: '시작하는 분', title: '맞는 가게 보기', sub: '내 조건에 잘 맞는 순서로 보여 드려요', cta: '가게 보러 가기', to: () => navigate(shopsEntry()) },
          side: { label: '내 조건', title: '내 조건 바꾸기', sub: '업종·방식·예산을 다시 골라요', Icon: SearchIcon, to: () => navigate('/match') },
        }
      : user.role === 'owner'
        ? {
            main: { label: '마무리하는 사장님', title: '가게 올리기', sub: '못 넘기면 비용은 0원이에요', cta: '가게 올리러 가기', to: () => navigate('/owner/listings/new') },
            side: { label: '내 가게', title: '내 가게 관리', sub: '올린 가게와 문의를 확인해요', Icon: StoreIcon, to: () => navigate('/owner/listings') },
          }
        : {
            main: { label: '관리자', title: '관리자 화면', sub: '심사·광고·중개료를 확인해요', cta: '관리하러 가기', to: () => navigate('/admin') },
            side: { label: '둘러보기', title: '올라간 가게 보기', sub: '지금 목록에 보이는 가게', Icon: SearchIcon, to: () => navigate('/shops') },
          };

  return (
    <div className="relative flex flex-1 flex-col bg-mist">
      {/* 머리글 — 로고 + 이름 */}
      <header className="glass sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center gap-2 px-5">
          <AppIcon variant="mark" size={20} />
          <h1 className="text-[20px] text-ink">
            <BrandName />
          </h1>
          {user ? (
            <Link to="/my" className="press ml-auto flex max-w-[55%] items-center gap-2 text-[13px] font-semibold text-ink">
              <span className="truncate">
                {user.name} 님 · {roleLabel[user.role]}
              </span>
              <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-dark text-[13px] font-bold text-white">
                {user.name.slice(0, 1)}
              </span>
            </Link>
          ) : (
            <button type="button" onClick={() => navigate('/login')} className="press ml-auto rounded-full bg-brand/10 px-3.5 py-1.5 text-[13px] font-semibold text-brand-dark">
              로그인
            </button>
          )}
        </div>
      </header>

      <main className="stagger flex-1 px-5 pt-3">
        {/* 모토 — 배경 위에 큰 글자로. 오른쪽에서 무한대가 그려지고 둥실 떠 있어요 */}
        <section style={nth(0)} className="flex items-start justify-between gap-3 px-1">
          <div>
            <p className="text-[15px] font-semibold text-brand-dark">인천 가게 잇기</p>
            <p className="t-display mt-2 text-ink">
              끝과 시작을
              <br />
              함께해요
            </p>
            <p className="t-body mt-3 text-body">
              은퇴하는 가게의 자리와 단골을
              <br />
              이어받아 시작하세요.
            </p>
          </div>
          <span aria-hidden className="mt-7 flex size-[92px] shrink-0 animate-bob items-center justify-center rounded-[30px] bg-white shadow-lift">
            <LogoMark size={38} animated />
          </span>
        </section>

        {/* 가장 누를 것 — 진한 초록 카드 */}
        <button
          type="button"
          style={nth(1)}
          onClick={entries.main.to}
          className="press glass-hero relative mt-6 block w-full overflow-hidden rounded-[28px] bg-hero p-6 text-left text-white"
        >
          {/* 뒤에 크게 깔린 무한대 */}
          <span aria-hidden className="pointer-events-none absolute -bottom-7 -right-8 opacity-[0.14]">
            <LogoMark size={118} tone="light" />
          </span>
          <span className="glass-chip relative inline-flex rounded-full px-3 py-1 text-[12px] font-semibold">{entries.main.label}</span>
          <span className="t-title relative mt-3 block text-[24px]">{entries.main.title}</span>
          <span className="relative mt-1.5 block text-[15px] leading-[1.6] text-white/90">{entries.main.sub}</span>
          <span className="relative mt-5 inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-[16px] font-semibold text-brand-deep">
            {entries.main.cta}
            <span aria-hidden className="animate-nudge">
              <ArrowRightIcon size={16} />
            </span>
          </span>
        </button>

        {/* 다른 갈래 — 흰 줄 카드 */}
        <button
          type="button"
          style={nth(2)}
          onClick={entries.side.to}
          className="press mt-3 flex w-full items-center gap-4 rounded-[24px] bg-white p-5 text-left shadow-card"
        >
          <IconChip gold>
            <entries.side.Icon />
          </IconChip>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-accent-deep">{entries.side.label}</span>
            <span className="t-heading mt-0.5 block text-ink">{entries.side.title}</span>
            <span className="t-caption mt-0.5 block text-sub">{entries.side.sub}</span>
          </span>
          <span aria-hidden className="text-sub">
            <ChevronIcon />
          </span>
        </button>

        {/* 지금 올라온 가게 — 가로로 넘겨요 */}
        {(loading || shops.length > 0) && (
          <section style={nth(3)} className="mt-10">
            <SectionTitle
              right={
                <Link to="/shops" className="press flex items-center text-[15px] font-medium text-sub">
                  전체 보기
                  <ChevronIcon />
                </Link>
              }
            >
              지금 이어받을 수 있는 가게
            </SectionTitle>
            <ul className="no-scrollbar -mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1">
              {shops.length === 0
                ? [0, 1, 2].map((i) => (
                    <li key={i} aria-hidden className="relative h-[164px] w-[232px] shrink-0 overflow-hidden rounded-[24px] bg-white">
                      <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-mist to-transparent" />
                    </li>
                  ))
                : shops.map((l) => (
                    <li key={l.id} className="w-[244px] shrink-0 snap-start">
                      <ShopChip listing={l} />
                    </li>
                  ))}
            </ul>
          </section>
        )}

        {/* 끝에서 시작까지 */}
        <section style={nth(4)} className="mt-10">
          <SectionTitle>끝에서 시작까지, 네 걸음</SectionTitle>
          <div className="mt-4 rounded-[24px] bg-white px-4 py-6 shadow-card">
            <ol className="relative grid grid-cols-4">
              {/* 골드(끝) → 에메랄드(시작)로 이어지는 선 */}
              <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[17px] h-[2px] rounded-full bg-line" />
              <span
                aria-hidden
                className="absolute left-[12.5%] right-[12.5%] top-[17px] h-[2px] origin-left animate-line-grow rounded-full bg-gradient-to-r from-accent to-brand"
              />
              {steps.map((s, i) => (
                <li key={s} className="relative flex flex-col items-center gap-2.5 text-center">
                  <span
                    style={{ animationDelay: `${400 + i * 220}ms` }}
                    className={`flex size-9 animate-pop items-center justify-center rounded-full text-[14px] font-bold ring-4 ring-white ${
                      i === steps.length - 1 ? 'bg-brand text-white' : i === 0 ? 'bg-accent text-brand-deep' : 'bg-mist text-brand-dark'
                    }`}
                  >
                    {i === steps.length - 1 ? <LeafIcon size={17} /> : i + 1}
                  </span>
                  <span className="text-[14px] font-semibold text-ink">{s}</span>
                </li>
              ))}
            </ol>
            <p className="t-caption mt-5 text-center text-sub">사장님의 마무리와 청년의 첫날을 같이 걸어요.</p>
          </div>
        </section>

        {/* 세 가지 약속 — 한 카드 안에 줄로 */}
        <section style={nth(5)} className="mt-10">
          <SectionTitle>세 가지 약속</SectionTitle>
          <ol className="mt-4 space-y-5 rounded-[24px] bg-white p-5 shadow-card">
            {promises.map((p, i) => (
              <li key={p.text} className="flex items-center gap-4">
                <IconChip gold={p.gold}>
                  <p.Icon />
                </IconChip>
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold leading-[1.45] tracking-[-0.02em] text-ink">
                    <span className="sr-only">{i + 1}. </span>
                    {p.text}
                  </span>
                  <span className="t-caption mt-0.5 block text-sub">{p.sub}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <div className="mt-8">
        <Footer />
      </div>
      <TabBar />
    </div>
  );
}

function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between px-1">
      <h2 className="t-title text-ink">{children}</h2>
      {right}
    </div>
  );
}

/** 옅은 색 바탕의 둥근 아이콘 칸 */
function IconChip({ gold = false, children }: { gold?: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className={`flex size-12 shrink-0 items-center justify-center rounded-[16px] ${gold ? 'bg-accent-soft text-accent-deep' : 'bg-brand/10 text-brand-dark'}`}
    >
      {children}
    </span>
  );
}

/** 가로 목록의 가게 카드 — 목록 화면과 같은 요약만 (이름 없는 별칭) */
function ShopChip({ listing: l }: { listing: ListingPublic }) {
  return (
    <Link to={`/shops/${l.id}`} className="press block h-full rounded-[24px] bg-white p-5 shadow-card">
      <span className="flex items-center gap-1.5">
        <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[12px] font-semibold text-brand-dark">{categoryLabel[l.category]}</span>
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[12px] font-semibold text-accent-deep">{l.years}년</span>
        {l.featured && <span className="ml-auto rounded-full border border-accent px-1.5 py-px text-[10px] font-bold text-accent-deep">광고</span>}
      </span>
      <span className="t-heading mt-3 block truncate text-ink">{l.alias}</span>
      <span className="mt-1 flex items-center gap-1 text-[14px] text-sub">
        <PinIcon />
        <span className="truncate">
          {l.area} {l.areaDetail}
        </span>
      </span>
      <span className="mt-4 block text-[13px] text-sub">예상 양도대금</span>
      <span className="block text-[16px] font-bold tracking-[-0.02em] text-brand-dark">
        {formatManwon(l.transferMin)}~{formatManwon(l.transferMax)}
      </span>
    </Link>
  );
}
