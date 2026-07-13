#!/usr/bin/env bash
set -euo pipefail

VPS_HOST="${VPS_HOST:?Set VPS_HOST}"
VPS_USER="${VPS_USER:?Set VPS_USER}"
VPS_PORT="${VPS_PORT:-22}"
DEPLOY_PATH="${DEPLOY_PATH:-/opt/tuantuan-panda}"

tar \
  --exclude='.git' \
  --exclude='.github' \
  --exclude='node_modules' \
  --exclude='data' \
  --exclude='logs' \
  --exclude='tmp' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='*.log' \
  -czf tuantuan-panda-release.tgz .

scp -P "$VPS_PORT" tuantuan-panda-release.tgz "$VPS_USER@$VPS_HOST:/tmp/tuantuan-panda-release.tgz"

ssh -p "$VPS_PORT" "$VPS_USER@$VPS_HOST" "DEPLOY_PATH='$DEPLOY_PATH' bash -s" <<'REMOTE'
set -euo pipefail
sudo mkdir -p "$DEPLOY_PATH"
sudo chown "$USER":"$USER" "$DEPLOY_PATH"
mkdir -p "$DEPLOY_PATH/data" "$DEPLOY_PATH/logs"
find "$DEPLOY_PATH" -mindepth 1 -maxdepth 1 \
  ! -name '.env' \
  ! -name 'data' \
  ! -name 'logs' \
  -exec rm -rf {} +
tar -xzf /tmp/tuantuan-panda-release.tgz -C "$DEPLOY_PATH"
cd "$DEPLOY_PATH"
if [ ! -f .env ]; then
  echo "Missing $DEPLOY_PATH/.env"
  exit 1
fi
docker compose -f docker-compose.prod.yml up -d --build
docker image prune -f
docker compose -f docker-compose.prod.yml ps
REMOTE

rm -f tuantuan-panda-release.tgz
