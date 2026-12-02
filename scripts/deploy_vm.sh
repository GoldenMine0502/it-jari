#!/usr/bin/env bash
# 잇자리 MVP를 Ubuntu/Debian VM에 올려 nginx로 띄워요. 다시 실행하면 최신 코드로 업데이트돼요.
#
# VM에 SSH로 들어가서:
#   curl -fsSL https://raw.githubusercontent.com/dmswl0103/it-jari/main/scripts/deploy_vm.sh | bash
# 다른 포트로 띄우려면:
#   curl -fsSL https://raw.githubusercontent.com/dmswl0103/it-jari/main/scripts/deploy_vm.sh | PORT=8080 bash
#
# 하는 일: git·nginx·Node 22 설치 → 저장소 받기 → npm run build → dist/를 nginx로 서비스 → 방화벽 열기
set -euo pipefail

REPO="${REPO:-https://github.com/dmswl0103/it-jari.git}"
PORT="${PORT:-80}"
APP_DIR="${APP_DIR:-$HOME/it-jari}"
WEB_ROOT="/var/www/it-jari"

say() { printf '\n\033[1;32m▶ %s\033[0m\n' "$*"; }

# 1) 필요한 프로그램
say "패키지 설치 (git, nginx, rsync, Node 22)"
sudo apt-get update -y
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y git nginx rsync curl ca-certificates
node_major=$(node -v 2>/dev/null | sed 's/^v//; s/\..*//' || echo 0)
if [ "${node_major:-0}" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
echo "node $(node -v), npm $(npm -v)"

# 2) 코드 받기 / 업데이트
say "코드 받기: $REPO"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  git clone "$REPO" "$APP_DIR"
fi

# 3) 빌드
say "빌드"
cd "$APP_DIR"
npm ci --no-audit --no-fund
npm run build

# 4) nginx로 서비스
say "nginx 설정 (포트 $PORT)"
sudo mkdir -p "$WEB_ROOT"
sudo rsync -a --delete dist/ "$WEB_ROOT/"

sudo tee /etc/nginx/sites-available/it-jari >/dev/null <<NGINX
server {
    listen $PORT;
    listen [::]:$PORT;
    server_name _;
    root $WEB_ROOT;
    index index.html;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    # 파일 이름에 해시가 붙은 빌드 결과물은 오래 캐시
    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
    # index.html은 늘 새로 받아서 업데이트가 바로 보이게
    location / {
        add_header Cache-Control "no-cache";
        try_files \$uri \$uri/ /index.html;
    }
}
NGINX
sudo ln -sf /etc/nginx/sites-available/it-jari /etc/nginx/sites-enabled/it-jari
# 80번에서 기본 페이지가 겹치지 않게
if [ "$PORT" = "80" ]; then sudo rm -f /etc/nginx/sites-enabled/default; fi
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

# 5) VM 안쪽 방화벽 열기 (클라우드 콘솔의 보안 규칙은 따로 열어야 해요)
say "방화벽 열기 (포트 $PORT)"
if command -v ufw >/dev/null && sudo ufw status | grep -q "Status: active"; then
  sudo ufw allow "$PORT/tcp"
fi
# Oracle Cloud 우분투 이미지처럼 iptables에 REJECT 규칙이 기본으로 있는 경우
if command -v iptables >/dev/null && sudo iptables -S INPUT | grep -q -- "-j REJECT"; then
  if ! sudo iptables -C INPUT -p tcp --dport "$PORT" -m state --state NEW -j ACCEPT 2>/dev/null; then
    sudo iptables -I INPUT 1 -p tcp --dport "$PORT" -m state --state NEW -j ACCEPT
  fi
  if command -v netfilter-persistent >/dev/null; then sudo netfilter-persistent save; fi
fi

# 6) 확인
say "확인"
code=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/")
public_ip=$(curl -s --max-time 5 https://api.ipify.org || echo "<VM 공인 IP>")
if [ "$code" = "200" ]; then
  echo "VM 안에서는 열려요 (HTTP $code)."
  suffix=$([ "$PORT" = "80" ] && echo "" || echo ":$PORT")
  echo "바깥 주소: http://$public_ip$suffix/"
  echo "밖에서 안 열리면 클라우드 콘솔의 보안 규칙(인바운드)에 TCP $PORT 을 추가하세요."
else
  echo "VM 안에서도 응답이 이상해요 (HTTP $code). 'sudo journalctl -u nginx' 를 확인하세요." >&2
  exit 1
fi
