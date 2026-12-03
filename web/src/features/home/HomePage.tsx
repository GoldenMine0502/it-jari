// 6.0 시작 화면
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { DemoNotice } from '../../components/Screen';

const promises = [
  { n: '1', text: '확인된 가게만 올라와요', accent: false },
  { n: '2', text: '2주 동안 같이 일해 보고 정해요', accent: true },
  { n: '3', text: '계약 뒤 6개월까지 도와드려요', accent: true },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 flex-col bg-white">
      {/* 위쪽 짙은 초록 영역 */}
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
      </section>

      <main className="flex-1 px-5 pt-7">
        <div className="space-y-3">
          <Button onClick={() => navigate('/match')}>가게를 이어받고 싶어요</Button>
          <Button variant="outline" onClick={() => navigate('/register')}>
            가게를 넘기고 싶어요
          </Button>
        </div>

        <ol className="mt-9 space-y-3">
          {promises.map((p) => (
            <li key={p.n} className="flex items-center gap-3 rounded-2xl bg-mist px-4 py-3.5">
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                  p.accent ? 'bg-accent' : 'bg-brand'
                }`}
              >
                {p.n}
              </span>
              <span className="text-[15px] font-medium text-ink">{p.text}</span>
            </li>
          ))}
        </ol>
      </main>

      <div className="mt-8">
        <DemoNotice />
      </div>
    </div>
  );
}
