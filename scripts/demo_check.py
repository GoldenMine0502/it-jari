"""잇자리 MVP 시연 흐름 자동 점검 + 화면 캡처.

명세서 9장(90초 시연 순서)을 그대로 눌러 보고, 10장(완료 기준) 중 자동으로 볼 수 있는 것을 확인해요.
  - 390px(휴대폰)와 1280px(프로젝터) 두 크기에서 화면을 캡처해 screenshots/ 에 저장
  - s1(강화읍 떡집 A)이 목록 맨 위인지
  - 잠금 전에는 매출 숫자가 화면에 없는지
  - 가로 스크롤이 생기지 않는지, 모든 화면에 "시연용" 문구가 있는지
  - 외부 주소로 나가는 요청이 없는지(오프라인 동작), 글꼴이 번들에서 불러와지는지
  - /#/stats 에 unlock_click 이 기록되는지

사용법 (프로젝트 루트에서):
    conda activate in_it
    npm run build
    python scripts/demo_check.py            # vite preview 를 알아서 띄웠다가 꺼요
    python scripts/demo_check.py --url http://localhost:5173   # 이미 떠 있는 dev 서버로
"""

from __future__ import annotations

import argparse
import os
import signal
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
NOTICE = "시연용 화면입니다. 가게 정보는 모두 가상입니다."
# 잠금 전에는 보이면 안 되는 s1의 진짜 숫자들 (shops.json 의 locked 값)
S1_LOCKED_SECRETS = ["1억 2,400", "1억 3,800", "보증금 3,000", "같은 조건으로 새 임차인"]


class Checker:
    def __init__(self) -> None:
        self.fails: list[str] = []

    def ok(self, cond: bool, msg: str) -> None:
        print(f"  {'✔' if cond else '✘'} {msg}")
        if not cond:
            self.fails.append(msg)


def wait_for(url: str, timeout: float = 20) -> bool:
    end = time.time() + timeout
    while time.time() < end:
        try:
            urllib.request.urlopen(url, timeout=1)
            return True
        except Exception:
            time.sleep(0.3)
    return False


def page_checks(page: Page, c: Checker, name: str) -> None:
    """모든 화면 공통: 시연용 문구, 가로 스크롤 없음"""
    page.wait_for_timeout(250)
    c.ok(page.get_by_text(NOTICE).count() > 0, f"[{name}] 시연용 문구 있음")
    overflow = page.evaluate(
        "() => [...document.querySelectorAll('body, body *')].some(el => el.scrollWidth > el.clientWidth + 1"
        " && getComputedStyle(el).overflowX !== 'hidden' && getComputedStyle(el).overflowX !== 'clip'"
        " && el.clientWidth > 0 && ['auto','scroll'].includes(getComputedStyle(el).overflowX))"
        " || document.documentElement.scrollWidth > window.innerWidth"
    )
    c.ok(not overflow, f"[{name}] 가로 스크롤 없음")


def shot(page: Page, out: Path, n: int, name: str) -> None:
    page.wait_for_timeout(400)  # 차트 애니메이션 등
    page.screenshot(path=str(out / f"{n:02d}-{name}.png"), full_page=True)


def run_flow(page: Page, base: str, out: Path, c: Checker) -> None:
    out.mkdir(parents=True, exist_ok=True)
    page.goto(f"{base}/#/")
    page.evaluate("localStorage.clear()")
    page.reload()

    # 0. 시작 화면
    page_checks(page, c, "시작")
    font_ok = page.evaluate("async () => { await document.fonts.ready; return document.fonts.check('16px \"Pretendard Variable\"'); }")
    c.ok(font_ok, "Pretendard 글꼴 로드됨")
    shot(page, out, 0, "home")
    page.get_by_role("button", name="가게를 이어받고 싶어요").click()

    # 1. 조건 입력 — 카페·디저트 / 바꿔 잇기 / 1,000만~3,000만 원 / 이사할 생각
    page_checks(page, c, "조건 입력")
    shot(page, out, 1, "match-empty")
    page.get_by_role("button", name="카페·디저트").click()
    page.get_by_role("button", name="바꿔 잇기").click()
    page.get_by_role("button", name="1,000만~3,000만 원").click()
    page.get_by_role("button", name="이사할 생각이에요").click()
    shot(page, out, 2, "match-filled")
    page.get_by_role("button", name="맞는 가게 보기").click()

    # 2. 추천 목록
    page.wait_for_url("**/#/shops")
    page_checks(page, c, "추천 목록")
    first = page.locator("main ul > li").first.inner_text()
    c.ok("강화읍 떡집 A" in first, "s1(강화읍 떡집 A)이 맨 위")
    shot(page, out, 3, "shops")
    page.get_by_text("강화읍 떡집 A").first.click()

    # 3. 리포트 (잠김)
    page.wait_for_url("**/#/shops/s1")
    page_checks(page, c, "리포트(잠김)")
    body = page.locator("body").inner_text()
    c.ok(not any(s in body for s in S1_LOCKED_SECRETS), "잠금 전 매출·임대 숫자가 화면에 없음")
    c.ok("공공 데이터와 지도 리뷰로 자동 작성" in body, "자동 작성 배지 있음")
    c.ok(all(k in body for k in ["확인함", "사장님 말씀", "미확인"]), "확인 표시 세 가지 있음")
    shot(page, out, 4, "report-locked")
    page.get_by_role("button", name="30만 원 내고 전체 리포트 보기").click()

    # 4. 착수금
    page.wait_for_url("**/#/shops/s1/unlock")
    page_checks(page, c, "착수금")
    page.get_by_role("button", name="낼 거예요", exact=True).click()
    shot(page, out, 5, "unlock")
    page.get_by_role("button", name="시연 계속 보기").click()

    # 5. 리포트 (풀림)
    page.wait_for_url("**/#/shops/s1?unlocked=1")
    page_checks(page, c, "리포트(풀림)")
    page.locator(".recharts-surface").first.wait_for()
    c.ok("2024년 대비 −6%" in page.locator("body").inner_text(), "풀린 매출 추세 문구 보임")
    page.wait_for_timeout(1800)  # 막대 애니메이션이 끝날 때까지
    c.ok(page.locator(".recharts-bar-rectangle").count() == 3, "매출 막대 3개 그려짐")
    shot(page, out, 6, "report-unlocked")
    page.get_by_role("button", name="2주 체험 신청하기").click()

    # 6. 진행 현황
    page.wait_for_url("**/#/progress/s1")
    page_checks(page, c, "진행 현황")
    c.ok("420만 원" in page.locator("body").inner_text(), "합계 420만 원")
    shot(page, out, 7, "progress")

    # 7. 가게 등록
    page.goto(f"{base}/#/register")
    page_checks(page, c, "가게 등록")
    shot(page, out, 8, "register")
    page.get_by_role("button", name="음식", exact=True).click()
    page.get_by_label("가게를 한 햇수").fill("30")
    page.get_by_label("위치").select_option("강화읍")
    page.get_by_role("button", name="3년 안").click()
    page.get_by_role("button", name="자리", exact=True).click()
    page.get_by_role("button", name="단골", exact=True).click()
    page.get_by_role("button", name="일부만").click()
    page.get_by_role("button", name="아니요").click()
    page.get_by_role("button", name="등록 신청").click()
    c.ok(page.get_by_text("못 넘기면 비용은 0원이에요.").count() > 0, "등록 완료 화면")
    shot(page, out, 9, "register-done")

    # 8. 숨은 통계 화면 — 새로고침해도 깨지지 않는지 함께 확인
    page.goto(f"{base}/#/stats")
    page.reload()
    page_checks(page, c, "통계")
    row = page.locator("tr", has_text="unlock_click").inner_text()
    c.ok(row.strip().endswith("1"), "unlock_click 1건 기록됨")
    shot(page, out, 10, "stats")


def stop(proc: subprocess.Popen) -> None:
    """preview 서버(npm + vite 자식 프로세스)를 모두 꺼요."""
    try:
        os.killpg(proc.pid, signal.SIGTERM)
        proc.wait(timeout=5)
    except Exception:
        proc.kill()


def browser_env() -> dict[str, str]:
    """sudo 없는 GPU 서버용: conda 환경에 깐 Chromium 의존 라이브러리를 브라우저에만 알려 줘요."""
    env = dict(os.environ)
    prefix = os.environ.get("CONDA_PREFIX") or sys.prefix
    lib = Path(prefix) / "lib"
    if lib.exists():
        env["LD_LIBRARY_PATH"] = f"{lib}:{env.get('LD_LIBRARY_PATH', '')}".rstrip(":")
    return env


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", help="이미 떠 있는 서버 주소. 없으면 vite preview 를 띄워요.")
    ap.add_argument("--out", default=str(ROOT / "screenshots"))
    args = ap.parse_args()

    server = None
    base = args.url
    if not base:
        base = "http://localhost:4173"
        if not (ROOT / "dist").exists():
            print("dist/ 가 없어요. 먼저 npm run build 를 해 주세요.")
            return 1
        server = subprocess.Popen(
            ["npm", "run", "preview", "--", "--port", "4173", "--strictPort"],
            cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            start_new_session=True,  # npm 아래 vite 까지 한꺼번에 끄려고 프로세스 그룹을 따로 만들어요
        )
        if not wait_for(base):
            stop(server)
            print("preview 서버가 뜨지 않았어요.")
            return 1
    base = base.rstrip("/")
    host = urlparse(base).hostname

    c = Checker()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(env=browser_env())
            for label, viewport, mobile in [("390", {"width": 390, "height": 844}, True),
                                            ("1280", {"width": 1280, "height": 800}, False)]:
                print(f"\n▶ {label}px")
                ctx = browser.new_context(viewport=viewport, device_scale_factor=2, is_mobile=mobile,
                                          has_touch=mobile, locale="ko-KR",
                                          reduced_motion="reduce")  # 전체 화면 캡처 때 차트 애니메이션이 다시 시작되지 않게
                page = ctx.new_page()
                external: list[str] = []
                errors: list[str] = []
                page.on("request", lambda r: urlparse(r.url).hostname not in (host, None) and external.append(r.url))
                page.on("console", lambda m: m.type == "error" and errors.append(m.text))
                page.on("pageerror", lambda e: errors.append(str(e)))

                run_flow(page, base, Path(args.out) / label, c)

                c.ok(not external, f"외부 요청 없음 (오프라인 동작) {external[:3] if external else ''}")
                c.ok(not errors, f"콘솔 오류 없음 {errors[:3] if errors else ''}")
                ctx.close()
            browser.close()
    finally:
        if server:
            stop(server)

    print(f"\n캡처: {args.out}")
    if c.fails:
        print(f"\n✘ 실패 {len(c.fails)}건")
        return 1
    print("\n✔ 모두 통과")
    return 0


if __name__ == "__main__":
    sys.exit(main())
