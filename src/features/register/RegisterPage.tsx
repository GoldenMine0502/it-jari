// 6.6 가게 등록 — 사장님 대신 간사님·코디네이터가 입력해도 돼요. 입력값은 localStorage에만 저장.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import ChoiceGroup from '../../components/ChoiceGroup';
import { CheckIcon } from '../../components/icons';
import Screen from '../../components/Screen';
import type { Category } from '../../data/types';
import { track } from '../../lib/track';

const AREAS = [
  '강화읍', '선원면', '불은면', '길상면', '화도면', '양도면', '내가면',
  '하점면', '양사면', '송해면', '교동면', '삼산면', '서도면',
];

type When = '1y' | '3y' | '5y';
type Asset = 'place' | 'regulars' | 'equipment' | 'knowhow';
type Revenue = 'yes' | 'partial' | 'hard';
type Landlord = 'yes' | 'no';

interface Form {
  category: Category | null;
  years: string;
  area: string;
  when: When | null;
  assets: Asset[];
  revenue: Revenue | null;
  landlord: Landlord | null;
}

const empty: Form = { category: null, years: '', area: '', when: null, assets: [], revenue: null, landlord: null };

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>(empty);
  const [done, setDone] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const toggleAsset = (a: Asset) =>
    set('assets', form.assets.includes(a) ? form.assets.filter((x) => x !== a) : [...form.assets, a]);

  const ready =
    form.category && Number(form.years) > 0 && form.area && form.when && form.assets.length > 0 && form.revenue && form.landlord;

  const submit = () => {
    if (!ready) return;
    localStorage.setItem('itjari_register', JSON.stringify({ ...form, at: new Date().toISOString() }));
    // 기록에는 고른 값의 종류만 남겨요(개인정보 없음)
    track('register_submit', { category: form.category, area: form.area, when: form.when });
    setDone(true);
  };

  if (done) {
    return (
      <Screen
        title="가게 등록"
        bottom={
          <Button variant="outline" onClick={() => navigate('/')}>
            처음으로
          </Button>
        }
      >
        <div className="flex flex-col items-center pt-14 text-center">
          <span className="flex size-20 animate-pop items-center justify-center rounded-full bg-gradient-to-br from-brand-light to-brand text-white shadow-lift">
            <span className="flex size-full animate-pulse-ring items-center justify-center rounded-full">
              <CheckIcon size={34} />
            </span>
          </span>
          <h2 className="mt-6 animate-fade-up text-[24px] font-extrabold text-brand [animation-delay:150ms]">등록 신청을 받았어요.</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-ink">
            코디네이터가 찾아뵙고 확인할게요.
          </p>
          <p className="mt-6 animate-pop rounded-full bg-accent-soft px-5 py-3 text-[16px] font-bold text-accent [animation-delay:350ms]">
            사장님 비용은 0원이에요.
          </p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      title="가게 넘기기"
      back="/"
      bottom={
        <Button onClick={submit} disabled={!ready}>
          등록 신청
        </Button>
      }
    >
      <p className="animate-fade-up rounded-[18px] bg-brand/6 px-4 py-3 text-[14px] leading-relaxed text-ink">
        사장님 대신 상인회 간사님이나 잇-자리 코디네이터가 입력해도 돼요.
      </p>

      <div className="stagger mt-6 space-y-7">
        <Field label="업종">
          <ChoiceGroup
            name="업종"
            options={[
              { value: 'food', label: '음식' },
              { value: 'cafe', label: '카페·디저트' },
              { value: 'retail', label: '판매' },
              { value: 'stay', label: '숙박·체험' },
            ]}
            value={form.category}
            onChange={(v) => set('category', v)}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="가게를 한 햇수">
            <div className="flex h-14 items-center rounded-[18px] bg-white px-4 shadow-card ring-brand-light transition focus-within:ring-2">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={80}
                value={form.years}
                onChange={(e) => set('years', e.target.value)}
                placeholder="예: 30"
                aria-label="가게를 한 햇수"
                className="w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-sub/60"
              />
              <span className="text-[15px] text-sub">년</span>
            </div>
          </Field>
          <Field label="위치">
            <select
              value={form.area}
              onChange={(e) => set('area', e.target.value)}
              aria-label="위치"
              className={`h-14 w-full rounded-[18px] bg-white px-3 text-[16px] shadow-card outline-none ring-brand-light transition focus:ring-2 ${
                form.area ? 'text-ink' : 'text-sub/60'
              }`}
            >
              <option value="">읍·면 선택</option>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="넘기고 싶은 시기">
          <ChoiceGroup
            name="넘기고 싶은 시기"
            options={[
              { value: '1y', label: '1년 안' },
              { value: '3y', label: '3년 안' },
              { value: '5y', label: '5년 안' },
            ]}
            value={form.when}
            onChange={(v) => set('when', v)}
          />
        </Field>

        <Field label="넘겨줄 수 있는 것" hint="여러 개 골라도 돼요">
          <ChoiceGroup
            name="넘겨줄 수 있는 것"
            options={[
              { value: 'place', label: '자리' },
              { value: 'regulars', label: '단골' },
              { value: 'equipment', label: '설비' },
              { value: 'knowhow', label: '방식' },
            ]}
            value={form.assets}
            onChange={toggleAsset}
          />
        </Field>

        <Field label="최근 3년 매출 자료를 보여 줄 수 있나요?">
          <ChoiceGroup
            name="매출 자료"
            options={[
              { value: 'yes', label: '예' },
              { value: 'partial', label: '일부만' },
              { value: 'hard', label: '어려워요' },
            ]}
            value={form.revenue}
            onChange={(v) => set('revenue', v)}
          />
        </Field>

        <Field label="건물주와 이야기해 봤나요?">
          <ChoiceGroup
            name="건물주"
            options={[
              { value: 'yes', label: '예' },
              { value: 'no', label: '아니요' },
            ]}
            value={form.landlord}
            onChange={(v) => set('landlord', v)}
          />
        </Field>

        {/* 단계별 공개 안내 상자 (중요) */}
        <section className="rounded-[26px] bg-white p-5 shadow-card ring-2 ring-brand/15">
          <h2 className="text-[16px] font-bold text-brand">가게 정보는 단계별로 보여 드려요</h2>
          <ol className="mt-3 space-y-3">
            <Disclosure n={1} who="처음에는" what="업종·햇수·매출 구간만 이름 없이 올라가요." />
            <Disclosure n={2} who="교육비를 낸 청년에게만" what="3년 매출과 임대 조건을 보여 드려요." />
            <Disclosure n={3} who="2주 체험 중인 청년에게만" what="실제 장부·거래처·레시피를 보여 드려요." />
          </ol>
        </section>
      </div>
    </Screen>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="px-0.5">
      <p className="mb-2.5 text-[16px] font-bold text-brand">
        {label}
        {hint && <span className="ml-2 text-[13px] font-medium text-sub">{hint}</span>}
      </p>
      {children}
    </div>
  );
}

function Disclosure({ n, who, what }: { n: number; who: string; what: string }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-light to-brand text-[12px] font-bold text-white">
        {n}
      </span>
      <p className="text-[14px] leading-relaxed text-ink">
        <b className="font-semibold text-brand">{who}</b> {what}
      </p>
    </li>
  );
}
