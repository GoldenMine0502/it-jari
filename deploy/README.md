# deploy — docker compose

`db`(MySQL) + `backend`(Node) + `frontend`(nginx + 웹 빌드)를 환경별 Compose 구성으로 실행한다.
구조는 ArcadeStatBackend/deploy 와 같다 (`docker-compose.yml` + `docker-compose.<env>.yml` + `env/<env>.env` + `scripts/`).

```
db        mysql:8.4          호스트 포트 미노출 (local 만 127.0.0.1:3307 — npm 개발용)
backend   itjari/backend     :SERVER_PORT(8787)  Node 24 + Fastify. 기동 때 server/migrations/*.sql 자동 적용
frontend  itjari/frontend    :80 → 127.0.0.1:WEB_PORT  /it_jari/ 화면 + /it_jari/api/ → backend
```

바깥에서는 **서버(우분투)에 이미 깔린 nginx** 로만 들어온다:
`https://<운영 주소>/` → `127.0.0.1:18081`(frontend) → 컨테이너 nginx 가 `/it_jari/api/` 를 `backend:8787` 로.
backend·db 는 compose 네트워크 안에만 있다.

## env

| 파일 | 용도 |
|---|---|
| `env/local.env` | 개발 머신. `cp env/local.env.example env/local.env` 그대로 써도 됨 |
| `env/prod.env` | 운영. `cp env/prod.env.example env/prod.env` 후 `[입력 필요]` 채우기 (git 에 안 올라감) |

두 파일 모두 `SERVER_PORT=8787`. 운영 필수: `DB_PASSWORD`, `DB_ROOT_PASSWORD`, `JWT_SECRET`(32자 이상).
점검: `./scripts/setup.sh prod` (값은 출력하지 않음).

```bash
openssl rand -base64 24   # DB 비밀번호
openssl rand -base64 48   # JWT_SECRET
```

## 로컬

```bash
cd deploy
cp env/local.env.example env/local.env
./scripts/start.sh local          # 전체 빌드 + 기동 → http://localhost:8088/it_jari/
./scripts/seed.sh local           # 청년·관리자 예시 계정 (비밀번호 itjari1234). 예시 사장님 + 가상 가게 10곳은 DB 를 처음 만들 때 들어감
./scripts/logs.sh local backend
./scripts/shutdown.sh local
```

DB 만 띄우고 코드를 바로 고치며 개발할 때: `./scripts/start.sh local db` → 저장소 맨 위에서 `npm run dev:api` + `npm run dev:web`
(backend 컨테이너가 떠 있으면 같은 8787 이라 먼저 `docker stop itjari-backend-local`).

## 운영 배포

**개발 머신에서 직접 배포하지 않는다.** 이미지만 보내고, 서버에 들어가서 교체한다.

```bash
# 개발 머신
cd deploy
./scripts/setup.sh prod
./scripts/send_server.sh prod       # 서버 아키텍처로 빌드 → docker save | ssh docker load → compose·scripts·env 전송
                                    # 기본 목적지: itjari:/servers/it_jari — itjari 는 ~/.ssh/config 의 호스트 별칭 (SEND_HOST/SEND_PORT/SEND_PATH 로 바꿈)

# 서버
ssh itjari
cd /servers/it_jari/deploy && ITJARI_ALLOW_REMOTE_ENV=1 ./scripts/start.sh prod
```

- 이미지 태그 = 저장소 맨 위 `package.json` 의 `version` (서버에서는 함께 보낸 `deploy/IMAGE_VERSION`). 배포마다 version 을 올린다.
- 롤백: `env/prod.env` 에 `BACKEND_IMAGE=itjari/backend:<이전버전>` (frontend 도) 고정 → `start.sh prod` → 끝나면 `:태그` 제거.
- DB 스키마는 backend 가 뜰 때 `server/migrations/*.sql` 중 안 한 것만 적용한다. 큰 변경 전엔 백업: `./scripts/db.sh prod --dump > backup.sql`.

### 최초 1회 — 관리자 계정

화면에서 회원가입한 뒤:

```bash
./scripts/admin.sh prod grant you@example.com     # 개발 머신에서 (SSH 로 서버에서 실행됨)
```

## 자동 배포 (서버가 당겨오기)

`main` 이 바뀌면 서버가 2분 안에 알아채고, 직접 받아 와서 빌드하고 컨테이너를 바꾼다.
밖에서 서버로 들어오는 권한이나 비밀값이 필요 없다 (공개 저장소를 서버가 읽기만 한다).

- 그 커밋의 **검사(CI)가 모두 통과했을 때만** 올린다. 진행 중이면 기다리고, 실패면 건너뛴다.
- 이미지 태그는 커밋 해시 앞 12자. 최근 5개를 남겨 둔다.
- 새 버전이 제대로 뜨지 않으면 이전 태그로 되돌린다. 빌드가 실패하면 지금 화면은 그대로다.
- 서버 nginx 설정과 `env/prod.env` 는 건드리지 않는다. `nginx/it_jari.conf` 가 바뀌면 기록에만 남긴다.

```bash
# 서버에서 — 최초 1회 (경로·계정이 다르면 deploy/systemd/*.service 를 고쳐서)
sudo apt-get install -y docker-buildx            # 서버에서 이미지를 빌드하려면 필요
sudo cp /servers/it_jari/deploy/systemd/itjari-autodeploy.* /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now itjari-autodeploy.timer

cd /servers/it_jari/deploy
./scripts/autodeploy.sh --status                 # 지금 태그, 올린 커밋, 멈춤 여부, 마지막 기록
./scripts/autodeploy.sh --force                  # 검사를 기다리지 않고 지금 main 을 올림
touch /servers/it_jari/AUTODEPLOY_OFF            # 멈추기 — 발표 직전처럼 화면이 바뀌면 안 될 때
rm    /servers/it_jari/AUTODEPLOY_OFF            # 다시 켜기
```

되돌리기: 멈춘 뒤(`AUTODEPLOY_OFF`) `IMAGE_VERSION` 에 예전 태그(`--status` 의 '남아 있는 태그')를 적고
`ITJARI_ALLOW_REMOTE_ENV=1 ./scripts/start.sh prod`. 멈추지 않으면 다음 차례에 다시 최신으로 올라간다.

- 직접 배포(`start.sh` · `shutdown.sh`)와 자동 배포는 같은 잠금(`deploy/.deploy.lock`)을 써서 동시에 돌지 않는다. 한쪽이 도는 동안 직접 실행하면 끝날 때까지 기다리고, 자동 배포는 그 차례를 건너뛴다. `docker compose` 를 스크립트 없이 직접 부르면 잠금이 걸리지 않으니 스크립트로 실행한다.
- `send_server.sh` 로 직접 올린 버전도 `main` 이 다음에 바뀌면 자동 배포가 덮어쓴다. 다른 브랜치를 올려 둘 때는 먼저 멈춘다.
- 이미 적용된 마이그레이션 파일을 고친 것은 다시 실행되지 않는다. DB 는 되돌릴 때도 그대로다.
- 기록: `/servers/it_jari/autodeploy/log`, 빌드·기동 출력은 같은 폴더의 `build.log` · `start.log`.

## 서버 nginx (최초 1회)

운영 중인 nginx 다. `nginx -t` 가 통과할 때만 `reload` 한다.
snippet(`deploy/nginx/it_jari.conf`)은 **도메인 맨 위(`/`)에서 바로** 받고, **도메인 제한이 없다** — include 한 server 블록으로 들어오는 요청을 전부 frontend 컨테이너로 넘긴다.
그래서 이미 `location /` 가 있는 server 블록(`arcadestat.app` 등과 같이 쓰는 블록)에는 넣을 수 없고(`nginx -t` 가 "duplicate location" 으로 막는다), 잇자리 전용 server 블록에 넣는다.

```bash
# 서버에서
sudo cp /servers/it_jari/deploy/nginx/it_jari.conf /etc/nginx/snippets/it_jari.conf   # 1) snippet
sudo nano /etc/nginx/sites-available/it_jari                                          # 2) 전용 server 블록
#   server {
#       listen 443 ssl;                 # 인증서·server_name 은 쓰는 도메인에 맞게
#       server_name _;
#       include /etc/nginx/snippets/it_jari.conf;
#   }
sudo ln -s /etc/nginx/sites-available/it_jari /etc/nginx/sites-enabled/it_jari
sudo nginx -t && sudo systemctl reload nginx                               # 3) 검사 통과 시에만
curl -sI https://<도메인>/ | head -1                                       # 302 → /it_jari/
curl -sI https://<도메인>/it_jari/ | head -1                               # 200
curl -s  https://<도메인>/it_jari/api/health                               # {"ok":true,...}
```

되돌리기: `sudo rm /etc/nginx/sites-enabled/it_jari && sudo nginx -t && sudo systemctl reload nginx`.

- 화면 주소는 `/it_jari/` 로 남는다. 컨테이너 nginx 가 `/` 를 `/it_jari/` 로 보낸다 (화면이 그 경로로 빌드돼 있다 — `web/vite.config.ts` 의 `base`).
- snippet 은 `^~` 로 잡아서 같은 블록의 정규식 location 이 요청을 가로채지 못한다.
- snippet 에는 `add_header` 가 없어 server 블록의 보안 헤더(HSTS 등)가 그대로 붙는다.
- 실시간 알림(SSE)은 backend 가 `X-Accel-Buffering: no` 를 보내고 25초마다 ping 해서 별도 설정이 필요 없다.
- `WEB_PORT` 를 바꾸면 snippet 의 `127.0.0.1:18081` 도 같이 바꾼다 (`setup.sh prod` 가 확인).

## DB

```bash
./scripts/db.sh local                                 # mysql 셸
./scripts/db.sh local -e "SELECT COUNT(*) FROM users"
./scripts/db.sh local --dump > dump.sql
./scripts/db.sh prod -e "..."                         # 개발 머신에서 — SSH 로 서버의 db 컨테이너, yes 확인
```

비밀번호는 컨테이너 안 환경변수로 풀어서 화면·명령줄에 나오지 않는다.

## 스크립트

| 스크립트 | 하는 일 |
|---|---|
| `start.sh <env> [서비스]` | 기동. local 은 빌드 포함, prod 는 전송받은 이미지로 (서버 위에서만) |
| `shutdown.sh <env>` | 정지 (DB 볼륨 유지) |
| `logs.sh <env> [서비스]` | 로그. prod 는 SSH 로 서버에서 |
| `send_server.sh prod [--no-build] [--no-env]` | 빌드 + 이미지·설정 전송 + 서버 docker load (컨테이너는 안 건드림) |
| `setup.sh [env]` | env 점검 |
| `db.sh <env> …` | DB 접속·쿼리·덤프 |
| `admin.sh <env> grant\|revoke\|list` | 관리자 권한 |
| `seed.sh local` | 예시 데이터 |
