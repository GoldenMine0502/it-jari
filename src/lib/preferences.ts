// 청년이 고른 조건(6.1 화면)을 localStorage에 저장하고 꺼내요.
import type { Category, Mode } from '../data/types';

export type WantCategory = Category | 'undecided';
export type WantMode = Mode | 'unsure';
export type Budget = 'low' | 'mid' | 'high';
export type Residence = 'living' | 'moving' | 'commuting';

export interface Preferences {
  category: WantCategory;
  mode: WantMode;
  budget: Budget;
  residence: Residence;
}

const KEY = 'itjari_prefs';

/** 준비한 돈 구간 (만 원). high는 위쪽 끝이 없어요. */
export const budgetRange: Record<Budget, [number, number]> = {
  low: [0, 1000],
  mid: [1000, 3000],
  high: [3000, Infinity],
};

export function loadPreferences(): Preferences | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Preferences) : null;
  } catch {
    return null;
  }
}

export function savePreferences(p: Preferences): void {
  localStorage.setItem(KEY, JSON.stringify(p));
}
