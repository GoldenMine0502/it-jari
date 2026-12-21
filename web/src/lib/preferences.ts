// 청년이 고른 조건. 이 기기(localStorage)에 두고, 청년으로 로그인했으면 서버에도 저장해요.
import type { Preferences } from '@shared/domain';
import { api } from './api';

export type { Preferences };

const KEY = 'itjari_prefs';

export function loadLocalPreferences(): Preferences | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Preferences) : null;
  } catch {
    return null;
  }
}

/**
 * '가게 찾기'로 들어갈 때 어디로 갈지 — 아직 조건을 고르지 않았으면 조건 고르기부터, 골랐으면 바로 목록.
 * (주소로 /shops 에 직접 오면 조건 없이도 목록을 둘러볼 수 있어요.)
 */
export function shopsEntry(): '/shops' | '/match' {
  return loadLocalPreferences() ? '/shops' : '/match';
}

export function saveLocalPreferences(p: Preferences): void {
  localStorage.setItem(KEY, JSON.stringify(p));
}

/** 로그인한 청년이면 서버 값을 먼저, 없으면 이 기기 값 */
export async function loadPreferences(loggedInSeeker: boolean): Promise<Preferences | null> {
  if (loggedInSeeker) {
    try {
      const { preferences } = await api<{ preferences: Preferences | null }>('/me/preferences');
      if (preferences) {
        saveLocalPreferences(preferences);
        return preferences;
      }
    } catch {
      /* 아래로 */
    }
  }
  return loadLocalPreferences();
}

export async function savePreferences(p: Preferences, loggedInSeeker: boolean): Promise<void> {
  saveLocalPreferences(p);
  if (loggedInSeeker) await api('/me/preferences', { method: 'PUT', body: p });
}
