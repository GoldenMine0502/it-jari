// 점수 — 서버가 매긴 세 축(맞는 정도·버틸 가능성·성사 가능성)과 항목별 이유.
// 매출·임대 조건이 잠겨 있을 때는 공개 값만으로 어림하고, 풀리면 3년 매출·월세·건물주 협의까지 넣어 다시 계산돼요.
import { Link } from 'react-router-dom';
import type { ListingMatch, MatchAxis } from '@shared/domain';
import { StatusMark } from '../../../components/Badges';
import { AXES } from '../../../lib/match';
import { Row, Section } from './Section';

const hint: Record<(typeof AXES)[number]['key'], string> = {
  fit: '내가 고른 조건과 맞는지',
  viability: '가게가 계속 잘될 수 있는지',
  feasibility: '실제로 넘겨받기 쉬운지',
};

export default function ScoreSection({ match, canSetPrefs }: { match: ListingMatch; canSetPrefs: boolean }) {
  return (
    <Section title="한눈에 보는 점수">
      {AXES.map(({ key, label }) => {
        const axis = match[key];
        if (axis) return <Axis key={key} label={`${label} · ${hint[key]}`} axis={axis} />;
        return (
          canSetPrefs && (
            <Row key={key} label={`${label} · ${hint[key]}`}>
              <Link to="/match" className="text-[14px] font-semibold text-accent-deep underline">
                내 조건을 알려 주면 보여 드려요
              </Link>
            </Row>
          )
        );
      })}
    </Section>
  );
}

function Axis({ label, axis }: { label: string; axis: MatchAxis }) {
  return (
    <Row label={label}>
      <p className="flex items-baseline gap-2">
        <span className="shrink-0 text-[22px] font-bold tracking-tight text-brand-dark">
          {axis.score}
          <span className="ml-0.5 text-[13px] font-semibold">점</span>
        </span>
        <span className="text-[14px] leading-snug text-ink">{axis.reason}</span>
      </p>
      <ul className="mt-2.5 space-y-1.5 rounded-[16px] bg-mist px-3.5 py-3">
        {axis.parts.map((p) => (
          <li key={p.key} className="flex items-start gap-2 text-[13px] leading-snug">
            <span className="w-[92px] shrink-0 font-semibold text-sub">{p.label}</span>
            <span className={`min-w-0 flex-1 ${p.value === null ? 'text-sub' : 'text-ink'}`}>{p.note}</span>
            {p.status && p.value !== null && <StatusMark status={p.status} compact />}
          </li>
        ))}
      </ul>
    </Row>
  );
}
