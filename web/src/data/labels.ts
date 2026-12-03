// 화면에 보이는 한글 이름표를 한곳에 모았어요.
import type { Category, Mode, Status } from './types';

export const categoryLabel: Record<Category, string> = {
  food: '음식',
  cafe: '카페·디저트',
  retail: '판매',
  stay: '숙박·체험',
};

export const modeLabel: Record<Mode, string> = {
  keep: '그대로',
  change: '바꿔서',
  placeOnly: '자리만',
};

export const statusMeta: Record<Status, { label: string; desc: string }> = {
  verified: { label: '확인함', desc: '자료로 확인한 것' },
  stated: { label: '사장님 말씀', desc: '사장님이 말한 것, 아직 자료 없음' },
  unknown: { label: '미확인', desc: '아직 모르는 것' },
};
