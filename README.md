# 团团熊猫 Discord 机器人

团团熊猫是一个可爱、温柔、多语言的 Discord.js v14 机器人，项目位置：

`D:\User\discord bot`

## 已完成内容

- 12 种语言：English、华语、Bahasa Melayu、Indonesian、Thai、Japanese、Korean、Spanish、French、German、Arabic、Hindi
- 11 个方案：Free、Starter、Basic、Plus、Premium、Creator、Pro、Community、Student、Business、Enterprise
- 每个付费方案都有 1–5 级会员成长，影响 XP、每日奖励与等级卡效果
- 免费版和付费版功能分层
- 服务器级订阅，适合商业售卖服务器套餐
- 审计日志，记录关键管理和套餐变更动作
- 命令限流，减少刷指令导致的滥用
- Student 和 Enterprise 需要验证
- Student / Enterprise 持久化申请、状态查询与人工审批
- 用户数据 JSON 导出、永久删除与审计匿名化
- 漂亮的 Discord embed 回复风格
- 华语、English、Bahasa Melayu 三语商业官网与多页面控制中心
- 网页服务、健康检查、邀请链接跳转
- Docker、PM2、Procfile 部署文件

## 版本功能

- Free / Starter / Basic：核心指令、等级、排行榜、投票、笔记、翻译与提醒
- Plus / Premium：音乐、等级卡定制、身份组奖励、管理、欢迎、工单与抽奖
- Creator / Pro / Community：社交提醒、定时内容、AI、自动化、分析、经济、防突袭与多服务器控制
- Student：验证学生可使用折扣 Premium、AI、分析与学习工具
- Business / Enterprise：团队控制台、审计、API、白标、全部模块与自定义额度

## 主要指令

- `/help` 打开团团熊猫的温柔指令菜单
- `/language` 设置回复语言
- `/plans` 查看十一个方案
- `/myplan` 查看自己的版本
- `/membership` 查看会员等级、点数、倍率与下一个奖励
- `/dashboard` 打开服务器控制中心
- `/upgrade` 切换或申请版本
- `/verify` 验证学生版或企业版
- `/verification apply/status/inspect/review` 提交与审核 Student / Enterprise 申请
- `/data export/delete` 导出或删除个人数据
- `/feature` 检查功能是否解锁
- `/subscription` 查看服务器订阅状态
- `/ping` 查看延迟
- `/botinfo` 查看机器人信息
- `/serverinfo` 查看服务器信息
- `/userinfo` 查看用户信息
- `/avatar` 查看头像
- `/choose` 随机选择
- `/poll` 创建投票
- `/announce` 发送漂亮公告卡片
- `/fun coinflip` 抛硬币
- `/fun roll` 掷骰子
- `/fun 8ball` 问团团熊猫一个问题
- `/game rps/number/card` 石头剪刀布、猜数字和随机抽牌
- `/rank` 生成带头像、等级、XP、排名和套餐徽章的熊猫图片卡
- `/daily` 领取每日 XP 和连续签到奖励
- `/leaderboard` Starter+ 服务器等级排行榜
- `/profile view/bio/color/theme/reset` Plus+ 等级卡定制
- `/music play/queue/nowplaying/skip/pause/resume/stop/leave` Plus+ 音乐播放器
- `/note add/list/delete` 私人笔记
- `/remind create/list` 温柔提醒
- `/mod clear/warn/warnings/clearwarnings/timeout/slowmode` 管理工具
- `/ticket create/close` 工单
- `/welcome set/test` 欢迎消息
- `/giveaway start` 抽奖
- `/audit recent` 查看服务器审计日志
- `/admin-set-plan` 管理员手动修改用户版本
- `/admin-set-server-plan` 管理员手动修改服务器套餐

## 本地启动

安装依赖：

```bash
npm install
```

先跑启动体检：

```bash
npm run doctor
```

复制 `.env.example` 成 `.env`，然后填入：

```bash
DISCORD_TOKEN=你的新机器人 token
CLIENT_ID=1481640516931031050
DISCORD_CLIENT_SECRET=你重置后的新OAuth_Client_Secret
GUILD_ID=你的测试服务器 id
DEFAULT_LANGUAGE=zh
PORT=3000
BOT_OWNER_IDS=你的 Discord 用户 ID
PUBLIC_BASE_URL=https://你的域名
SUPPORT_SERVER_URL=https://discord.gg/你的邀请
```

在 Discord Developer Portal 的 OAuth2 Redirects 添加：

```text
本机：http://localhost:3000/auth/discord/callback
生产：https://你的域名/auth/discord/callback
```

控制中心使用 OAuth2 Authorization Code、`identify guilds` scopes、服务器端 8 小时会话和 CSRF 防护。OAuth access token 只用于登录时读取身份和可管理服务器，随后不会保存。

注册 slash commands：

```bash
npm run deploy
```

启动完整机器人和网页：

```bash
npm start
```

如果只是想确认官网能打开，不需要 Discord token：

```bash
npm run web
```

只预览网页：

```bash
npm run web
```

网页地址：

```bash
http://localhost:3000
```

如果出现 `EADDRINUSE`，表示 `3000` 端口已经有服务在跑。可以先关掉旧的 node 进程，或换端口：

```bash
$env:PORT=3001
npm run web
```

## 自动化与安全管理

- Pro 可建立 5 个工作流，Community 15 个，Business 40 个，Enterprise 200 个。
- 当前触发器包括“成员加入”和“达到等级”，动作包括“发送消息”和“添加身份组”。
- 工作流支持创建、编辑、启用、停用、删除，并记录成功次数、失败次数和最后执行状态。
- Premium 起可启用反刷屏、重复消息、大量提及和 Discord 邀请链接保护。
- Community 起可启用防突袭保护；20 秒内出现异常入群潮时，新成员会暂时隔离 10 分钟并写入审计日志。
- 控制中心的自动化 API 使用 OAuth 会话、服务器管理权限、CSRF 校验、严格字段白名单和服务端方案限额。

## Windows 无人值守运行

项目内置纯 JavaScript 守护进程，不依赖 PM2。它会维持单实例运行、每 15 秒检查健康状态、在进程崩溃后指数退避重启，并把运行状态写入 `logs/supervisor-state.json`。

```bash
npm run managed:start
npm run managed:status
npm run managed:restart
npm run managed:stop
```

安装当前 Windows 用户登录自启动：

```bash
npm run managed:install
```

自启动文件不会包含 Discord Token 或 Client Secret，只保存 Node 与项目路径。`app.log`、机器人输出和守护日志会在达到 10MB 时轮替，最多保留 5 份。电脑关机时任何本地方案都无法继续在线；真正跨关机的 24/7 运行仍需使用下方的 Docker 云服务器部署。

## 24/7 部署

自动部署看 `AUTO_DEPLOY_24_7.md`。最推荐 Oracle Cloud Always Free VM / Ubuntu VPS + Docker Compose + GitHub Actions。

服务器上手动启动生产版：

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

## 商业化下一步

- 把 `data/*.json` 换成 PostgreSQL、MySQL 或 MongoDB
- 将 Stripe Checkout 从测试模式切换到正式商户账号，并完成退款、税务与客服流程
- 把单机 OAuth 会话迁移到 Redis，以支持多实例水平扩展
- 正式发布前，请专业人士审阅 Privacy 和 Terms 页面

## Student / Enterprise 审核

申请人提交资料并查看状态：

```text
/verification apply tier:student reference:学校或机构参考资料
/verification status
```

商业管理员审核：

```text
/verification inspect request_id:申请编号
/verification review request_id:申请编号 decision:approve note:审核备注
```

商业管理员包括 Discord Developer Portal 中的应用所有者、团队成员，以及 `.env` 的 `BOT_OWNER_IDS`。生产环境中的普通服务器管理员不能手动开启付费套餐。

用户可以通过 `/data export` 获取私人 JSON 副本，并通过 `/data delete confirmation:DELETE` 删除个人功能数据。安全审计记录会匿名化保留。

## 等级与付费权益

每个服务器拥有独立 XP。普通聊天每 60 秒最多获得一次经验，升级时机器人会自动生成图片卡：

- Free `1x`、Starter `1.05x`、Basic `1.1x`、Plus `1.2x`
- Premium `1.35x`、Creator `1.45x`、Pro `1.55x`、Community `1.65x`
- Student `1.3x`、Business `1.8x`、Enterprise `2x`

付费方案内部另有 Seed、Sprout、Bloom、Crown、Legend 五级会员成长。会员等级会在套餐基础倍率上叠加聊天 XP 与每日奖励，并改变等级卡徽章和闪光效果。

多页面网站入口：`/dashboard`、`/features`、`/pricing`、`/commands`。控制中心还包括等级、模块、自动化、安全管理和欢迎设置页面。

原创等级背景位于 `public/assets/rank-card-garden-v1.png`，官网示例卡由正式渲染器生成到 `public/assets/rank-card-sample-v1.png`。

当前 JSON 存储已使用原子替换、`.bak` 回退和独立测试目录，适合 MVP 与小规模试运营。付款入口支持 Stripe 托管结账、原始请求签名验证、事件去重、订阅状态和到期停权，也保留通用 HMAC provider adapter。

## Stripe 托管结账

价格页已经连接服务器端 Stripe Checkout。先在 Stripe 创建九个按月循环 Price，再在本机 `.env` 配置：

```text
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_STARTER=price_...
STRIPE_PRICE_BASIC=price_...
STRIPE_PRICE_PLUS=price_...
STRIPE_PRICE_PREMIUM=price_...
STRIPE_PRICE_CREATOR=price_...
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_COMMUNITY=price_...
STRIPE_PRICE_STUDENT=price_...
STRIPE_PRICE_BUSINESS=price_...
```

Stripe webhook endpoint：

```text
POST https://你的域名/api/billing/stripe-webhook
```

订阅事件至少选择 `checkout.session.completed`、`checkout.session.async_payment_succeeded`、`checkout.session.async_payment_failed`、`checkout.session.expired`、`customer.subscription.created`、`customer.subscription.updated` 和 `customer.subscription.deleted`。Student 只有验证通过后才能结账；Enterprise 保持人工报价和审核，不开放自助付款。

密钥和 Price ID 只放在服务器 `.env`，不要放进 `public/`、GitHub 或聊天内容。未完整配置 secret、webhook secret 和对应 Price 时，网页会安全禁用该方案的付款按钮。

## 支付 webhook

完整 bot 启动后会开放：

```bash
POST /api/billing/webhook
```

请求 body 示例：

```json
{
  "id": "evt_唯一付款事件ID",
  "guildId": "Discord服务器ID",
  "plan": "premium",
  "membershipLevel": 3,
  "status": "active",
  "provider": "stripe",
  "customerId": "cus_xxx",
  "expiresAt": "2030-01-01T00:00:00.000Z"
}
```

可用状态：`active`、`trialing`、`paused`、`past_due`、`canceled`、`expired`。相同事件 ID 只处理一次，过期的 `active` 或 `trialing` 事件会自动转为 `expired`。

签名方式：

```text
x-tuantuan-timestamp: 当前 Unix 秒
x-tuantuan-signature: HMAC_SHA256("timestamp.raw_body", BILLING_WEBHOOK_SECRET)
```

带时间戳的请求只有五分钟有效。为兼容旧测试工具，无时间戳时仍支持原来的 raw body 签名；生产支付适配器应始终发送时间戳。

本地生成测试签名：

```bash
npm run billing:sign -- Discord服务器ID premium 30
```

最后的 `30` 代表测试订阅有效天数。

## 重要提醒

如果 Discord bot token 曾经被发到聊天里，请去 Discord Developer Portal 重置 token，再把新的 token 放进 `.env`。
