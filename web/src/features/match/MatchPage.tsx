// 6.1 내 조건 입력 — 질문 네 개, 모두 눌러서 골라요.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function MatchPage() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Draft>(
    () => loadPreferences() ?? { category: null, mode: null, budget: null, residence: null },
  );
  const set = <K extends keyof Draft>(k: K) => (v: Preferences[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const answered = Object.values(draft).filter(Boolean).length;
  const ready = answered === 4;

  const submit = () => {
    if (!ready) return;
    const prefs = draft as Preferences;
    savePreferences(prefs);
    track('match_submit', prefs);
    navigate('/shops');
  };

  return (
    <Screen
      title="내 조건 알려 주기"
      back="/"
      bottom={
        <Button onClick={submit} disabled={!ready}>
          {ready ? '맞는 가게 보기' : `${4 - answered}개만 더 골라 주세요`}
        </Button>
      }
    >
      <p className="text-[15px] leading-relaxed text-sub">네 가지만 눌러 주시면 맞는 가게를 찾아 드려요.</p>

      <div className="mt-6 space-y-8">
        <Question n={1} title="하고 싶은 일">
          <ChoiceGroup name="하고 싶은 일" options={categoryOptions} value={draft.category} onChange={set('category')} />
        </Question>
        <Question n={2} title="잇는 방식">
          <ChoiceGroup name="잇는 방식" columns={1} options={modeOptions} value={draft.mode} onChange={set('mode')} />
        </Question>
        <Question n={3} title="준비한 돈">
          <ChoiceGroup name="준비한 돈" columns={1} options={budgetOptions} value={draft.budget} onChange={set('budget')} />
        </Question>
        <Question n={4} title="강화에 사나요?">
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

function Question({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-[17px] font-bold text-brand">
        <span className="text-accent">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
