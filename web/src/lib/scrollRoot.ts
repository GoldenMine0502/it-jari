// 어디가 스크롤되는지: 휴대폰에서는 창(window), 넓은 화면의 아이폰 틀 안에서는 틀 안쪽(#app-scroll).
// 채팅처럼 "맨 아래로" 가야 하는 화면은 이 함수들을 써서 두 경우를 똑같이 다뤄요.
export const SCROLL_ROOT_ID = 'app-scroll';

/** 틀 안쪽이 실제로 스크롤되는 중이면 그 요소, 아니면 null(= 창) */
export function scrollRoot(): HTMLElement | null {
  const el = document.getElementById(SCROLL_ROOT_ID);
  if (!el) return null;
  const y = getComputedStyle(el).overflowY;
  return y === 'auto' || y === 'scroll' ? el : null;
}

export function scrollToTop() {
  scrollRoot()?.scrollTo(0, 0);
  window.scrollTo(0, 0);
}

export function scrollToBottom() {
  const el = scrollRoot();
  if (el) el.scrollTop = el.scrollHeight;
  else window.scrollTo(0, document.body.scrollHeight);
}

export function isNearBottom(gap = 80): boolean {
  const el = scrollRoot();
  if (el) return el.clientHeight + el.scrollTop >= el.scrollHeight - gap;
  return window.innerHeight + window.scrollY >= document.body.scrollHeight - gap;
}

/** 창과 틀 안쪽 스크롤을 둘 다 듣고, 그만 들을 함수를 돌려줘요 */
export function onAppScroll(cb: () => void): () => void {
  const el = document.getElementById(SCROLL_ROOT_ID);
  window.addEventListener('scroll', cb, { passive: true });
  el?.addEventListener('scroll', cb, { passive: true });
  return () => {
    window.removeEventListener('scroll', cb);
    el?.removeEventListener('scroll', cb);
  };
}
