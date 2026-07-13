#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/tuantuan-panda}"
APP_USER="${APP_USER:-$USER}"

sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg ufw

if ! command -v docker >/dev/null 2>&1; then
  sudo install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg |
    sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  sudo chmod a+r /etc/apt/keyrings/docker.gpg
  . /etc/os-release
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" |
    sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

sudo usermod -aG docker "$APP_USER"
sudo mkdir -p "$APP_DIR/data" "$APP_DIR/logs"
sudo chown -R "$APP_USER":"$APP_USER" "$APP_DIR"

sudo ufw allow OpenSSH
sudo ufw allow 3000/tcp
sudo ufw --force enable

echo "Server bootstrap complete."
echo "App directory: $APP_DIR"
echo "Log out and back in so the docker group permission takes effect."
