# 团团熊猫 24/7 自动部署

## Windows 本机自动恢复

当前项目也提供纯 JavaScript 本机守护模式：

```bash
npm run managed:install
npm run managed:start
npm run managed:status
```

它会在 Windows 用户登录后启动，并在机器人异常退出或健康端点失联时自动恢复。此模式免费，但电脑关机、休眠或断网时机器人仍会离线。下方云服务器方案用于真正独立于个人电脑的 24/7 运行。

这套方案适合商业级长期运行：

- 云服务器：Oracle Cloud Always Free VM 或任意 Ubuntu VPS
- 运行方式：Docker Compose
- 自动部署：GitHub Actions push 到 `main` 后自动部署
- 保活：Docker `restart: unless-stopped` + 健康检查

## 1. 准备云服务器

推荐 Oracle Cloud Always Free VM。创建 Ubuntu 22.04 / 24.04 实例后，SSH 登录服务器。

在服务器执行：

```bash
curl -fsSL https://raw.githubusercontent.com/YOUR_GITHUB/YOUR_REPO/main/scripts/server-bootstrap-ubuntu.sh -o bootstrap.sh
bash bootstrap.sh
```

如果你还没有上传到 GitHub，可以先把本地文件里的 `scripts/server-bootstrap-ubuntu.sh` 内容复制到服务器执行。

执行完后退出 SSH，再重新登录，让 Docker 权限生效。

## 2. 在服务器创建生产环境变量

服务器上执行：

```bash
sudo mkdir -p /opt/tuantuan-panda
sudo chown $USER:$USER /opt/tuantuan-panda
nano /opt/tuantuan-panda/.env
```

填入：

```bash
DISCORD_TOKEN=新的Discord机器人Token
CLIENT_ID=1481640516931031050
GUILD_ID=
DEFAULT_LANGUAGE=zh
PORT=3000

BOT_OWNER_IDS=你的Discord用户ID
PUBLIC_BASE_URL=https://你的域名或服务器IP:3000
SUPPORT_SERVER_URL=https://discord.gg/你的服务器

BILLING_WEBHOOK_SECRET=一个很长的随机密钥
STRIPE_SECRET_KEY=你的Stripe服务器密钥
STRIPE_WEBHOOK_SECRET=你的Stripe签名密钥
STRIPE_PRICE_STARTER=price_xxx
STRIPE_PRICE_BASIC=price_xxx
STRIPE_PRICE_PLUS=price_xxx
STRIPE_PRICE_PREMIUM=price_xxx
STRIPE_PRICE_CREATOR=price_xxx
STRIPE_PRICE_PRO=price_xxx
STRIPE_PRICE_COMMUNITY=price_xxx
STRIPE_PRICE_STUDENT=price_xxx
STRIPE_PRICE_BUSINESS=price_xxx
DATABASE_URL=
DATA_DIR=./data

STUDENT_VERIFY_CODE=改成你自己的学生验证码
ENTERPRISE_VERIFY_CODE=改成你自己的企业验证码
```

## 3. 推到 GitHub

本项目现在不是 git 仓库。你可以在 `D:\User\discord bot` 执行：

```bash
git init
git branch -M main
git add .
git commit -m "Initial Tuantuan Panda commercial bot"
git remote add origin https://github.com/YOUR_GITHUB/YOUR_REPO.git
git push -u origin main
```

不要提交 `.env`。项目已经有 `.gitignore` 忽略它。

## 4. 设置 GitHub Secrets

进入 GitHub 仓库：

`Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`

添加：

```text
VPS_HOST=你的服务器IP
VPS_USER=ubuntu
VPS_PORT=22
VPS_SSH_KEY=你的SSH私钥内容
DEPLOY_PATH=/opt/tuantuan-panda
```

`VPS_SSH_KEY` 是 GitHub Actions 用来登录服务器的私钥。对应公钥要在服务器 `~/.ssh/authorized_keys` 里。

## 5. 自动部署

之后每次 push 到 `main`：

```bash
git add .
git commit -m "Update Tuantuan Panda"
git push
```

GitHub Actions 会自动：

1. 安装依赖
2. 执行 `npm run check`
3. 打包项目
4. 上传到服务器
5. 执行 `docker compose -f docker-compose.prod.yml up -d --build`
6. 保持机器人 24/7 运行

## 6. 查看运行状态

服务器上：

```bash
cd /opt/tuantuan-panda
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f
```

健康检查：

```bash
curl http://localhost:3000/health
```

公开访问：

```text
http://你的服务器IP:3000
```

## 7. 手动部署备用方案

如果暂时不想用 GitHub Actions，可以在本地 Git Bash / WSL 里执行：

```bash
export VPS_HOST=你的服务器IP
export VPS_USER=ubuntu
export VPS_PORT=22
export DEPLOY_PATH=/opt/tuantuan-panda
bash scripts/deploy-vps.sh
```

## 8. 商业级上线前必须做

- 重置 Discord bot token，不要使用曾经发到聊天里的 token
- 打开 Discord Developer Portal 的 Server Members Intent 和 Message Content Intent
- 设置 `BILLING_WEBHOOK_SECRET`
- 为 Stripe Checkout 设置服务器密钥、webhook 签名密钥和九个循环 Price ID
- 使用域名和 HTTPS，建议 Cloudflare Tunnel / Caddy / Nginx
- JSON 存储只适合 MVP，正式售卖建议换 PostgreSQL
- Privacy / Terms 正式发布前请专业人士审阅
