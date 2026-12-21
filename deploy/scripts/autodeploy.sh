#!/bin/sh
# 자동 배포 — main 이 바뀌면 이 서버가 직접 받아 와서 빌드하고 컨테이너를 바꾼다 (서버가 당겨오는 방식).
# 밖에서 서버로 들어오는 권한이나 비밀값이 필요 없다. systemd 타이머가 2분마다 실행한다
# (deploy/systemd/itjari-autodeploy.timer — 설치는 deploy/README.md "자동 배포").
#
#   ./scripts/autodeploy.sh             # 바뀐 게 있으면 배포 (타이머가 부르는 방식)
#   ./scripts/autodeploy.sh --status    # 지금 올라간 커밋, 멈춤 여부, 마지막 기록
#   ./scripts/autodeploy.sh --force     # 검사(CI) 결과를 기다리지 않고 지금 main 을 배포
#
# 멈추기      touch <배포경로>/AUTODEPLOY_OFF      (발표 직전처럼 화면이 바뀌면 안 될 때)
# 다시 켜기   rm    <배포경로>/AUTODEPLOY_OFF
# 되돌리기    멈춘 뒤 deploy/IMAGE_VERSION 에 예전 태그를 적고 ITJARI_ALLOW_REMOTE_ENV=1 ./scripts/start.sh prod
#             (예전 태그는 --status 의 '남아 있는 태그')
#
# 하는 일
#   1) 소스 사본(<배포경로>/src)을 origin/main 으로 맞춘다 — 공개 저장소라 인증 없이 받는다
#   2) 이미 올린 커밋이면 끝
#   3) GitHub 에서 그 커밋의 검사(CI)가 모두 성공일 때만 진행 — 진행 중이면 다음 차례에, 실패면 건너뛴다
#   4) backend·frontend 이미지를 커밋 해시 태그로 빌드 (빌드가 실패하면 지금 화면은 그대로)
#   5) compose 파일·스크립트를 배포 폴더로 옮기고 IMAGE_VERSION 을 바꾼 뒤 start.sh prod
#   6) 새 버전이 제대로 뜨지 않으면 이전 태그로 되돌린다
#
# 하지 않는 일 (사람이 한다)
#   - 서버 nginx 설정: nginx/it_jari.conf 가 바뀌면 기록만 남긴다 (sudo 가 필요해서)
#   - env/prod.env: 서버에 있는 것을 그대로 쓴다
#   - DB 되돌리기: 새 마이그레이션은 backend 가 뜰 때 적용되지만, 되돌릴 때 DB 는 그대로다
set -eu

REPO_URL="${ITJARI_REPO:-https://github.com/dmswl0103/it-jari.git}"
BRANCH="${ITJARI_BRANCH:-main}"
KEEP_TAGS=5 # 되돌리기용으로 남겨 둘 이미지 태그 수

DEPLOY=$(cd "$(dirname "$0")/.." && pwd)
BASE=$(dirname "$DEPLOY")
SRC="$BASE/src"
STATE="$BASE/autodeploy"
OFF="$BASE/AUTODEPLOY_OFF"
ENV_FILE="$DEPLOY/env/prod.env"
export PATH="$PATH:/usr/local/bin"

main() {
    # 저장소 안(개발 머신)에서는 돌리지 않는다 — 서버의 배포 폴더에는 package.json 이 없다
    if [ -f "$BASE/package.json" ]; then
        echo "자동 배포는 서버의 배포 폴더에서만 실행합니다: <배포경로>/deploy/scripts/autodeploy.sh" >&2
        exit 2
    fi
    [ -f "$ENV_FILE" ] || { echo "env 파일 없음: $ENV_FILE" >&2; exit 1; }
    mkdir -p "$STATE"

    FORCE=""
    case "${1:-}" in
        --status) status; exit 0 ;;
        --force) FORCE=1 ;;
        "") ;;
        *) echo "알 수 없는 옵션: $1  (--status | --force)" >&2; exit 2 ;;
    esac

    # 한 번에 하나만 — start.sh · shutdown.sh 와 같은 잠금 파일을 쓴다 (compose.sh 의 deploy_lock).
    # 누가 직접 배포하고 있거나 앞선 자동 배포가 아직 빌드 중이면 이번 차례는 건너뛴다.
    exec 9> "$DEPLOY/.deploy.lock"
    flock -n 9 || exit 0
    export ITJARI_DEPLOY_LOCKED=1 # 아래에서 부르는 start.sh 가 같은 잠금을 다시 기다리지 않게

    if [ -e "$OFF" ] && [ -z "$FORCE" ]; then
        exit 0 # 멈춰 둠 — 조용히 끝
    fi

    # env 에 태그를 고정해 두었으면(되돌려 놓은 상태) 자동 배포가 덮어쓰지 않는다
    for key in BACKEND_IMAGE FRONTEND_IMAGE; do
        case "$(env_value "$key")" in
            *:*) log "건너뜀: env 의 $key 에 태그가 고정돼 있음 — ':태그' 를 지워야 자동 배포가 다시 동작"; exit 0 ;;
        esac
    done

    # 1) 소스 사본 맞추기
    if [ ! -d "$SRC/.git" ]; then
        log "소스 사본 만들기: $REPO_URL ($BRANCH)"
        git clone -q --branch "$BRANCH" "$REPO_URL" "$SRC"
    fi
    git -C "$SRC" fetch -q origin "$BRANCH"
    SHA=$(git -C "$SRC" rev-parse "origin/$BRANCH")
    TAG=$(printf '%s' "$SHA" | cut -c1-12)

    # 2) 이미 올린 커밋이면 끝
    DEPLOYED=$(cat "$STATE/deployed_sha" 2>/dev/null || true)
    [ "$SHA" != "$DEPLOYED" ] || exit 0

    # 3) 검사(CI) 통과 확인
    if [ -z "$FORCE" ]; then
        # 실패로 건너뛴 커밋은 15분에 한 번만 다시 확인한다 (검사를 다시 돌려 통과했을 수 있다)
        if [ "$(cat "$STATE/skipped_sha" 2>/dev/null || true)" = "$SHA" ] \
            && [ -z "$(find "$STATE/skipped_sha" -mmin +15 2>/dev/null)" ]; then
            exit 0
        fi
        case "$(ci_state "$SHA")" in
            success) ;;
            pending) exit 0 ;; # 검사 진행 중 — 다음 차례에
            failure)
                log "건너뜀: $TAG 의 검사(CI)가 실패 — 고친 커밋이 올라오거나 검사가 통과하면 배포"
                printf '%s' "$SHA" > "$STATE/skipped_sha"
                exit 0 ;;
            *) exit 0 ;; # GitHub 에 물어보지 못함 — 다음 차례에
        esac
    fi

    log "배포 시작: $TAG  $(git -C "$SRC" log -1 --format=%s "$SHA")"
    git -C "$SRC" checkout -q --detach "$SHA"

    # 4) 이미지 빌드 — 실패하면 지금 떠 있는 것은 그대로
    BIMG=$(env_value BACKEND_IMAGE)
    FIMG=$(env_value FRONTEND_IMAGE)
    if ! { docker build -q -f "$SRC/deploy/backend.Dockerfile" -t "$BIMG:$TAG" "$SRC" \
        && docker build -q -f "$SRC/deploy/frontend.Dockerfile" -t "$FIMG:$TAG" "$SRC"; } > "$STATE/build.log" 2>&1; then
        log "실패: 이미지 빌드 — $STATE/build.log 참고. 지금 화면은 그대로"
        printf '%s' "$SHA" > "$STATE/skipped_sha"
        exit 1
    fi

    # 5) 배포 폴더 맞추고 교체
    PREV=$(tr -d ' \n' < "$DEPLOY/IMAGE_VERSION" 2>/dev/null || true)
    sync_deploy_files
    if ! cmp -s "$DEPLOY/nginx/it_jari.conf" /etc/nginx/snippets/it_jari.conf 2>/dev/null; then
        log "알림: nginx/it_jari.conf 가 서버에 설치된 것과 달라요 — 자동으로 바꾸지 않으니 직접 확인 (README '서버 nginx')"
    fi
    write_file "$DEPLOY/IMAGE_VERSION" "$TAG"
    if ITJARI_ALLOW_REMOTE_ENV=1 "$DEPLOY/scripts/start.sh" prod > "$STATE/start.log" 2>&1; then
        printf '%s' "$SHA" > "$STATE/deployed_sha"
        rm -f "$STATE/skipped_sha"
        log "배포 완료: $TAG (이전 ${PREV:-없음})"
        remember_tag "$TAG"
    else
        # 6) 되돌리기
        log "실패: $TAG 가 제대로 뜨지 않음 — $STATE/start.log 참고. ${PREV:-이전 버전 없음} 로 되돌림"
        printf '%s' "$SHA" > "$STATE/skipped_sha"
        if [ -n "$PREV" ]; then
            write_file "$DEPLOY/IMAGE_VERSION" "$PREV"
            if ITJARI_ALLOW_REMOTE_ENV=1 "$DEPLOY/scripts/start.sh" prod >> "$STATE/start.log" 2>&1; then
                log "되돌림 완료: $PREV"
            else
                log "되돌리기도 실패 — 직접 확인 필요: ./scripts/logs.sh prod"
            fi
        fi
        exit 1
    fi
}

log() { printf '%s %s\n' "$(date '+%F %T')" "$*" | tee -a "$STATE/log"; }

env_value() { grep -E "^$1=" "$ENV_FILE" | tail -1 | cut -d= -f2-; }

# 임시 파일에 쓰고 바꿔치기 — 도중에 끊겨도 반쪽 파일이 남지 않게
write_file() { printf '%s' "$2" > "$1.new" && mv "$1.new" "$1"; }

# GitHub 의 커밋 검사 결과: success | pending | failure | unknown  (공개 저장소라 인증 없이 묻는다)
ci_state() {
    slug=$(printf '%s' "$REPO_URL" | sed -e 's|^https://github.com/||' -e 's|\.git$||')
    python3 - "$slug" "$1" << 'PY' || echo unknown
import json, sys, urllib.request

slug, sha = sys.argv[1], sys.argv[2]
try:
    req = urllib.request.Request(
        f"https://api.github.com/repos/{slug}/commits/{sha}/check-runs?per_page=100",
        headers={"Accept": "application/vnd.github+json", "User-Agent": "itjari-autodeploy"},
    )
    runs = json.load(urllib.request.urlopen(req, timeout=20)).get("check_runs", [])
except Exception:
    print("unknown")
    sys.exit(0)

if not runs or any(r["status"] != "completed" for r in runs):
    print("pending")  # 아직 시작 전이거나 진행 중
elif all(r["conclusion"] in ("success", "skipped", "neutral") for r in runs):
    print("success")
else:
    print("failure")
PY
}

# 저장소의 deploy/ 에서 서버가 쓰는 파일만 배포 폴더로 (send_server.sh 가 보내는 것과 같은 묶음 — env 실파일은 제외)
sync_deploy_files() {
    for f in docker-compose.yml docker-compose.prod.yml README.md nginx/it_jari.conf env/prod.env.example; do
        mkdir -p "$(dirname "$DEPLOY/$f")"
        cp "$SRC/deploy/$f" "$DEPLOY/$f.new" && mv "$DEPLOY/$f.new" "$DEPLOY/$f"
    done
    for f in "$SRC"/deploy/scripts/*.sh; do
        t="$DEPLOY/scripts/$(basename "$f")"
        cp "$f" "$t.new" && chmod +x "$t.new" && mv "$t.new" "$t"
    done
    if [ -d "$SRC/deploy/systemd" ]; then
        mkdir -p "$DEPLOY/systemd"
        cp "$SRC"/deploy/systemd/* "$DEPLOY/systemd/"
    fi
}

# 되돌리기용 태그를 KEEP_TAGS 개만 남기고 오래된 이미지를 지운다
remember_tag() {
    { grep -vx "$1" "$STATE/tags" 2>/dev/null || true; echo "$1"; } > "$STATE/tags.new"
    mv "$STATE/tags.new" "$STATE/tags"
    total=$(wc -l < "$STATE/tags" | tr -d ' ')
    if [ "$total" -gt "$KEEP_TAGS" ]; then
        head -n "$((total - KEEP_TAGS))" "$STATE/tags" | while read -r old; do
            docker rmi -f "$(env_value BACKEND_IMAGE):$old" "$(env_value FRONTEND_IMAGE):$old" > /dev/null 2>&1 || true
        done
        tail -n "$KEEP_TAGS" "$STATE/tags" > "$STATE/tags.new" && mv "$STATE/tags.new" "$STATE/tags"
    fi
    docker image prune -f > /dev/null 2>&1 || true
}

status() {
    echo "지금 태그      : $(tr -d ' \n' < "$DEPLOY/IMAGE_VERSION" 2>/dev/null || echo 없음)"
    echo "올린 커밋      : $(cat "$STATE/deployed_sha" 2>/dev/null || echo '아직 없음 (자동 배포 전)')"
    if [ -e "$OFF" ]; then echo "자동 배포      : 멈춤 ($OFF)"; else echo "자동 배포      : 켜짐"; fi
    if systemctl cat itjari-autodeploy.timer > /dev/null 2>&1; then
        echo "타이머         : $(systemctl is-active itjari-autodeploy.timer 2>/dev/null || true)"
    else
        echo "타이머         : 설치 안 됨"
    fi
    if [ -f "$STATE/tags" ]; then tags=$(tr '\n' ' ' < "$STATE/tags"); else tags="(아직 없음)"; fi
    echo "남아 있는 태그 : $tags"
    echo "--- 마지막 기록"
    tail -n 10 "$STATE/log" 2>/dev/null || echo "(없음)"
}

# 파일을 끝까지 읽은 뒤에 시작한다 — 실행 중에 이 파일이 새 버전으로 바뀌어도 안전하게
main "$@"
