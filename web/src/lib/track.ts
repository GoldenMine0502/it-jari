// 클릭 기록 (명세서 8장). 개인정보는 어떤 것도 모으지 않아요.
//  - 항상 localStorage 'itjari_events'에 쌓아요.
//  - VITE_LOG_ENDPOINT가 있으면 같은 내용을 POST(no-cors) 해요. 실패해도 화면은 멈추지 않아요.

export type TrackEvent =
  | 'match_submit'
  | 'shop_view'
  | 'unlock_click'
  | 'unlock_answer'
  | 'trial_apply'
  | 'register_submit';

export const TRACK_EVENTS: TrackEvent[] = [
  'match_submit',
  'shop_view',
  'unlock_click',
  'unlock_answer',
  'trial_apply',
  'register_submit',
];

export interface TrackRecord {
  event: string;
  payload?: object;
  at: string; // ISO 시각
}

const KEY = 'itjari_events';
const ENDPOINT = import.meta.env.VITE_LOG_ENDPOINT as string | undefined;

export function readEvents(): TrackRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as TrackRecord[]) : [];
  } catch {
    return [];
  }
}

export function clearEvents(): void {
  localStorage.removeItem(KEY);
}

export function track(event: TrackEvent | string, payload?: object): void {
  const record: TrackRecord = { event, payload, at: new Date().toISOString() };

  try {
    const list = readEvents();
    list.push(record);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // 저장 공간이 꽉 차도 시연은 계속돼야 해요.
  }

  if (ENDPOINT) {
    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // no-cors에서 허용되는 형식
      body: JSON.stringify(record),
    }).catch(() => {});
  }
}
