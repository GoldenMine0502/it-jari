// 숨은 주소 /#/stats — 쌓인 클릭 기록 수를 보여 주고, 시연 전에 지울 수 있어요.
import { useState } from 'react';
import Button from '../../components/Button';
import Screen from '../../components/Screen';
import { clearEvents, readEvents, TRACK_EVENTS } from '../../lib/track';

const eventLabel: Record<string, string> = {
  match_submit: '조건 입력 완료',
  shop_view: '리포트 열람',
  unlock_click: '착수금 버튼 클릭',
  unlock_answer: '착수금 의향 답변',
  trial_apply: '2주 체험 신청',
  register_submit: '가게 등록 신청',
};

const answerLabel: Record<string, string> = {
  yes: '낼 거예요',
  cheaper: '가격이 낮으면',
  no: '안 낼 거예요',
};

export default function StatsPage() {
  const [events, setEvents] = useState(readEvents);

  const count = (e: string) => events.filter((x) => x.event === e).length;
  const answers = events
    .filter((x) => x.event === 'unlock_answer')
    .map((x) => (x.payload as { answer?: string } | undefined)?.answer ?? '?');
  const answerCount = (a: string) => answers.filter((x) => x === a).length;

  const reset = () => {
    if (!window.confirm('이 기기에 쌓인 기록을 모두 지울까요?')) return;
    clearEvents();
    setEvents([]);
  };

  return (
    <Screen
      title="클릭 기록"
      back="/"
      bottom={
        <Button variant="outline" onClick={reset}>
          기록 지우기
        </Button>
      }
    >
      <p className="text-[13px] text-sub">이 기기의 localStorage에 쌓인 기록이에요. 총 {events.length}건</p>

      <table className="mt-4 w-full text-[15px]">
        <thead>
          <tr className="border-b-2 border-brand text-left text-[13px] text-sub">
            <th className="py-2 font-semibold">이벤트</th>
            <th className="py-2 text-right font-semibold">횟수</th>
          </tr>
        </thead>
        <tbody>
          {TRACK_EVENTS.map((e) => (
            <tr key={e} className="border-b border-line">
              <td className="py-3">
                <p className="font-semibold text-ink">{eventLabel[e]}</p>
                <p className="font-mono text-[11px] text-sub">{e}</p>
              </td>
              <td className={`py-3 text-right text-[20px] font-bold ${e === 'unlock_click' ? 'text-accent' : 'text-brand'}`}>
                {count(e)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-8 text-[16px] font-bold text-brand">착수금 의향 답변</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {Object.entries(answerLabel).map(([k, label]) => (
          <div key={k} className="rounded-[18px] bg-white p-3 text-center shadow-card">
            <p className="text-[22px] font-bold text-brand">{answerCount(k)}</p>
            <p className="mt-0.5 text-[12px] text-sub">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-[16px] font-bold text-brand">최근 기록</h2>
      <ul className="mt-2 divide-y divide-line">
        {events.length === 0 && <li className="py-3 text-[14px] text-sub">아직 기록이 없어요.</li>}
        {events
          .slice(-15)
          .reverse()
          .map((x, i) => (
            <li key={i} className="flex justify-between gap-3 py-2 text-[13px]">
              <span className="font-mono text-ink">{x.event}</span>
              <span className="shrink-0 text-sub">{new Date(x.at).toLocaleString('ko-KR')}</span>
            </li>
          ))}
      </ul>
    </Screen>
  );
}
