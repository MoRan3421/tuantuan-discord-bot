const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "zh", name: "Chinese / 华语" },
  { code: "ms", name: "Bahasa Melayu" },
  { code: "id", name: "Indonesian / Bahasa Indonesia" },
  { code: "th", name: "Thai / ไทย" },
  { code: "ja", name: "Japanese / 日本語" },
  { code: "ko", name: "Korean / 한국어" },
  { code: "es", name: "Spanish / Español" },
  { code: "fr", name: "French / Français" },
  { code: "de", name: "German / Deutsch" },
  { code: "ar", name: "Arabic / العربية" },
  { code: "hi", name: "Hindi / हिन्दी" }
];

const basePlans = {
  free: "Free - basic commands, multilingual replies, 25 messages/day, 1 server.",
  starter:
    "Starter - leaderboards, polls and notes for small communities, 100 messages/day, 2 servers.",
  basic:
    "Basic - translation, reminders and server tools, 250 messages/day, 3 servers.",
  plus:
    "Plus - music, custom rank cards, role rewards and announcements, 500 messages/day, 5 servers.",
  premium:
    "Premium - moderation, welcome, tickets, giveaways and custom commands, 1000 messages/day, 10 servers.",
  creator:
    "Creator - social alerts, scheduled content, branding and voice tools for creators.",
  pro:
    "Pro - AI chat, automations, analytics and community economy tools.",
  community:
    "Community - reaction roles, forms, anti-raid and multi-server control.",
  student:
    "Student - verified discounted Premium access with AI and study tools.",
  business:
    "Business - team dashboard, audit logs, API access and priority support.",
  enterprise:
    "Enterprise - verified organization access with white label, every module and custom limits."
};

const basePlanNames = {
  free: "Free",
  starter: "Starter",
  basic: "Basic",
  plus: "Plus",
  premium: "Premium",
  creator: "Creator",
  pro: "Pro",
  community: "Community",
  student: "Student",
  business: "Business",
  enterprise: "Enterprise"
};

const baseStatuses = {
  none: "none",
  pending: "pending",
  verified: "verified"
};

const baseFeatures = {
  basicCommands: "basic commands",
  triLanguageReplies: "multilingual replies",
  infoTools: "info tools",
  funTools: "fun tools",
  miniGames: "mini games",
  leveling: "levels and rank cards",
  leaderboards: "server leaderboards",
  profileCustomization: "custom profile cards",
  music: "music player",
  polls: "polls",
  notes: "notes",
  reminders: "reminders",
  serverTools: "server tools",
  translation: "translation",
  moderation: "moderation",
  aiChat: "AI chat",
  automations: "automations",
  welcome: "welcome messages",
  tickets: "tickets",
  giveaways: "giveaways",
  customAnnouncements: "custom announcements",
  customBranding: "custom branding",
  studentTools: "student tools",
  teamDashboard: "team dashboard",
  auditLogs: "audit logs",
  prioritySupport: "priority support",
  reactionRoles: "reaction roles",
  socialAlerts: "social alerts",
  economy: "community economy",
  analytics: "analytics",
  scheduledMessages: "scheduled messages",
  roleRewards: "level role rewards",
  voiceTools: "voice tools",
  forms: "forms",
  antiRaid: "anti-raid protection",
  apiAccess: "API access",
  whiteLabel: "white label",
  multiServerControl: "multi-server control",
  customCommands: "custom commands"
};

const en = {
  languageName: "English",
  brandName: "Tuantuan Panda",
  brandTagline: "A gentle multilingual helper for your server.",
  brandFooter: "Tuantuan Panda is here softly.",
  helpTitle: "Bot commands",
  helpIntro:
    "I am Tuantuan Panda. Pick a command below and I will help gently.",
  helpPlansField: "Plans and access",
  helpToolsField: "Cute useful tools",
  helpAdminField: "Admin tools",
  helpBody:
    "Use `/language`, `/plans`, `/myplan`, `/upgrade`, `/verify`, `/feature`, `/ping`, `/botinfo`, `/serverinfo`, `/userinfo`, `/avatar`, `/poll`, `/choose`, `/announce`, and `/admin-set-plan`.",
  successTitle: "Done gently",
  noticeTitle: "Soft notice",
  lockedTitle: "Not unlocked yet",
  funTitle: "Tiny fun",
  gameTitle: "Mini game",
  musicTitle: "Music",
  rankTitle: "Level card",
  leaderboardTitle: "Server leaderboard",
  dailyTitle: "Daily XP",
  profileTitle: "Profile card",
  noteTitle: "Soft notes",
  remindTitle: "Gentle reminder",
  modTitle: "Moderation",
  ticketTitle: "Support ticket",
  welcomeTitle: "Welcome setup",
  giveawayTitle: "Giveaway",
  subscriptionTitle: "Subscription",
  membershipTitle: "Membership journey",
  dashboardTitle: "Server control center",
  auditTitle: "Audit log",
  languageTitle: "Language updated",
  upgradeTitle: "Version updated",
  verifyTitle: "Verification",
  verificationApplicationTitle: "Verification application",
  dataTitle: "Your data",
  featureTitle: "Feature check",
  choiceTitle: "Tiny decision",
  announceTitle: "Announcement",
  languageUpdated: "Your language is now English.",
  plansTitle: "Available versions",
  myPlanTitle: "Your version",
  currentPlan: "Current version: {plan}",
  currentServerPlan: "Server version: {plan}",
  membershipSummary:
    "Effective plan: **{plan}**\nMembership: **Level {level} · {name}**\nPoints: **{points}**\nXP multiplier: **{multiplier}x**",
  membershipNext:
    "Next: **Level {level} · {name}** at {target} points ({remaining} remaining). Reward: {reward}",
  membershipMax: "Maximum membership level reached. Reward: {reward}",
  dashboardLink: "Open the secure Tuantuan Panda control center: {url}",
  verificationStatus: "Verification: {status}",
  limits: "Limits: {messages} messages/day, {servers} server(s).",
  upgraded:
    "Your version is now {plan}. Paid billing can be connected through a payment webhook later.",
  paymentRequired:
    "Your request for {plan} was saved, but paid access is not active yet. Complete the server subscription or contact support.",
  verificationQueued:
    "{plan} selected. Verification is required before the locked features open.",
  verified: "{plan} verification passed. Features are now unlocked.",
  invalidVerification: "That verification code is not valid for {plan}.",
  noVerificationRequired: "{plan} does not require verification.",
  verificationRequestCreated:
    "Application `{id}` was submitted for {plan}. A commercial administrator must review it before access is unlocked.",
  verificationAlreadyPending:
    "You already have a pending application: `{id}`. Please wait for a review.",
  verificationNoRequest: "You do not have a verification application yet.",
  verificationStatusMessage:
    "Application `{id}` for {plan}\nStatus: **{status}**\nSubmitted: {submitted}\nReview note: {note}",
  verificationInspectMessage:
    "Application `{id}`\nApplicant: <@{userId}> (`{userId}`)\nPlan: {plan}\nStatus: **{status}**\nSubmitted: {submitted}\nReference: {reference}",
  verificationReviewed:
    "Application `{id}` is now **{status}**. The applicant's access has been updated.",
  verificationRequestMissing:
    "That application does not exist or has already been reviewed.",
  commercialAdminOnly:
    "Only a configured commercial administrator can use this action.",
  dataExportReady:
    "Your private data export is attached. Keep it somewhere safe.",
  dataDeleteConfirmation: "Type `DELETE` exactly to confirm permanent deletion.",
  dataDeleted:
    "Your stored profile, notes, reminders, warnings, and verification applications were deleted. Security logs may be retained in anonymized form.",
  dataExportTooLarge: "Your export is too large for Discord. Please contact support.",
  leaderboardEmpty: "Nobody has earned server XP yet.",
  dailyClaimed:
    "You received **{xp} XP** with a **{streak}-day streak**. Plan multiplier: **{multiplier}x**.",
  dailyAlreadyClaimed:
    "Today's XP is already claimed. Come back after the next UTC reset.",
  profileUpdated: "Your profile card customization has been updated.",
  profileInvalidColor: "Use a six-digit hex color such as `#f3a9b8`.",
  profileEnterpriseTheme: "The golden theme is reserved for Enterprise access.",
  levelUpMessage: "{user} reached **Level {level}**.",
  featureAllowed: "Allowed: your {plan} version can use {feature}.",
  featureDenied:
    "Locked: your {plan} version cannot use {feature} yet, or verification is still pending.",
  commandLocked:
    "This command needs {feature}. Your current version is {plan}.",
  moduleDisabled:
    "The {feature} module is disabled for this server. A server manager can enable it in `/dashboard`.",
  autoModerationNotice:
    "{user}, I gently removed that message because it triggered {reason} protection.",
  antiRaidActivated:
    "Tuantuan Panda anti-raid protection is active after {count} rapid joins. New arrivals are being held for review.",
  coinFlipReply: "The coin landed on {side}.",
  diceReply: "Rolled {count}d{sides}: {rolls}. Total: {total}.",
  eightBallReply: "Tuantuan Panda says: {answer}",
  noteAdded: "I saved that note for you.",
  noteListEmpty: "You do not have saved notes yet.",
  noteDeleted: "Note #{number} has been removed.",
  noteMissing: "I could not find note #{number}.",
  reminderCreated: "I will remind you in {minutes} minute(s): {message}",
  reminderListEmpty: "You do not have active reminders.",
  reminderDue: "{user}, gentle reminder: {message}",
  clearedMessages: "Cleared {count} message(s).",
  warnedUser: "{user} has been warned. Reason: {reason}",
  warningsEmpty: "{user} has no warnings.",
  warningsCleared: "Warnings for {user} have been cleared.",
  timeoutUser: "{user} has been timed out for {minutes} minute(s).",
  slowmodeSet: "Slowmode is now {seconds} second(s).",
  ticketCreated: "Ticket created: {channel}",
  ticketClosed: "This ticket is closing now.",
  welcomeSaved: "Welcome message saved for {channel}.",
  welcomePreview: "Welcome preview for {user}: {message}",
  giveawayStarted: "Giveaway started for {prize}. Ends in {minutes} minute(s).",
  giveawayEnded: "Giveaway ended. Winner(s): {winners}",
  giveawayNoEntries: "Giveaway ended, but nobody joined.",
  invalidNumber: "Please use a valid number.",
  missingPermission: "I do not have enough permission to do that yet.",
  rateLimited: "Please wait a moment before using another command.",
  serverPlanUpdated: "Server version is now {plan}. Status: {status}.",
  auditEmpty: "No audit events yet.",
  adminOnly: "Only server managers can use this command.",
  adminPlanUpdated: "{user} is now on {plan}. Verification: {status}.",
  mentionReply:
    "Hi. I support many languages. Use `/help` to see what I can do.",
  unknownCommand: "I do not know that command yet.",
  pingReply: "Pong. WebSocket latency: {latency}ms.",
  botInfoTitle: "Bot information",
  serverInfoTitle: "Server information",
  userInfoTitle: "User information",
  avatarTitle: "{user}'s avatar",
  choiceReply: "I choose: {choice}",
  pollTitle: "Poll",
  pollFooter: "Vote with the reactions below.",
  announceSent: "Announcement sent.",
  noGuild: "This command can only be used inside a server.",
  createdAt: "Created",
  joinedAt: "Joined",
  owner: "Owner",
  members: "Members",
  channels: "Channels",
  roles: "Roles",
  uptime: "Uptime",
  requestStatuses: {
    approved: "approved",
    pending: "pending",
    rejected: "rejected"
  },
  plans: basePlans,
  planNames: basePlanNames,
  statuses: baseStatuses,
  features: baseFeatures
};

const dictionaries = {
  en,
  zh: {
    ...en,
    languageName: "Chinese",
    autoModerationNotice: "{user}，这条消息触发了 {reason} 保护，团团熊猫已经温柔地移除它。",
    antiRaidActivated: "团团熊猫检测到 20 秒内有 {count} 位成员快速加入，防突袭保护已启动，新成员会暂时等待审核。",
    brandName: "团团熊猫",
    brandTagline: "温柔陪伴服务器的多语言小助手。",
    brandFooter: "团团熊猫轻轻陪着你。",
    helpTitle: "机器人指令",
    helpIntro: "我是团团熊猫。选择下面的指令，我会温柔地帮你处理。",
    helpPlansField: "版本与权限",
    helpToolsField: "可爱实用工具",
    helpAdminField: "管理员工具",
    helpBody:
      "你可以使用 `/language`、`/plans`、`/myplan`、`/upgrade`、`/verify`、`/feature`、`/ping`、`/botinfo`、`/serverinfo`、`/userinfo`、`/avatar`、`/poll`、`/choose`、`/announce` 和 `/admin-set-plan`。",
    successTitle: "团团熊猫做好啦",
    noticeTitle: "团团熊猫提醒你",
    lockedTitle: "这个还没有解锁",
    funTitle: "团团熊猫的小乐趣",
    rankTitle: "等级图片卡",
    leaderboardTitle: "服务器等级榜",
    dailyTitle: "每日经验",
    profileTitle: "个人等级卡",
    noteTitle: "温柔笔记",
    remindTitle: "温柔提醒",
    modTitle: "管理工具",
    ticketTitle: "客服工单",
    welcomeTitle: "欢迎设置",
    giveawayTitle: "抽奖",
    subscriptionTitle: "订阅状态",
    auditTitle: "审计日志",
    languageTitle: "语言已更新",
    upgradeTitle: "版本已更新",
    verifyTitle: "验证结果",
    verificationApplicationTitle: "身份验证申请",
    dataTitle: "你的数据",
    featureTitle: "功能检查",
    choiceTitle: "团团熊猫的小选择",
    announceTitle: "温柔公告",
    languageUpdated: "你的语言已切换成华语。",
    plansTitle: "可用版本",
    myPlanTitle: "你的版本",
    currentPlan: "当前版本：{plan}",
    currentServerPlan: "服务器版本：{plan}",
    membershipTitle: "会员成长",
    dashboardTitle: "服务器控制中心",
    membershipSummary:
      "生效套餐：**{plan}**\n会员等级：**{level} 级 · {name}**\n成长点数：**{points}**\nXP 倍率：**{multiplier}x**",
    membershipNext:
      "下一级：**{level} 级 · {name}**，需要 {target} 点（还差 {remaining}）。奖励：{reward}",
    membershipMax: "已经达到最高会员等级。当前奖励：{reward}",
    dashboardLink: "打开团团熊猫服务器控制中心：{url}",
    verificationStatus: "验证状态：{status}",
    limits: "限制：每天 {messages} 条消息，{servers} 个服务器。",
    upgraded: "你的版本已变成 {plan}。之后可以通过付款 webhook 接入真实付费系统。",
    paymentRequired:
      "已记录你对 {plan} 的申请，但付费权限尚未开启。请完成服务器订阅或联系支持人员。",
    verificationQueued: "已选择 {plan}。完成验证后才会解锁受限功能。",
    verified: "{plan} 验证成功，功能已解锁。",
    invalidVerification: "{plan} 的验证码不正确。",
    noVerificationRequired: "{plan} 不需要验证。",
    verificationRequestCreated:
      "已提交 {plan} 申请 `{id}`。商业管理员审核通过后才会解锁权限。",
    verificationAlreadyPending: "你已经有一份待审核申请：`{id}`，请等待审核。",
    verificationNoRequest: "你还没有提交身份验证申请。",
    verificationStatusMessage:
      "申请 `{id}`：{plan}\n状态：**{status}**\n提交时间：{submitted}\n审核备注：{note}",
    verificationInspectMessage:
      "申请 `{id}`\n申请人：<@{userId}>（`{userId}`）\n版本：{plan}\n状态：**{status}**\n提交时间：{submitted}\n验证资料：{reference}",
    verificationReviewed: "申请 `{id}` 已变更为 **{status}**，申请人的权限已经同步。",
    verificationRequestMissing: "找不到这份申请，或它已经审核完成。",
    commercialAdminOnly: "只有已配置的商业管理员可以执行这个操作。",
    dataExportReady: "你的私人数据导出已附在消息中，请妥善保管。",
    dataDeleteConfirmation: "请输入完全一致的 `DELETE` 才能永久删除。",
    dataDeleted:
      "你的个人设置、笔记、提醒、警告和验证申请已经删除。安全日志可能会以匿名形式保留。",
    dataExportTooLarge: "你的数据导出超过 Discord 文件限制，请联系支持人员。",
    leaderboardEmpty: "这个服务器还没有成员获得经验。",
    dailyClaimed: "你获得了 **{xp} XP**，连续签到 **{streak} 天**。套餐倍率：**{multiplier}x**。",
    dailyAlreadyClaimed: "今天的经验已经领取，请在下一个 UTC 日期再回来。",
    profileUpdated: "你的个人等级卡已经更新。",
    profileInvalidColor: "请输入六位十六进制颜色，例如 `#f3a9b8`。",
    profileEnterpriseTheme: "金色企业主题只提供给 Enterprise 版本。",
    levelUpMessage: "{user} 升到了 **{level} 级**。",
    featureAllowed: "可以使用：你的 {plan} 版本可以使用 {feature}。",
    featureDenied: "暂时不能使用：你的 {plan} 版本还不能使用 {feature}，或验证尚未完成。",
    commandLocked: "这个指令需要 {feature}。你当前的版本是 {plan}。",
    moduleDisabled: "这个服务器已关闭 {feature} 模块。服务器管理员可以在 `/dashboard` 开启。",
    coinFlipReply: "硬币落在了：{side}。",
    diceReply: "掷出 {count}d{sides}：{rolls}。总数：{total}。",
    eightBallReply: "团团熊猫悄悄说：{answer}",
    noteAdded: "我帮你把这条笔记收好啦。",
    noteListEmpty: "你还没有保存任何笔记。",
    noteDeleted: "第 {number} 条笔记已经删除。",
    noteMissing: "我找不到第 {number} 条笔记。",
    reminderCreated: "我会在 {minutes} 分钟后提醒你：{message}",
    reminderListEmpty: "你目前没有进行中的提醒。",
    reminderDue: "{user}，温柔提醒：{message}",
    clearedMessages: "已清理 {count} 条消息。",
    warnedUser: "已警告 {user}。原因：{reason}",
    warningsEmpty: "{user} 目前没有警告记录。",
    warningsCleared: "{user} 的警告记录已清空。",
    timeoutUser: "{user} 已被禁言 {minutes} 分钟。",
    slowmodeSet: "慢速模式已设置为 {seconds} 秒。",
    ticketCreated: "工单已创建：{channel}",
    ticketClosed: "这个工单现在会关闭。",
    welcomeSaved: "欢迎消息已保存到 {channel}。",
    welcomePreview: "{user} 的欢迎预览：{message}",
    giveawayStarted: "{prize} 的抽奖已经开始，会在 {minutes} 分钟后结束。",
    giveawayEnded: "抽奖结束，中奖者：{winners}",
    giveawayNoEntries: "抽奖结束了，不过还没有人参加。",
    invalidNumber: "请输入有效数字。",
    missingPermission: "我目前没有足够权限完成这件事。",
    rateLimited: "请稍等一下再使用下一个指令。",
    serverPlanUpdated: "服务器版本已更新为 {plan}。状态：{status}。",
    auditEmpty: "目前还没有审计记录。",
    adminOnly: "只有服务器管理员可以使用这个指令。",
    adminPlanUpdated: "{user} 已切换到 {plan}。验证状态：{status}。",
    mentionReply: "你好，我支持多种语言。输入 `/help` 可以查看功能。",
    unknownCommand: "我还不认识这个指令。",
    requestStatuses: {
      approved: "已通过",
      pending: "等待审核",
      rejected: "已拒绝"
    },
    pingReply: "Pong。WebSocket 延迟：{latency}ms。",
    botInfoTitle: "机器人信息",
    serverInfoTitle: "服务器信息",
    userInfoTitle: "用户信息",
    avatarTitle: "{user} 的头像",
    choiceReply: "我选择：{choice}",
    pollTitle: "投票",
    pollFooter: "请用下面的反应投票。",
    announceSent: "公告已发送。",
    noGuild: "这个指令只能在服务器里使用。",
    createdAt: "创建时间",
    joinedAt: "加入时间",
    owner: "服主",
    members: "成员",
    channels: "频道",
    roles: "身份组",
    uptime: "运行时间",
    plans: {
      free: "免费版 - 基本指令、多语言回复、每天 25 条消息、1 个服务器。",
      starter: "Starter - 排行榜、投票和笔记，适合刚起步的小型社区。",
      basic: "Basic 基础付费版 - 翻译和管理工具、每天 250 条消息、3 个服务器。",
      plus: "Plus - 音乐、等级卡定制、身份组奖励和自定义公告。",
      premium:
        "Premium 高级付费版 - 管理、欢迎、工单、抽奖和自定义指令。",
      creator: "Creator 创作者版 - 社交提醒、定时内容、品牌和语音工具。",
      pro: "Pro 专业版 - AI 聊天、自动化、分析和社区经济。",
      community: "Community 社群版 - 反应身份组、表单、防突袭和多服务器管理。",
      student: "学生版 - 验证学生可用的折扣 Premium、AI 与学习工具。",
      business: "Business 商务版 - 团队面板、审计日志、API 和优先支持。",
      enterprise: "企业版 - 企业验证后可用团队面板、审计日志和自定义额度。"
    },
    planNames: {
      free: "免费版",
      starter: "Starter 入门版",
      basic: "Basic 基础付费版",
      plus: "Plus 进阶版",
      premium: "Premium 高级付费版",
      creator: "Creator 创作者版",
      pro: "Pro 专业版",
      community: "Community 社群版",
      student: "学生版",
      business: "Business 商务版",
      enterprise: "企业版"
    },
    statuses: {
      none: "无",
      pending: "等待验证",
      verified: "已验证"
    },
    features: {
      ...baseFeatures,
      basicCommands: "基本指令",
      triLanguageReplies: "多语言回复",
      infoTools: "信息工具",
      funTools: "趣味工具",
      polls: "投票",
      notes: "笔记",
      reminders: "提醒",
      serverTools: "服务器工具",
      translation: "翻译",
      moderation: "管理工具",
      aiChat: "AI 聊天",
      automations: "自动化",
      welcome: "欢迎消息",
      tickets: "工单",
      giveaways: "抽奖",
      customAnnouncements: "自定义公告",
      customBranding: "自定义品牌",
      studentTools: "学生工具",
      teamDashboard: "团队面板",
      auditLogs: "审计日志",
      prioritySupport: "优先支持",
      reactionRoles: "反应身份组",
      socialAlerts: "社交平台提醒",
      economy: "社区经济",
      analytics: "数据分析",
      scheduledMessages: "定时消息",
      roleRewards: "等级身份组奖励",
      voiceTools: "语音工具",
      forms: "表单",
      antiRaid: "防突袭保护",
      apiAccess: "API 接口",
      whiteLabel: "白标品牌",
      multiServerControl: "多服务器管理",
      customCommands: "自定义指令"
    }
  },
  ms: {
    ...en,
    languageName: "Bahasa Melayu",
    autoModerationNotice: "{user}, mesej itu mencetuskan perlindungan {reason}, jadi Tuantuan Panda telah membuangnya dengan lembut.",
    antiRaidActivated: "Tuantuan Panda mengesan {count} penyertaan pantas dalam 20 saat. Perlindungan anti-serbuan kini aktif.",
    rankTitle: "Kad tahap",
    leaderboardTitle: "Carta pelayan",
    dailyTitle: "XP harian",
    profileTitle: "Kad profil",
    brandName: "Tuantuan Panda",
    brandTagline: "Pembantu berbilang bahasa yang lembut untuk server anda.",
    brandFooter: "Tuantuan Panda menemani anda dengan lembut.",
    helpTitle: "Arahan bot",
    helpIntro:
      "Saya Tuantuan Panda. Pilih arahan di bawah dan saya bantu dengan lembut.",
    helpPlansField: "Versi dan akses",
    helpToolsField: "Alat comel dan berguna",
    helpAdminField: "Alat admin",
    languageUpdated: "Bahasa anda kini Bahasa Melayu.",
    plansTitle: "Versi tersedia",
    myPlanTitle: "Versi anda",
    currentPlan: "Versi semasa: {plan}",
    currentServerPlan: "Versi pelayan: {plan}",
    membershipTitle: "Perjalanan keahlian",
    dashboardTitle: "Pusat kawalan pelayan",
    membershipSummary:
      "Pelan berkesan: **{plan}**\nKeahlian: **Tahap {level} · {name}**\nMata: **{points}**\nPengganda XP: **{multiplier}x**",
    membershipNext:
      "Seterusnya: **Tahap {level} · {name}** pada {target} mata ({remaining} lagi). Ganjaran: {reward}",
    membershipMax: "Tahap keahlian maksimum dicapai. Ganjaran: {reward}",
    dashboardLink: "Buka pusat kawalan pelayan Tuantuan Panda: {url}",
    verificationStatus: "Pengesahan: {status}",
    limits: "Had: {messages} mesej/hari, {servers} pelayan.",
    upgraded: "Versi anda kini {plan}. Bayaran boleh disambung melalui webhook pembayaran kemudian.",
    paymentRequired:
      "Permintaan {plan} anda telah disimpan, tetapi akses berbayar belum aktif. Lengkapkan langganan pelayan atau hubungi sokongan.",
    verificationQueued: "{plan} dipilih. Pengesahan diperlukan sebelum fungsi terkunci dibuka.",
    verified: "Pengesahan {plan} berjaya. Fungsi kini dibuka.",
    invalidVerification: "Kod pengesahan itu tidak sah untuk {plan}.",
    noVerificationRequired: "{plan} tidak memerlukan pengesahan.",
    verificationApplicationTitle: "Permohonan pengesahan",
    dataTitle: "Data anda",
    verificationRequestCreated:
      "Permohonan `{id}` untuk {plan} telah dihantar. Pentadbir komersial perlu menyemaknya sebelum akses dibuka.",
    verificationAlreadyPending:
      "Anda sudah mempunyai permohonan yang menunggu: `{id}`. Sila tunggu semakan.",
    verificationNoRequest: "Anda belum mempunyai permohonan pengesahan.",
    verificationStatusMessage:
      "Permohonan `{id}` untuk {plan}\nStatus: **{status}**\nDihantar: {submitted}\nNota semakan: {note}",
    verificationInspectMessage:
      "Permohonan `{id}`\nPemohon: <@{userId}> (`{userId}`)\nPelan: {plan}\nStatus: **{status}**\nDihantar: {submitted}\nRujukan: {reference}",
    verificationReviewed:
      "Permohonan `{id}` kini **{status}**. Akses pemohon telah dikemas kini.",
    verificationRequestMissing:
      "Permohonan itu tidak wujud atau telah pun disemak.",
    commercialAdminOnly:
      "Hanya pentadbir komersial yang dikonfigurasi boleh menggunakan tindakan ini.",
    dataExportReady: "Eksport data peribadi anda dilampirkan. Simpan dengan selamat.",
    dataDeleteConfirmation: "Taip `DELETE` tepat untuk mengesahkan pemadaman kekal.",
    dataDeleted:
      "Profil, nota, peringatan, amaran dan permohonan pengesahan anda telah dipadam. Log keselamatan mungkin disimpan secara tanpa nama.",
    dataExportTooLarge: "Eksport anda terlalu besar untuk Discord. Sila hubungi sokongan.",
    leaderboardEmpty: "Belum ada ahli memperoleh XP pelayan.",
    dailyClaimed:
      "Anda menerima **{xp} XP** dengan rentetan **{streak} hari**. Pengganda pelan: **{multiplier}x**.",
    dailyAlreadyClaimed: "XP hari ini telah dituntut. Kembali selepas tetapan semula UTC.",
    profileUpdated: "Penyesuaian kad profil anda telah dikemas kini.",
    profileInvalidColor: "Gunakan warna hex enam digit seperti `#f3a9b8`.",
    profileEnterpriseTheme: "Tema emas dikhaskan untuk akses Enterprise.",
    levelUpMessage: "{user} mencapai **Tahap {level}**.",
    featureAllowed: "Dibenarkan: versi {plan} anda boleh guna {feature}.",
    featureDenied: "Dikunci: versi {plan} anda belum boleh guna {feature}, atau pengesahan masih belum selesai.",
    moduleDisabled: "Modul {feature} dimatikan untuk pelayan ini. Pengurus boleh mengaktifkannya melalui `/dashboard`.",
    adminOnly: "Hanya pengurus server boleh guna arahan ini.",
    adminPlanUpdated: "{user} kini pada {plan}. Pengesahan: {status}.",
    mentionReply: "Hai. Saya menyokong banyak bahasa. Guna `/help` untuk lihat fungsi saya.",
    pingReply: "Pong. Latensi WebSocket: {latency}ms.",
    requestStatuses: {
      approved: "diluluskan",
      pending: "menunggu",
      rejected: "ditolak"
    },
    botInfoTitle: "Maklumat bot",
    serverInfoTitle: "Maklumat server",
    userInfoTitle: "Maklumat pengguna",
    avatarTitle: "Avatar {user}",
    choiceReply: "Saya pilih: {choice}",
    pollTitle: "Undian",
    pollFooter: "Undi dengan reaksi di bawah.",
    announceSent: "Pengumuman dihantar.",
    noGuild: "Arahan ini hanya boleh digunakan dalam server.",
    createdAt: "Dicipta",
    joinedAt: "Disertai",
    owner: "Pemilik",
    members: "Ahli",
    channels: "Saluran",
    roles: "Peranan",
    uptime: "Masa hidup",
    planNames: {
      free: "Percuma",
      starter: "Starter",
      basic: "Basic",
      plus: "Plus",
      premium: "Premium",
      creator: "Creator",
      pro: "Pro",
      community: "Community",
      student: "Pelajar",
      business: "Business",
      enterprise: "Enterprise"
    },
    statuses: {
      none: "tiada",
      pending: "menunggu",
      verified: "disahkan"
    }
  },
  id: {
    ...en,
    languageName: "Indonesian",
    helpTitle: "Perintah bot",
    languageUpdated: "Bahasa Anda sekarang Bahasa Indonesia.",
    plansTitle: "Versi tersedia",
    myPlanTitle: "Versi Anda",
    currentPlan: "Versi saat ini: {plan}",
    verificationStatus: "Verifikasi: {status}",
    adminOnly: "Hanya pengelola server yang dapat memakai perintah ini.",
    mentionReply: "Hai. Saya mendukung banyak bahasa. Gunakan `/help` untuk melihat fitur saya.",
    pingReply: "Pong. Latensi WebSocket: {latency}ms.",
    botInfoTitle: "Informasi bot",
    serverInfoTitle: "Informasi server",
    userInfoTitle: "Informasi pengguna",
    choiceReply: "Saya pilih: {choice}",
    pollTitle: "Polling",
    announceSent: "Pengumuman dikirim."
  },
  th: {
    ...en,
    languageName: "Thai",
    helpTitle: "คำสั่งบอท",
    languageUpdated: "ตั้งค่าภาษาเป็นภาษาไทยแล้ว",
    plansTitle: "เวอร์ชันที่มี",
    myPlanTitle: "เวอร์ชันของคุณ",
    currentPlan: "เวอร์ชันปัจจุบัน: {plan}",
    verificationStatus: "การยืนยัน: {status}",
    adminOnly: "เฉพาะผู้จัดการเซิร์ฟเวอร์เท่านั้นที่ใช้คำสั่งนี้ได้",
    mentionReply: "สวัสดี ฉันรองรับหลายภาษา ใช้ `/help` เพื่อดูความสามารถของฉัน",
    pingReply: "Pong. WebSocket latency: {latency}ms.",
    botInfoTitle: "ข้อมูลบอท",
    serverInfoTitle: "ข้อมูลเซิร์ฟเวอร์",
    userInfoTitle: "ข้อมูลผู้ใช้",
    choiceReply: "ฉันเลือก: {choice}",
    pollTitle: "โพล",
    announceSent: "ส่งประกาศแล้ว"
  },
  ja: {
    ...en,
    languageName: "Japanese",
    helpTitle: "Bot コマンド",
    languageUpdated: "言語を日本語に設定しました。",
    plansTitle: "利用できるプラン",
    myPlanTitle: "あなたのプラン",
    currentPlan: "現在のプラン: {plan}",
    verificationStatus: "認証: {status}",
    adminOnly: "このコマンドはサーバー管理者のみ使用できます。",
    mentionReply: "こんにちは。多言語に対応しています。`/help` で機能を確認できます。",
    pingReply: "Pong。WebSocket レイテンシ: {latency}ms。",
    botInfoTitle: "Bot 情報",
    serverInfoTitle: "サーバー情報",
    userInfoTitle: "ユーザー情報",
    choiceReply: "これを選びます: {choice}",
    pollTitle: "投票",
    announceSent: "お知らせを送信しました。"
  },
  ko: {
    ...en,
    languageName: "Korean",
    helpTitle: "봇 명령어",
    languageUpdated: "언어가 한국어로 설정되었습니다.",
    plansTitle: "사용 가능한 버전",
    myPlanTitle: "내 버전",
    currentPlan: "현재 버전: {plan}",
    verificationStatus: "인증: {status}",
    adminOnly: "서버 관리자만 이 명령어를 사용할 수 있습니다.",
    mentionReply: "안녕하세요. 여러 언어를 지원합니다. `/help` 로 기능을 확인하세요.",
    pingReply: "Pong. WebSocket 지연 시간: {latency}ms.",
    botInfoTitle: "봇 정보",
    serverInfoTitle: "서버 정보",
    userInfoTitle: "사용자 정보",
    choiceReply: "제 선택은: {choice}",
    pollTitle: "투표",
    announceSent: "공지사항을 보냈습니다."
  },
  es: {
    ...en,
    languageName: "Spanish",
    helpTitle: "Comandos del bot",
    languageUpdated: "Tu idioma ahora es español.",
    plansTitle: "Versiones disponibles",
    myPlanTitle: "Tu versión",
    currentPlan: "Versión actual: {plan}",
    verificationStatus: "Verificación: {status}",
    adminOnly: "Solo los administradores del servidor pueden usar este comando.",
    mentionReply: "Hola. Soporto muchos idiomas. Usa `/help` para ver mis funciones.",
    pingReply: "Pong. Latencia WebSocket: {latency}ms.",
    botInfoTitle: "Información del bot",
    serverInfoTitle: "Información del servidor",
    userInfoTitle: "Información del usuario",
    choiceReply: "Elijo: {choice}",
    pollTitle: "Encuesta",
    announceSent: "Anuncio enviado."
  },
  fr: {
    ...en,
    languageName: "French",
    helpTitle: "Commandes du bot",
    languageUpdated: "Votre langue est maintenant le français.",
    plansTitle: "Versions disponibles",
    myPlanTitle: "Votre version",
    currentPlan: "Version actuelle : {plan}",
    verificationStatus: "Vérification : {status}",
    adminOnly: "Seuls les gestionnaires du serveur peuvent utiliser cette commande.",
    mentionReply: "Bonjour. Je prends en charge plusieurs langues. Utilisez `/help` pour voir mes fonctions.",
    pingReply: "Pong. Latence WebSocket : {latency}ms.",
    botInfoTitle: "Informations du bot",
    serverInfoTitle: "Informations du serveur",
    userInfoTitle: "Informations utilisateur",
    choiceReply: "Je choisis : {choice}",
    pollTitle: "Sondage",
    announceSent: "Annonce envoyée."
  },
  de: {
    ...en,
    languageName: "German",
    helpTitle: "Bot-Befehle",
    languageUpdated: "Deine Sprache ist jetzt Deutsch.",
    plansTitle: "Verfügbare Versionen",
    myPlanTitle: "Deine Version",
    currentPlan: "Aktuelle Version: {plan}",
    verificationStatus: "Verifizierung: {status}",
    adminOnly: "Nur Server-Manager können diesen Befehl verwenden.",
    mentionReply: "Hallo. Ich unterstütze viele Sprachen. Nutze `/help`, um meine Funktionen zu sehen.",
    pingReply: "Pong. WebSocket-Latenz: {latency}ms.",
    botInfoTitle: "Bot-Informationen",
    serverInfoTitle: "Server-Informationen",
    userInfoTitle: "Benutzerinformationen",
    choiceReply: "Ich wähle: {choice}",
    pollTitle: "Umfrage",
    announceSent: "Ankündigung gesendet."
  },
  ar: {
    ...en,
    languageName: "Arabic",
    helpTitle: "أوامر البوت",
    languageUpdated: "تم تغيير لغتك إلى العربية.",
    plansTitle: "الإصدارات المتاحة",
    myPlanTitle: "إصدارك",
    currentPlan: "الإصدار الحالي: {plan}",
    verificationStatus: "التحقق: {status}",
    adminOnly: "يمكن لمديري الخادم فقط استخدام هذا الأمر.",
    mentionReply: "مرحباً. أدعم عدة لغات. استخدم `/help` لرؤية الميزات.",
    pingReply: "Pong. زمن WebSocket: {latency}ms.",
    botInfoTitle: "معلومات البوت",
    serverInfoTitle: "معلومات الخادم",
    userInfoTitle: "معلومات المستخدم",
    choiceReply: "أختار: {choice}",
    pollTitle: "تصويت",
    announceSent: "تم إرسال الإعلان."
  },
  hi: {
    ...en,
    languageName: "Hindi",
    helpTitle: "बॉट कमांड",
    languageUpdated: "आपकी भाषा अब हिंदी है।",
    plansTitle: "उपलब्ध संस्करण",
    myPlanTitle: "आपका संस्करण",
    currentPlan: "वर्तमान संस्करण: {plan}",
    verificationStatus: "सत्यापन: {status}",
    adminOnly: "केवल सर्वर मैनेजर इस कमांड का उपयोग कर सकते हैं।",
    mentionReply: "नमस्ते। मैं कई भाषाओं का समर्थन करता हूं। मेरी सुविधाएं देखने के लिए `/help` उपयोग करें।",
    pingReply: "Pong. WebSocket latency: {latency}ms.",
    botInfoTitle: "बॉट जानकारी",
    serverInfoTitle: "सर्वर जानकारी",
    userInfoTitle: "यूजर जानकारी",
    choiceReply: "मैं चुनता हूं: {choice}",
    pollTitle: "मतदान",
    announceSent: "घोषणा भेज दी गई।"
  }
};

function normalizeLanguage(language) {
  return dictionaries[language] ? language : "en";
}

function fromDiscordLocale(locale) {
  if (!locale) {
    return "en";
  }

  const normalized = locale.toLowerCase();
  const exact = normalized.split("-")[0];

  if (dictionaries[exact]) {
    return exact;
  }

  return "en";
}

function detectLanguage(text) {
  if (/[\u3400-\u9fff]/.test(text)) {
    return "zh";
  }

  if (/[\u3040-\u30ff]/.test(text)) {
    return "ja";
  }

  if (/[\uac00-\ud7af]/.test(text)) {
    return "ko";
  }

  if (/[\u0e00-\u0e7f]/.test(text)) {
    return "th";
  }

  if (/[\u0600-\u06ff]/.test(text)) {
    return "ar";
  }

  if (/[\u0900-\u097f]/.test(text)) {
    return "hi";
  }

  if (
    /\b(saya|anda|boleh|tidak|terima kasih|selamat|bahasa|pelajar|percuma|syarikat|bayar)\b/i.test(
      text
    )
  ) {
    return "ms";
  }

  return "en";
}

function getValue(dictionary, key) {
  return key.split(".").reduce((value, part) => {
    if (!value || typeof value !== "object") {
      return undefined;
    }

    return value[part];
  }, dictionary);
}

function interpolate(template, variables) {
  return template.replace(/\{(\w+)\}/g, (_, name) => {
    return variables[name] === undefined ? `{${name}}` : String(variables[name]);
  });
}

function t(language, key, variables = {}) {
  const lang = normalizeLanguage(language);
  const dictionary = dictionaries[lang];
  const fallback = dictionaries.en;
  const template = getValue(dictionary, key) || getValue(fallback, key) || key;

  if (typeof template !== "string") {
    return key;
  }

  return interpolate(template, variables);
}

module.exports = {
  SUPPORTED_LANGUAGES,
  detectLanguage,
  dictionaries,
  fromDiscordLocale,
  normalizeLanguage,
  t
};
