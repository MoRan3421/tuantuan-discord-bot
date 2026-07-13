# 免费 24/7 部署建议

新的自动部署流程请优先看 `AUTO_DEPLOY_24_7.md`。

## 最推荐：Oracle Cloud Always Free VM

Oracle Cloud Always Free 提供可长期运行的免费 VM。Discord bot 最适合这种 VM，因为它需要一直保持 WebSocket 连接。

基本步骤：

1. 注册 Oracle Cloud Free Tier。
2. 创建 Always Free Compute VM，Ubuntu 22.04 或 24.04 都可以。
3. SSH 进入 VM。
4. 安装 Node.js 20、Git、PM2。
5. 把本项目上传到 VM。
6. 设置 `.env`。
7. 运行：

```bash
npm ci --omit=dev
npm run doctor
npm run deploy
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

`.env` 至少需要：

```bash
DISCORD_TOKEN=新的 Discord bot token
CLIENT_ID=1481640516931031050
DEFAULT_LANGUAGE=zh
PORT=3000
BILLING_WEBHOOK_SECRET=一个很长的随机密钥
```

Discord Developer Portal 里建议打开：

- Server Members Intent，用于欢迎消息
- Message Content Intent，用于被提及时自动识别语言回复

常用 PM2 指令：

```bash
pm2 logs discord-bot
pm2 restart discord-bot
pm2 status
```

## 也可以试：Koyeb Free Instance

Koyeb 有 free instance，可以部署 Node.js Web Service。这个项目已经支持 `PORT` 健康检查，所以可以作为 Web Service 跑。

环境变量需要设置：

```bash
DISCORD_TOKEN=新的 Discord bot token
CLIENT_ID=1481640516931031050
DEFAULT_LANGUAGE=zh
STUDENT_VERIFY_CODE=你自己的学生版验证码
ENTERPRISE_VERIFY_CODE=你自己的企业版验证码
PORT=8000
```

启动命令：

```bash
npm start
```

网页会跟机器人一起运行，健康检查地址是：

```bash
/health
```

邀请跳转地址是：

```bash
/invite
```

## 不建议当 24/7 免费方案

- Render 免费 Web Service 会因为空闲而休眠。
- Replit 免费方案通常不适合稳定 24/7 长跑 bot。
- 本机运行虽然简单，但电脑关机或断网 bot 就会离线。
