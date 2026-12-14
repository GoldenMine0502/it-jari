// 6.1 내 조건 입력 — 질문 네 개, 모두 눌러서 골라요.
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import ChoiceGroup from '../../components/ChoiceGroup';
import Screen from '../../components/Screen';
import {
  loadPreferences,
  savePreferences,
  type Budget,
  type Preferences,
  type Residence,
  type WantCategory,
  type WantMode,
} from '../../lib/preferences';
import { nth } from '../../lib/stagger';
import { track } from '../../lib/track';

const categoryOptions: { value: WantCategory; label: string }[] = [
  { value: 'food', label: '음식' },
  { value: 'cafe', label: '카페·디저트' },
  { value: 'retail', label: '판매' },
  { value: 'stay', label: '숙박·체험' },
  { value: 'undecided', label: '아직 못 정했어요' },
];

const modeOptions: { value: WantMode; label: string; hint: string }[] = [
  { value: 'keep', label: '그대로 잇기', hint: '파는 것, 이름, 단골까지 그대로 받아요' },
  { value: 'change', label: '바꿔 잇기', hint: '자리와 단골은 받고, 파는 것은 바꿔요' },
  { value: 'placeOnly', label: '자리만 잇기', hint: '자리와 설비만 받고 새로 시작해요' },
  { value: 'unsure', label: '잘 모르겠어요', hint: '가게를 보고 같이 정해요' },
];

const budgetOptions: { value: Budget; label: string }[] = [
  { value: 'low', label: '1,000만 원 이하' },
  { value: 'mid', label: '1,000만~3,000만 원' },
  { value: 'high', label: '3,000만 원 이상' },
];

const residenceOptions: { value: Residence; label: string }[] = [
  { value: 'living', label: '살고 있어요' },
  { value: 'moving', label: '이사할 생각이에요' },
  { value: 'commuting', label: '오가면서 할 생각이에요' },
];

type Draft = { [K in keyof Preferences]: Preferences[K] | null };

const EMPTY: Draft = { category: null, mode: null, budget: null, residence: null };

export default function MatchPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  // 홈에서 새로 들어오면 빈 상태로 시작해요. 추천 목록에서 '뒤로'로 돌아오면 고른 걸 그대로 보여 줘요.
  const fresh = (state as { fresh?: boolean } | null)?.fresh === true;
  const [draft, setDraft] = useState<Draft>(() => (!fresh && loadPreferences()) || EMPTY);
  // 이미 고른 걸 한 번 더 누르면 선택이 풀려요.
  const set = <K extends keyof Draft>(k: K) => (v: Preferences[K]) =>
    setDraft((d) => ({ ...d, [k]: d[k] === v ? null : v }));

  const answered = Object.values(draft).filter(Boolean).length;
  const ready = answered === 4;

  const [searching, setSearching] = useState(false);

  // 바로 넘어가지 않고 잠깐 "찾는 중"을 보여 줘요 (실제 계산은 순식간이에요)
  const submit = () => {
    if (!ready || searching) return;
    const prefs = draft as Preferences;
    savePreferences(prefs);
    track('match_submit', prefs);
    setSearching(true);
    setTimeout(() => navigate('/shops'), 900);
  };

  return (
    <Screen
      title="내 조건 알려 주기"
      back="/"
      bottom={
        <Button onClick={submit} disabled={!ready} aria-busy={searching}>
          {searching ? (
            <>
              <span aria-hidden className="size-5 animate-spin rounded-full border-[2.5px] border-white/40 border-t-white" />
              강화 가게를 찾고 있어요
            </>
          ) : ready ? (
            '맞는 가게 보기'
          ) : (
            `${4 - answered}개만 더 골라 주세요`
          )}
        </Button>
      }
    >
      {/* 몇 개 골랐는지 보여 주는 막대 */}
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-label="고른 질문 수"
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={answered}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-light to-accent transition-[width] duration-500 ease-spring"
            style={{ width: `${(answered / 4) * 100}%` }}
          />
        </div>
        <span className="text-[13px] font-semibold tabular-nums text-sub">{answered}/4</span>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-sub">네 가지만 눌러 주시면 맞는 가게를 찾아 드려요.</p>

      <div className="stagger mt-6 space-y-8">
        <Question i={0} n={1} title="하고 싶은 일" done={!!draft.category}>
          <ChoiceGroup name="하고 싶은 일" options={categoryOptions} value={draft.category} onChange={set('category')} />
        </Question>
        <Question i={1} n={2} title="잇는 방식" done={!!draft.mode}>
          <ChoiceGroup name="잇는 방식" columns={1} options={modeOptions} value={draft.mode} onChange={set('mode')} />
        </Question>
        <Question i={2} n={3} title="준비한 돈" done={!!draft.budget}>
          <ChoiceGroup name="준비한 돈" columns={1} options={budgetOptions} value={draft.budget} onChange={set('budget')} />
        </Question>
        <Question i={3} n={4} title="강화에 사나요?" done={!!draft.residence}>
          <ChoiceGroup
            name="강화에 사나요"
            columns={1}
            options={residenceOptions}
            value={draft.residence}
            onChange={set('residence')}
          />
        </Question>
      </div>
    </Screen>
  );
}

function Question({
  i,
  n,
  title,
  done,
  children,
}: {
  i: number;
  n: number;
  title: string;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <section style={nth(i)}>
      <h2 className="mb-3 flex items-center gap-2 px-1 text-[17px] font-bold text-brand">
        <span
          className={`flex size-6 items-center justify-center rounded-full text-[12px] font-bold text-white transition-colors duration-300 ${
            done ? 'bg-brand-light' : 'bg-accent'
          }`}
        >
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
