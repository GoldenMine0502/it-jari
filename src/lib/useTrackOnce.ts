// 화면에 들어올 때 이벤트를 한 번만 기록해요.
// (개발 모드의 StrictMode는 effect를 두 번 부르는데, ref로 막아 /stats 숫자가 부풀지 않게 해요.)
import { useEffect, useRef } from 'react';
import { track, type TrackEvent } from './track';

export function useTrackOnce(event: TrackEvent, payload: object | undefined, key: string) {
  const done = useRef<string | null>(null);
  useEffect(() => {
    if (done.current === key) return;
    done.current = key;
    track(event, payload);
    // payload는 key가 같으면 같은 내용이라 의존성에서 뺐어요.
  }, [event, key]);
}
