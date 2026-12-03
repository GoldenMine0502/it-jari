// 내 조건 입력 — 질문 네 개, 모두 눌러서 골라요. 로그인한 청년이면 계정에도 저장돼요.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BUDGETS, RESIDENCES, WANT_CATEGORIES, type Preferences } from '@shared/domain';
import Button from '../../components/Button';
import ChoiceGroup from '../../components/ChoiceGroup';
import Screen from '../../components/Screen';
import { ErrorBox } from '../../components/States';
import { budgetLabel, modeOptions, residenceLabel, wantCategoryLabel } from '../../data/labels';
import { errorMessage } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { loadPreferences, savePreferences } from '../../lib/preferences';
import { track } from '../../lib/track';

type Draft = { [K in keyof Preferences]: Preferences[K] | null };
const empty: Draft = { category: null, mode: null, budget: null, residence: null };

export default function MatchPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSeeker = user?.role === 'seeker';
  const [draft, setDraft] = useState<Draft>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPreferences(isSeeker).then((p) => p && setDraft(p));
  }, [isSeeker]);

  const set = <K extends keyof Draft>(k: K) => (v: Preferences[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const answered = Object.values(draft).filter(Boolean).length;
  const ready = answered === 4;

  const submit = async () => {
    if (!ready) return;
    setBusy(true);
    try {
      const p = draft as Preferences;
      await savePreferences(p, isSeeker);
      track('match_submit', { category: p.category, mode: p.mode, budget: p.budget, residence: p.residence });
      navigate('/shops');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="내 조건 알려 주기"
      back
      bottom={
        <Button onClick={submit} disabled={!ready} loading={busy}>
          {ready ? '맞는 가게 보기' : `${4 - answered}개만 더 골라 주세요`}
        </Button>
      }
    >
      <p className="text-[15px] leading-relaxed text-sub">네 가지만 눌러 주시면 맞는 가게를 찾아 드려요.</p>
      {error && <div className="mt-4"><ErrorBox message={error} /></div>}

      <div className="mt-6 space-y-8">
        <Question n={1} title="하고 싶은 일">
          <ChoiceGroup
            name="하고 싶은 일"
            options={WANT_CATEGORIES.map((v) => ({ value: v, label: wantCategoryLabel[v] }))}
            value={draft.category}
            onChange={set('category')}
          />
        </Question>
        <Question n={2} title="잇는 방식">
          <ChoiceGroup name="잇는 방식" columns={1} options={modeOptions} value={draft.mode} onChange={set('mode')} />
        </Question>
        <Question n={3} title="준비한 돈">
          <ChoiceGroup
            name="준비한 돈"
            columns={1}
            options={BUDGETS.map((v) => ({ value: v, label: budgetLabel[v] }))}
            value={draft.budget}
            onChange={set('budget')}
          />
        </Question>
        <Question n={4} title="강화에 사나요?">
          <ChoiceGroup
            name="강화에 사나요"
            columns={1}
            options={RESIDENCES.map((v) => ({ value: v, label: residenceLabel[v] }))}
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
