# 잇-자리 · 시연용 MVP

> 은퇴하는 가게의 자리와 단골을 이어받아 시작하세요.

팀 in-it(인천대학교) · 제4회 로컬 혁신 창업 해커톤 시연용 웹 앱입니다.
은퇴하는 강화 사장님의 가게(자리·단골·설비·방식)를 청년이 이어받아 창업하도록 연결하는 서비스 **잇-자리**의 클릭 가능한 화면입니다.

**실제 서비스가 아닙니다.** 결제·회원가입·서버·AI 호출이 없고, 가게 4곳은 모두 가상입니다. 인터넷이 끊겨도 시연이 돌아가요.

자세한 요구사항은 [docs/잇자리_MVP_개발명세서.md](docs/잇자리_MVP_개발명세서.md)를 보세요.

## 화면

| 주소 | 화면 |
|---|---|
| `/#/` | 시작 |
| `/#/match` | 내 조건 입력 (질문 4개) |
| `/#/shops` | 추천 가게 목록 (익명 요약, 맞는 정도 순) |
| `/#/shops/:id` | 가게 리포트 — 매출·임대 구역은 잠김 |
| `/#/shops/:id/unlock` | 교육비 (실제 결제 없음, 클릭 수만 기록) |
| `/#/shops/:id?unlocked=1` | 잠금이 풀린 리포트 |
| `/#/progress/:id` | 진행 현황 |
| `/#/register` | 점주 가게 등록 |
| `/#/stats` | (숨은 주소) 클릭 기록 확인·초기화 |

## 실행

Node.js 20 이상이 필요해요. GPU 서버처럼 Node가 없는 곳에서는 conda 환경 `in_it`에 같이 들어 있어요.

```bash
# 처음 한 번
conda env create -f environment.yml     # Node 22 + Python 3.11 + 화면 점검 도구
conda activate in_it
npm install

# 개발 서버 (같은 네트워크의 휴대폰에서도 접속 가능)
npm run dev            # → http://localhost:5173

# 배포용 빌드와 미리 보기
npm run build          # → dist/
npm run preview        # → http://localhost:4173
```

원격 서버에서 띄우고 내 노트북 브라우저로 보려면 포트를 넘겨 주세요.

```bash
ssh -L 5173:localhost:5173 <서버>
```

## 화면 자동 점검

`scripts/demo_check.py`가 아래 "시연 순서"를 그대로 눌러 보고, 390px(휴대폰)·1280px(프로젝터) 화면을 `screenshots/`에 저장해요.
s1이 맨 위에 오는지, 잠금 전 매출 숫자가 숨겨져 있는지, 가로 스크롤·외부 요청·콘솔 오류가 없는지도 함께 확인해요.

```bash
conda activate in_it
pip install -r requirements.txt          # environment.yml로 만들었다면 이미 설치돼 있어요
python -m playwright install chromium    # 처음 한 번
npm run build
python scripts/demo_check.py
```

## 시연 순서 (90초)

1. 시작 화면 → **가게를 이어받고 싶어요**
2. 조건: 카페·디저트 / 바꿔 잇기 / 1,000만~3,000만 원 / 이사할 생각이에요
3. 목록 맨 위 **강화읍 떡집 A** 누르기
4. 리포트에서 "자동 작성" 배지와 확인 표시 세 가지(확인함·사장님 말씀·미확인) 짚기 → 잠금 구역
5. **30만 원 내고 전체 리포트 보기** → 준비 중 화면 → **시연 계속 보기**
6. 풀린 매출 그래프 → **2주 체험 신청하기**
7. 진행 현황에서 주황색 두 단계(2주 체험, 안착 6개월) 짚기

시연 직전에 `/#/stats`에서 **기록 지우기**를 눌러 초기화하세요.

### 시연 영상 찍기

서버·결제·AI 호출이 없어서 화면만으로 끝까지 돌아가요. 그대로 화면 녹화하면 돼요.

- **휴대폰으로 찍기(추천)**: 배포 주소를 사파리(아이폰)나 크롬(안드로이드)으로 열고 **홈 화면에 추가** → 홈 화면의 잇-자리 아이콘으로 열면 주소창 없이 앱처럼 꽉 찬 화면이 돼요. 그 상태로 화면 녹화.
- **노트북으로 찍기**: 1280px 이상 브라우저에서 열면 휴대폰 틀이 가운데 나와요. 전체 화면(F11)으로 녹화.
- 시작 화면(로고)은 탭을 처음 열 때 한 번만 나와요. 다시 보려면 새 탭으로 여세요.
- 진행 현황 화면에 들어가면 1~2초 뒤 위에서 알림이 내려와요.

## 배포

`npm run build` 결과물(`dist/`)은 경로가 상대 경로(`base: './'`)라서 어느 정적 호스팅에 올려도 동작해요. 해시 라우터라 어느 화면에서 새로고침해도 깨지지 않아요.

- **Vercel**: 저장소를 연결하면 Vite 프로젝트로 자동 인식돼요 (Build `npm run build`, Output `dist`).
- **GitHub Pages**: Settings → Pages → Source를 **GitHub Actions**로 바꾸고, Actions 탭에서 `Deploy to GitHub Pages`를 실행하세요.

- **내 VM(Ubuntu/Debian)**: VM에 SSH로 들어가서 아래 한 줄을 실행하면 git·nginx·Node 설치, 빌드, 80번 포트로 서비스까지 해요. 다시 실행하면 최신 코드로 업데이트돼요.
  ```bash
  curl -fsSL https://raw.githubusercontent.com/dmswl0103/it-jari/main/scripts/deploy_vm.sh | bash
  # 다른 포트: ... | PORT=8080 bash
  ```
  밖에서 안 열리면 클라우드 콘솔 보안 규칙(인바운드)에 해당 TCP 포트를 열어 주세요.

### 클릭 기록 모으기 (선택)

클릭 기록은 항상 브라우저 `localStorage`(`itjari_events`)에 쌓여요. 여러 사람의 기록을 한곳에 모으려면 `.env.example`을 `.env`로 복사해 `VITE_LOG_ENDPOINT`에 받을 주소(예: 구글 앱스 스크립트 웹훅)를 넣고 다시 빌드하세요. GitHub Pages 배포라면 저장소 Variables에 같은 이름으로 넣으면 돼요.
기록되는 이벤트: `match_submit`, `shop_view`, `unlock_click`, `unlock_answer`, `trial_apply`, `register_submit`. 개인정보는 모으지 않아요.

## 폴더 구조

화면(기능)마다 폴더 하나씩 나눴어요.

```
src/
├─ app/App.tsx              화면 주소(라우터)
├─ components/              여러 화면이 같이 쓰는 조각 (휴대폰 틀, 버튼, 배지, 선택지, 아이콘)
├─ data/
│  ├─ shops.json            가상 가게 4곳
│  ├─ types.ts              데이터 타입
│  ├─ pricing.ts            가격 가정 (교육비·승계 프로그램·구독) — 바뀌면 여기만 고쳐요
│  └─ labels.ts             화면에 보이는 한글 이름표
├─ lib/
│  ├─ match.ts              맞는 정도 계산 (단순 규칙)
│  ├─ track.ts              클릭 기록
│  └─ preferences.ts        청년이 고른 조건 저장
└─ features/
   ├─ home/  match/  shops/  report/  unlock/  progress/  register/  stats/
   └─ report/sections/      리포트 구역별 (요약·자리와 평판·넘겨받을 것·매출·범례)
```

### 맞는 정도 계산

업종 일치 40 · 잇는 방식 가능 30 · 예산이 예상 양도대금 범위 안 20 · 기본 10 = 100점.
"아직 못 정했어요"·"잘 모르겠어요"는 해당 항목 절반 점수예요. 바꿔 잇기·자리만 잇기로 원하는 업종이 들어갈 수 있는 가게(`convertibleTo`)는 업종 점수 30점을 받아요.

## 기술

Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router(해시) · Recharts · Pretendard(번들 포함)
