#!/bin/sh
# 예시 데이터 (청년·관리자 계정 + 예시 사장님과 가상 가게 10곳 다시 맞추기). local 전용.
# 사장님과 가게 10곳은 DB 를 처음 만들 때 이미 들어가요 (server/migrations/001_init.sql 맨 아래).
#   ./scripts/seed.sh local
# DB 만 띄우고 npm 으로 개발할 때는 저장소 맨 위에서: npm run seed
set -eu
. "$(dirname "$0")/compose.sh"

resolve_env "${1:-}"
if [ "$ENV_NAME" != local ]; then
    echo "운영에는 예시 데이터를 넣지 않습니다." >&2
    exit 2
fi
# 컨테이너는 NODE_ENV=production 이라 --force 로 넘긴다 (local 컨테이너라서 괜찮다)
compose exec -T backend npm run --silent seed -- --force
