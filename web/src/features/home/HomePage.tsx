// 시작 화면 — 로그인 전에는 두 갈래(이어받기 / 넘기기), 로그인 뒤에는 역할에 맞는 바로가기
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { Footer } from '../../components/Screen';
import TabBar from '../../components/TabBar';
import { roleLabel } from '../../data/labels';
import { useAuth } from '../../lib/auth';

const promises = [
  { n: '1', text: '확인된 가게만 올라와요', accent: false },
  { n: '2', text: '2주 동안 같이 일해 보고 정해요', accent: true },
  { n: '3', text: '계약 뒤 6개월까지 도와드려요', accent: true },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="flex flex-1 flex-col bg-white">
      <section className="relative overflow-hidden bg-brand px-6 pb-12 pt-16 text-white">
        <div aria-hidden className="absolute -right-10 -top-10 size-48 rounded-full border-[18px] border-white/6" />
        <div aria-hidden className="absolute -right-2 top-20 size-28 rounded-full border-[14px] border-accent/40" />
        <p className="text-sm font-semibold tracking-wide text-white/60">강화 가게 잇기</p>
        <h1 className="mt-2 text-[44px] font-extrabold leading-none tracking-tight">잇자리</h1>
        <p className="mt-5 text-[19px] font-medium leading-relaxed text-white/90">
          은퇴하는 가게의 자리와 단골을
          <br />
          이어받아 시작하세요.
        </p>
        {user && (
          <p className="mt-6 inline-flex rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/90">
            {user.name} 님 · {roleLabel[user.role]}
          </p>
        )}
      </section>

      <main className="flex-1 px-5 pt-7">
        <div className="space-y-3">
          {!user && (
            <>
              <Button onClick={() => navigate('/shops')}>가게를 이어받고 싶어요</Button>
              <Button variant="outline" onClick={() => navigate('/signup?role=owner')}>
                가게를 넘기고 싶어요
              </Button>
              <p className="pt-1 text-center text-[14px] text-sub">
                이미 회원이에요?{' '}
                <button type="button" onClick={() => navigate('/login')} className="font-bold text-brand underline">
                  로그인
                </button>
              </p>
            </>
          )}
          {user?.role === 'seeker' && (
            <>
              <Button onClick={() => navigate('/shops')}>맞는 가게 보기</Button>
              <Button variant="outline" onClick={() => navigate('/match')}>
                내 조건 바꾸기
              </Button>
            </>
          )}
          {user?.role === 'owner' && (
            <>
              <Button onClick={() => navigate('/owner/listings/new')}>가게 올리기</Button>
              <Button variant="outline" onClick={() => navigate('/owner/listings')}>
                내 가게 관리
              </Button>
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <Button variant="dark" onClick={() => navigate('/admin')}>
                관리자 화면
              </Button>
              <Button variant="outline" onClick={() => navigate('/shops')}>
                올라간 가게 보기
              </Button>
            </>
          )}
        </div>

        <ol className="mt-9 space-y-3">
          {promises.map((p) => (
            <li key={p.n} className="flex items-center gap-3 rounded-2xl bg-mist px-4 py-3.5">
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${p.accent ? 'bg-accent' : 'bg-brand'}`}
              >
                {p.n}
              </span>
              <span className="text-[15px] font-medium text-ink">{p.text}</span>
            </li>
          ))}
        </ol>
      </main>

      <div className="mt-8">
        <Footer />
      </div>
      <TabBar />
    </div>
  );
}
