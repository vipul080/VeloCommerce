#!/usr/bin/env bash
# Builds VeloCommerce locally and deploys it to a server over SSH. Run from Git Bash:
#
#   deploy/deploy.sh ubuntu@<vm-ip> <path-to-ssh-key> <site-address>
#
# <site-address> is your domain (e.g. velocommerce.duckdns.org) for HTTPS, or :80 for plain HTTP.
# The backend jar and the React app are built on this machine, so the server only runs
# ready-made files (a 1 GB VM can't compile them). Secrets are generated on the server on
# the first deploy and stay in ~/velocommerce/.env there.
set -euo pipefail

if [ $# -ne 3 ]; then
  echo "Usage: $0 <user@host> <ssh-key> <site-address>" >&2
  exit 1
fi

TARGET=$1
KEY=$2
SITE=$3
SSH_OPTS=(-i "$KEY" -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30 -o ServerAliveCountMax=10)

cd "$(git rev-parse --show-toplevel)"
BUILD=deploy/build
rm -rf "$BUILD" && mkdir -p "$BUILD"

echo "==> Building backend jar"
./mvnw -q -DskipTests package
cp "$(ls target/*.jar | grep -v plain | head -1)" "$BUILD/app.jar"

echo "==> Building frontend"
(cd frontend && npm ci --silent && VITE_DEMO_LOGIN=true npm run build --silent)
cp -r frontend/dist "$BUILD/dist"

echo "==> Packing"
ARCHIVE=$(mktemp)
tar -czf "$ARCHIVE" -C deploy docker-compose.yml Caddyfile backend.Dockerfile web.Dockerfile server-setup.sh build

echo "==> Uploading to $TARGET"
scp "${SSH_OPTS[@]}" -q "$ARCHIVE" "$TARGET:/tmp/velocommerce.tar.gz"
rm -f "$ARCHIVE"

echo "==> Starting on the server"
ssh "${SSH_OPTS[@]}" "$TARGET" SITE="$SITE" bash -s <<'REMOTE'
set -euo pipefail
APP=~/velocommerce

# Keep the server's secrets across deploys, replace everything else.
mkdir -p "$APP"
[ -f "$APP/.env" ] && cp "$APP/.env" /tmp/velocommerce.env
find "$APP" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
tar -xzf /tmp/velocommerce.tar.gz -C "$APP"
rm /tmp/velocommerce.tar.gz
[ -f /tmp/velocommerce.env ] && mv /tmp/velocommerce.env "$APP/.env"

# Files packed on Windows may have CRLF line endings.
sed -i 's/\r$//' "$APP/server-setup.sh" "$APP/Caddyfile"

bash "$APP/server-setup.sh"

cd "$APP"
if [ ! -f .env ]; then
  echo "==> Generating secrets in $APP/.env"
  umask 077
  cat > .env <<EOF
SITE_ADDRESS=$SITE
DB_USERNAME=velo
DB_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 48)
JWT_EXPIRATION=604800000
DEMO_MODE=true
EOF
else
  sed -i "s|^SITE_ADDRESS=.*|SITE_ADDRESS=$SITE|" .env
fi

sudo docker compose up -d --build --remove-orphans
sudo docker image prune -f >/dev/null
sudo docker compose ps
REMOTE

rm -rf "$BUILD"
echo "==> Done. Open: $( [ "$SITE" = ":80" ] && echo "http://${TARGET#*@}" || echo "https://$SITE" )"
