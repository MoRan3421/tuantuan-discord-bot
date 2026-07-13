const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "zh", name: "Chinese / åè¯­" },
  { code: "ms", name: "Bahasa Melayu" },
  { code: "id", name: "Indonesian / Bahasa Indonesia" },
  { code: "th", name: "Thai / à¹„à¸—à¸¢" },
  { code: "ja", name: "Japanese / æ—¥æœ¬èª" },
  { code: "ko", name: "Korean / í•œêµ­ì–´" },
  { code: "es", name: "Spanish / EspaÃ±ol" },
  { code: "fr", name: "French / FranÃ§ais" },
  { code: "de", name: "German / Deutsch" },
  { code: "ar", name: "Arabic / Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©" },
  { code: "hi", name: "Hindi / à¤¹à¤¿à¤¨à¥à¤¦à¥€" }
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
    "Effective plan: **{plan}**\nMembership: **Level {level} Â· {name}**\nPoints: **{points}**\nXP multiplier: **{multiplier}x**",
  membershipNext:
    "Next: **Level {level} Â· {name}** at {target} points ({remaining} remaining). Reward: {reward}",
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
    autoModerationNotice: "{user}ï¼Œè¿™æ¡æ¶ˆæ¯è§¦å‘äº† {reason} ä¿æŠ¤ï¼Œå›¢å›¢ç†ŠçŒ«å·²ç»æ¸©æŸ”åœ°ç§»é™¤å®ƒã€‚",
    antiRaidActivated: "å›¢å›¢ç†ŠçŒ«æ£€æµ‹åˆ° 20 ç§’å†…æœ‰ {count} ä½æˆå‘˜å¿«é€ŸåŠ å…¥ï¼Œé˜²çªè¢­ä¿æŠ¤å·²å¯åŠ¨ï¼Œæ–°æˆå‘˜ä¼šæš‚æ—¶ç­‰å¾…å®¡æ ¸ã€‚",
    brandName: "å›¢å›¢ç†ŠçŒ«",
    brandTagline: "æ¸©æŸ”é™ªä¼´æœåŠ¡å™¨çš„å¤šè¯­è¨€å°åŠ©æ‰‹ã€‚",
    brandFooter: "å›¢å›¢ç†ŠçŒ«è½»è½»é™ªç€ä½ ã€‚",
    helpTitle: "æœºå™¨äººæŒ‡ä»¤",
    helpIntro: "æˆ‘æ˜¯å›¢å›¢ç†ŠçŒ«ã€‚é€‰æ‹©ä¸‹é¢çš„æŒ‡ä»¤ï¼Œæˆ‘ä¼šæ¸©æŸ”åœ°å¸®ä½ å¤„ç†ã€‚",
    helpPlansField: "ç‰ˆæœ¬ä¸æƒé™",
    helpToolsField: "å¯çˆ±å®ç”¨å·¥å…·",
    helpAdminField: "ç®¡ç†å‘˜å·¥å…·",
    helpBody:
      "ä½ å¯ä»¥ä½¿ç”¨ `/language`ã€`/plans`ã€`/myplan`ã€`/upgrade`ã€`/verify`ã€`/feature`ã€`/ping`ã€`/botinfo`ã€`/serverinfo`ã€`/userinfo`ã€`/avatar`ã€`/poll`ã€`/choose`ã€`/announce` å’Œ `/admin-set-plan`ã€‚",
    successTitle: "å›¢å›¢ç†ŠçŒ«åšå¥½å•¦",
    noticeTitle: "å›¢å›¢ç†ŠçŒ«æé†’ä½ ",
    lockedTitle: "è¿™ä¸ªè¿˜æ²¡æœ‰è§£é”",
    funTitle: "å›¢å›¢ç†ŠçŒ«çš„å°ä¹è¶£",
    rankTitle: "ç­‰çº§å›¾ç‰‡å¡",
    leaderboardTitle: "æœåŠ¡å™¨ç­‰çº§æ¦œ",
    dailyTitle: "æ¯æ—¥ç»éªŒ",
    profileTitle: "ä¸ªäººç­‰çº§å¡",
    noteTitle: "æ¸©æŸ”ç¬”è®°",
    remindTitle: "æ¸©æŸ”æé†’",
    modTitle: "ç®¡ç†å·¥å…·",
    ticketTitle: "å®¢æœå·¥å•",
    welcomeTitle: "æ¬¢è¿è®¾ç½®",
    giveawayTitle: "æŠ½å¥–",
    subscriptionTitle: "è®¢é˜…çŠ¶æ€",
    auditTitle: "å®¡è®¡æ—¥å¿—",
    languageTitle: "è¯­è¨€å·²æ›´æ–°",
    upgradeTitle: "ç‰ˆæœ¬å·²æ›´æ–°",
    verifyTitle: "éªŒè¯ç»“æœ",
    verificationApplicationTitle: "èº«ä»½éªŒè¯ç”³è¯·",
    dataTitle: "ä½ çš„æ•°æ®",
    featureTitle: "åŠŸèƒ½æ£€æŸ¥",
    choiceTitle: "å›¢å›¢ç†ŠçŒ«çš„å°é€‰æ‹©",
    announceTitle: "æ¸©æŸ”å…¬å‘Š",
    languageUpdated: "ä½ çš„è¯­è¨€å·²åˆ‡æ¢æˆåè¯­ã€‚",
    plansTitle: "å¯ç”¨ç‰ˆæœ¬",
    myPlanTitle: "ä½ çš„ç‰ˆæœ¬",
    currentPlan: "å½“å‰ç‰ˆæœ¬ï¼š{plan}",
    currentServerPlan: "æœåŠ¡å™¨ç‰ˆæœ¬ï¼š{plan}",
    membershipTitle: "ä¼šå‘˜æˆé•¿",
    dashboardTitle: "æœåŠ¡å™¨æ§åˆ¶ä¸­å¿ƒ",
    membershipSummary:
      "ç”Ÿæ•ˆå¥—é¤ï¼š**{plan}**\nä¼šå‘˜ç­‰çº§ï¼š**{level} çº§ Â· {name}**\næˆé•¿ç‚¹æ•°ï¼š**{points}**\nXP å€ç‡ï¼š**{multiplier}x**",
    membershipNext:
      "ä¸‹ä¸€çº§ï¼š**{level} çº§ Â· {name}**ï¼Œéœ€è¦ {target} ç‚¹ï¼ˆè¿˜å·® {remaining}ï¼‰ã€‚å¥–åŠ±ï¼š{reward}",
    membershipMax: "å·²ç»è¾¾åˆ°æœ€é«˜ä¼šå‘˜ç­‰çº§ã€‚å½“å‰å¥–åŠ±ï¼š{reward}",
    dashboardLink: "æ‰“å¼€å›¢å›¢ç†ŠçŒ«æœåŠ¡å™¨æ§åˆ¶ä¸­å¿ƒï¼š{url}",
    verificationStatus: "éªŒè¯çŠ¶æ€ï¼š{status}",
    limits: "é™åˆ¶ï¼šæ¯å¤© {messages} æ¡æ¶ˆæ¯ï¼Œ{servers} ä¸ªæœåŠ¡å™¨ã€‚",
    upgraded: "ä½ çš„ç‰ˆæœ¬å·²å˜æˆ {plan}ã€‚ä¹‹åå¯ä»¥é€šè¿‡ä»˜æ¬¾ webhook æ¥å…¥çœŸå®ä»˜è´¹ç³»ç»Ÿã€‚",
    paymentRequired:
      "å·²è®°å½•ä½ å¯¹ {plan} çš„ç”³è¯·ï¼Œä½†ä»˜è´¹æƒé™å°šæœªå¼€å¯ã€‚è¯·å®ŒæˆæœåŠ¡å™¨è®¢é˜…æˆ–è”ç³»æ”¯æŒäººå‘˜ã€‚",
    verificationQueued: "å·²é€‰æ‹© {plan}ã€‚å®ŒæˆéªŒè¯åæ‰ä¼šè§£é”å—é™åŠŸèƒ½ã€‚",
    verified: "{plan} éªŒè¯æˆåŠŸï¼ŒåŠŸèƒ½å·²è§£é”ã€‚",
    invalidVerification: "{plan} çš„éªŒè¯ç ä¸æ­£ç¡®ã€‚",
    noVerificationRequired: "{plan} ä¸éœ€è¦éªŒè¯ã€‚",
    verificationRequestCreated:
      "å·²æäº¤ {plan} ç”³è¯· `{id}`ã€‚å•†ä¸šç®¡ç†å‘˜å®¡æ ¸é€šè¿‡åæ‰ä¼šè§£é”æƒé™ã€‚",
    verificationAlreadyPending: "ä½ å·²ç»æœ‰ä¸€ä»½å¾…å®¡æ ¸ç”³è¯·ï¼š`{id}`ï¼Œè¯·ç­‰å¾…å®¡æ ¸ã€‚",
    verificationNoRequest: "ä½ è¿˜æ²¡æœ‰æäº¤èº«ä»½éªŒè¯ç”³è¯·ã€‚",
    verificationStatusMessage:
      "ç”³è¯· `{id}`ï¼š{plan}\nçŠ¶æ€ï¼š**{status}**\næäº¤æ—¶é—´ï¼š{submitted}\nå®¡æ ¸å¤‡æ³Û½¹¶‰Ëkºwµçx…­Í•Ìˆ°(€€€¡•±ÁQ½½±Í¥•±è€‰±…Ğ½µ•°‘…¸‰•ÉÕ¹„ˆ°(€€€¡•±Á‘µ¥¹¥•±è€‰±…Ğ…‘µ¥¸ˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‰	…¡…Í„…¹‘„­¥¹¤	…¡…Í„5•±…åÔ¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‰Y•ÉÍ¤Ñ•ÉÍ•‘¥„ˆ°(€€€µåA±…¹Q¥Ñ±”è€‰Y•ÉÍ¤…¹‘„ˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‰Y•ÉÍ¤Í•µ…Í„èíÁ±…¹ôˆ°(€€€ÕÉÉ•¹ÑM•ÉÙ•ÉA±…¸è€‰Y•ÉÍ¤Á•±…å…¸èíÁ±…¹ôˆ°(€€€µ•µ‰•ÉÍ¡¥ÁQ¥Ñ±”è€‰A•É©…±…¹…¸­•…¡±¥…¸ˆ°(€€€‘…Í¡‰½…É‘Q¥Ñ±”è€‰AÕÍ…Ğ­…İ…±…¸Á•±…å…¸ˆ°(€€€µ•µ‰•ÉÍ¡¥ÁMÕµµ…Éäè(€€€€€€‰A•±…¸‰•É­•Í…¸è€¨©íÁ±…¹ô¨©q¹-•…¡±¥…¸è€¨©Q…¡…Àí±•Ù•±ôƒ
Üí¹…µ•ô¨©q¹5…Ñ„è€¨©íÁ½¥¹ÑÍô¨©q¹A•¹…¹‘„a@è€¨©íµÕ±Ñ¥Á±¥•Éõà¨¨ˆ°(€€€µ•µ‰•ÉÍ¡¥Á9•áĞè(€€€€€€‰M•Ñ•ÉÕÍ¹å„è€¨©Q…¡…Àí±•Ù•±ôƒ
Üí¹…µ•ô¨¨Á…‘„íÑ…É•Ñôµ…Ñ„€¡íÉ•µ…¥¹¥¹ô±…¤¤¸…¹©…É…¸èíÉ•İ…É‘ôˆ°(€€€µ•µ‰•ÉÍ¡¥Á5…àè€‰Q…¡…À­•…¡±¥…¸µ…­Í¥µÕ´‘¥…Á…¤¸…¹©…É…¸èíÉ•İ…É‘ôˆ°(€€€‘…Í¡‰½…É‘1¥¹¬è€‰	Õ­„ÁÕÍ…Ğ­…İ…±…¸Á•±…å…¸QÕ…¹ÑÕ…¸A…¹‘„èíÕÉ±ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‰A•¹•Í…¡…¸èíÍÑ…ÑÕÍôˆ°(€€€±¥µ¥ÑÌè€‰!…èíµ•ÍÍ…•Íôµ•Í•¨½¡…É¤°íÍ•ÉÙ•ÉÍôÁ•±…å…¸¸ˆ°(€€€ÕÁÉ…‘•è€‰Y•ÉÍ¤…¹‘„­¥¹¤íÁ±…¹ô¸	…å…É…¸‰½±• ‘¥Í…µ‰Õ¹œµ•±…±Õ¤İ•‰¡½½¬Á•µ‰…å…É…¸­•µÕ‘¥…¸¸ˆ°(€€€Á…åµ•¹ÑI•ÅÕ¥É•è(€€€€€€‰A•Éµ¥¹Ñ……¸íÁ±…¹ô…¹‘„Ñ•±… ‘¥Í¥µÁ…¸°Ñ•Ñ…Á¤…­Í•Ì‰•É‰…å…È‰•±Õ´…­Ñ¥˜¸1•¹­…Á­…¸±…¹…¹…¸Á•±…å…¸…Ñ…Ô¡Õ‰Õ¹¤Í½­½¹…¸¸ˆ°(€€€Ù•É¥™¥…Ñ¥½¹EÕ•Õ•è€‰íÁ±…¹ô‘¥Á¥±¥ ¸A•¹•Í…¡…¸‘¥Á•É±Õ­…¸Í•‰•±Õ´™Õ¹Í¤Ñ•É­Õ¹¤‘¥‰Õ­„¸ˆ°(€€€Ù•É¥™¥•è€‰A•¹•Í…¡…¸íÁ±…¹ô‰•É©…å„¸Õ¹Í¤­¥¹¤‘¥‰Õ­„¸ˆ°(€€€¥¹Ù…±¥‘Y•É¥™¥…Ñ¥½¸è€‰-½Á•¹•Í…¡…¸¥ÑÔÑ¥‘…¬Í… Õ¹ÑÕ¬íÁ±…¹ô¸ˆ°(€€€¹½Y•É¥™¥…Ñ¥½¹I•ÅÕ¥É•è€‰íÁ±…¹ôÑ¥‘…¬µ•µ•É±Õ­…¸Á•¹•Í…¡…¸¸ˆ°(€€€Ù•É¥™¥…Ñ¥½¹ÁÁ±¥…Ñ¥½¹Q¥Ñ±”è€‰A•Éµ½¡½¹…¸Á•¹•Í…¡…¸ˆ°(€€€‘…Ñ…Q¥Ñ±”è€‰…Ñ„…¹‘„ˆ°(€€€Ù•É¥™¥…Ñ¥½¹I•ÅÕ•ÍÑÉ•…Ñ•è(€€€€€€‰A•Éµ½¡½¹…¸í¥‘õ€Õ¹ÑÕ¬íÁ±…¹ôÑ•±… ‘¥¡…¹Ñ…È¸A•¹Ñ…‘‰¥È­½µ•ÉÍ¥…°Á•É±Ôµ•¹å•µ…­¹å„Í•‰•±Õ´…­Í•Ì‘¥‰Õ­„¸ˆ°(€€€Ù•É¥™¥…Ñ¥½¹±É•…‘åA•¹‘¥¹œè(€€€€€€‰¹‘„ÍÕ‘… µ•µÁÕ¹å…¤Á•Éµ½¡½¹…¸å…¹œµ•¹Õ¹Ôèí¥‘õ€¸M¥±„ÑÕ¹ÔÍ•µ…­…¸¸ˆ°(€€€Ù•É¥™¥…Ñ¥½¹9½I•ÅÕ•ÍĞè€‰¹‘„‰•±Õ´µ•µÁÕ¹å…¤Á•Éµ½¡½¹…¸Á•¹•Í…¡…¸¸ˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÍ5•ÍÍ…”è(€€€€€€‰A•Éµ½¡½¹…¸í¥‘õ€Õ¹ÑÕ¬íÁ±…¹õq¹MÑ…ÑÕÌè€¨©íÍÑ…ÑÕÍô¨©q¹¥¡…¹Ñ…ÈèíÍÕ‰µ¥ÑÑ•‘õq¹9½Ñ„Í•µ…­…¸èí¹½Ñ•ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹%¹ÍÁ•Ñ5•ÍÍ…”è(€€€€€€‰A•Éµ½¡½¹…¸í¥‘õq¹A•µ½¡½¸è€ñíÕÍ•É%‘ôø€¡íÕÍ•É%‘õ€¥q¹A•±…¸èíÁ±…¹õq¹MÑ…ÑÕÌè€¨©íÍÑ…ÑÕÍô¨©q¹¥¡…¹Ñ…ÈèíÍÕ‰µ¥ÑÑ•‘õq¹IÕ©Õ­…¸èíÉ•™•É•¹•ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹I•Ù¥•İ•è(€€€€€€‰A•Éµ½¡½¹…¸í¥‘õ€­¥¹¤€¨©íÍÑ…ÑÕÍô¨¨¸­Í•ÌÁ•µ½¡½¸Ñ•±… ‘¥­•µ…Ì­¥¹¤¸ˆ°(€€€Ù•É¥™¥…Ñ¥½¹I•ÅÕ•ÍÑ5¥ÍÍ¥¹œè(€€€€€€‰A•Éµ½¡½¹…¸¥ÑÔÑ¥‘…¬İÕ©Õ…Ñ…ÔÑ•±… ÁÕ¸‘¥Í•µ…¬¸ˆ°(€€€½µµ•É¥…±‘µ¥¹=¹±äè(€€€€€€‰!…¹å„Á•¹Ñ…‘‰¥È­½µ•ÉÍ¥…°å…¹œ‘¥­½¹™¥ÕÉ…Í¤‰½±• µ•¹Õ¹…­…¸Ñ¥¹‘…­…¸¥¹¤¸ˆ°(€€€‘…Ñ…áÁ½ÉÑI•…‘äè€‰­ÍÁ½ÉĞ‘…Ñ„Á•É¥‰…‘¤…¹‘„‘¥±…µÁ¥É­…¸¸M¥µÁ…¸‘•¹…¸Í•±…µ…Ğ¸ˆ°(€€€‘…Ñ…•±•Ñ•½¹™¥Éµ…Ñ¥½¸è€‰Q…¥À1Q€Ñ•Á…ĞÕ¹ÑÕ¬µ•¹•Í…¡­…¸Á•µ…‘…µ…¸­•­…°¸ˆ°(€€€‘…Ñ…•±•Ñ•è(€€€€€€‰AÉ½™¥°°¹½Ñ„°Á•É¥¹…Ñ…¸°…µ…É…¸‘…¸Á•Éµ½¡½¹…¸Á•¹•Í…¡…¸…¹‘„Ñ•±… ‘¥Á…‘…´¸1½œ­•Í•±…µ…Ñ…¸µÕ¹­¥¸‘¥Í¥µÁ…¸Í•…É„Ñ…¹Á„¹…µ„¸ˆ°(€€€‘…Ñ…áÁ½ÉÑQ½½1…É”è€‰­ÍÁ½ÉĞ…¹‘„Ñ•É±…±Ô‰•Í…ÈÕ¹ÑÕ¬¥Í½É¸M¥±„¡Õ‰Õ¹¤Í½­½¹…¸¸ˆ°(€€€±•…‘•É‰½…É‘µÁÑäè€‰	•±Õ´…‘„…¡±¤µ•µÁ•É½±• a@Á•±…å…¸¸ˆ°(€€€‘…¥±å±…¥µ•è(€€€€€€‰¹‘„µ•¹•É¥µ„€¨©íáÁôa@¨¨‘•¹…¸É•¹Ñ•Ñ…¸€¨©íÍÑÉ•…­ô¡…É¤¨¨¸A•¹…¹‘„Á•±…¸è€¨©íµÕ±Ñ¥Á±¥•Éõà¨¨¸ˆ°(€€€‘…¥±å±É•…‘å±…¥µ•è€‰a@¡…É¤¥¹¤Ñ•±… ‘¥ÑÕ¹ÑÕĞ¸-•µ‰…±¤Í•±•Á…ÌÑ•Ñ…Á…¸Í•µÕ±„UQ¸ˆ°(€€€ÁÉ½™¥±•UÁ‘…Ñ•è€‰A•¹å•ÍÕ…¥…¸­…ÁÉ½™¥°…¹‘„Ñ•±… ‘¥­•µ…Ì­¥¹¤¸ˆ°(€€€ÁÉ½™¥±•%¹Ù…±¥‘½±½Èè€‰Õ¹…­…¸İ…É¹„¡•à•¹…´‘¥¥ĞÍ•Á•ÉÑ¤€˜Í„åˆá€¸ˆ°(€€€ÁÉ½™¥±•¹Ñ•ÉÁÉ¥Í•Q¡•µ”è€‰Q•µ„•µ…Ì‘¥­¡…Í­…¸Õ¹ÑÕ¬…­Í•Ì¹Ñ•ÉÁÉ¥Í”¸ˆ°(€€€±•Ù•±UÁ5•ÍÍ…”è€‰íÕÍ•Éôµ•¹…Á…¤€¨©Q…¡…Àí±•Ù•±ô¨¨¸ˆ°(€€€™•…ÑÕÉ•±±½İ•è€‰¥‰•¹…É­…¸èÙ•ÉÍ¤íÁ±…¹ô…¹‘„‰½±• Õ¹„í™•…ÑÕÉ•ô¸ˆ°(€€€™•…ÑÕÉ••¹¥•è€‰¥­Õ¹¤èÙ•ÉÍ¤íÁ±…¹ô…¹‘„‰•±Õ´‰½±• Õ¹„í™•…ÑÕÉ•ô°…Ñ…ÔÁ•¹•Í…¡…¸µ…Í¥ ‰•±Õ´Í•±•Í…¤¸ˆ°(€€€µ½‘Õ±•¥Í…‰±•è€‰5½‘Õ°í™•…ÑÕÉ•ô‘¥µ…Ñ¥­…¸Õ¹ÑÕ¬Á•±…å…¸¥¹¤¸A•¹ÕÉÕÌ‰½±• µ•¹…­Ñ¥™­…¹¹å„µ•±…±Õ¤€½‘…Í¡‰½…É‘€¸ˆ°(€€€…‘µ¥¹=¹±äè€‰!…¹å„Á•¹ÕÉÕÌÍ•ÉÙ•È‰½±• Õ¹„…É…¡…¸¥¹¤¸ˆ°(€€€…‘µ¥¹A±…¹UÁ‘…Ñ•è€‰íÕÍ•Éô­¥¹¤Á…‘„íÁ±…¹ô¸A•¹•Í…¡…¸èíÍÑ…ÑÕÍô¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‰!…¤¸M…å„µ•¹å½­½¹œ‰…¹å…¬‰…¡…Í„¸Õ¹„€½¡•±Á€Õ¹ÑÕ¬±¥¡…Ğ™Õ¹Í¤Í…å„¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸1…Ñ•¹Í¤]•‰M½­•Ğèí±…Ñ•¹åõµÌ¸ˆ°(€€€É•ÅÕ•ÍÑMÑ…ÑÕÍ•Ìèì(€€€€€…ÁÁÉ½Ù•è€‰‘¥±Õ±ÕÍ­…¸ˆ°(€€€€€Á•¹‘¥¹œè€‰µ•¹Õ¹Ôˆ°(€€€€€É•©•Ñ•è€‰‘¥Ñ½±…¬ˆ(€€€ô°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‰5…­±Õµ…Ğ‰½Ğˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‰5…­±Õµ…ĞÍ•ÉÙ•Èˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‰5…­±Õµ…ĞÁ•¹Õ¹„ˆ°(€€€…Ù…Ñ…ÉQ¥Ñ±”è€‰Ù…Ñ…ÈíÕÍ•Éôˆ°(€€€¡½¥•I•Á±äè€‰M…å„Á¥±¥ èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‰U¹‘¥…¸ˆ°(€€€Á½±±½½Ñ•Èè€‰U¹‘¤‘•¹…¸É•…­Í¤‘¤‰…İ… ¸ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‰A•¹ÕµÕµ…¸‘¥¡…¹Ñ…È¸ˆ°(€€€¹½Õ¥±è€‰É…¡…¸¥¹¤¡…¹å„‰½±• ‘¥Õ¹…­…¸‘…±…´Í•ÉÙ•È¸ˆ°(€€€É•…Ñ•‘Ğè€‰¥¥ÁÑ„ˆ°(€€€©½¥¹•‘Ğè€‰¥Í•ÉÑ…¤ˆ°(€€€½İ¹•Èè€‰A•µ¥±¥¬ˆ°(€€€µ•µ‰•ÉÌè€‰¡±¤ˆ°(€€€¡…¹¹•±Ìè€‰M…±ÕÉ…¸ˆ°(€€€É½±•Ìè€‰A•É…¹…¸ˆ°(€€€ÕÁÑ¥µ”è€‰5…Í„¡¥‘ÕÀˆ°(€€€Á±…¹9…µ•Ìèì(€€€€€™É•”è€‰A•ÉÕµ„ˆ°(€€€€€ÍÑ…ÉÑ•Èè€‰MÑ…ÉÑ•Èˆ°(€€€€€‰…Í¥Œè€‰	…Í¥Œˆ°(€€€€€Á±ÕÌè€‰A±ÕÌˆ°(€€€€€ÁÉ•µ¥Õ´è€‰AÉ•µ¥Õ´ˆ°(€€€€€É•…Ñ½Èè€‰É•…Ñ½Èˆ°(€€€€€ÁÉ¼è€‰AÉ¼ˆ°(€€€€€½µµÕ¹¥Ñäè€‰½µµÕ¹¥Ñäˆ°(€€€€€ÍÑÕ‘•¹Ğè€‰A•±…©…Èˆ°(€€€€€‰ÕÍ¥¹•ÍÌè€‰	ÕÍ¥¹•ÍÌˆ°(€€€€€•¹Ñ•ÉÁÉ¥Í”è€‰¹Ñ•ÉÁÉ¥Í”ˆ(€€€ô°(€€€ÍÑ…ÑÕÍ•Ìèì(€€€€€¹½¹”è€‰Ñ¥…‘„ˆ°(€€€€€Á•¹‘¥¹œè€‰µ•¹Õ¹Ôˆ°(€€€€€Ù•É¥™¥•è€‰‘¥Í…¡­…¸ˆ(€€€ô(€ô°(€¥èì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰%¹‘½¹•Í¥…¸ˆ°(€€€¡•±ÁQ¥Ñ±”è€‰A•É¥¹Ñ… ‰½Ğˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‰	…¡…Í„¹‘„Í•­…É…¹œ	…¡…Í„%¹‘½¹•Í¥„¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‰Y•ÉÍ¤Ñ•ÉÍ•‘¥„ˆ°(€€€µåA±…¹Q¥Ñ±”è€‰Y•ÉÍ¤¹‘„ˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‰Y•ÉÍ¤Í……Ğ¥¹¤èíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‰Y•É¥™¥­…Í¤èíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‰!…¹å„Á•¹•±½±„Í•ÉÙ•Èå…¹œ‘…Á…Ğµ•µ…­…¤Á•É¥¹Ñ… ¥¹¤¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‰!…¤¸M…å„µ•¹‘Õ­Õ¹œ‰…¹å…¬‰…¡…Í„¸Õ¹…­…¸€½¡•±Á€Õ¹ÑÕ¬µ•±¥¡…Ğ™¥ÑÕÈÍ…å„¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸1…Ñ•¹Í¤]•‰M½­•Ğèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‰%¹™½Éµ…Í¤‰½Ğˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‰%¹™½Éµ…Í¤Í•ÉÙ•Èˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‰%¹™½Éµ…Í¤Á•¹Õ¹„ˆ°(€€€¡½¥•I•Á±äè€‰M…å„Á¥±¥ èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‰A½±±¥¹œˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‰A•¹ÕµÕµ…¸‘¥­¥É¥´¸ˆ(€ô°(€Ñ èì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰Q¡…¤ˆ°(€€€¡•±ÁQ¥Ñ±”è€‹‚â‚âÏ‚â«‚âÇ‚æ#‚â‚âk‚â·‚â\ˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‹‚âW‚âÇ‚æ'‚â‚â‚æ#‚âË‚âƒ‚âË‚â§‚âË‚æ‚âo‚æ‚âg‚âƒ‚âË‚â§‚âË‚æ‚â_‚â‹‚æ‚â—‚æ'‚âœˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‹‚æ‚âŸ‚â·‚â‚æ3‚â+‚âÇ‚âg‚â_‚â×‚æ#‚â‡‚âÔˆ°(€€€µåA±…¹Q¥Ñ±”è€‹‚æ‚âŸ‚â·‚â‚æ3‚â+‚âÇ‚âg‚â‚â·‚â‚â‚âã‚âLˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‹‚æ‚âŸ‚â·‚â‚æ3‚â+‚âÇ‚âg‚âo‚âÇ‚â#‚â#‚âã‚âk‚âÇ‚âdèíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‹‚â‚âË‚â‚â‹‚âß‚âg‚â‹‚âÇ‚âdèíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‹‚æ‚â'‚â{‚âË‚âÃ‚âs‚âç‚æ'‚â#‚âÇ‚âS‚â‚âË‚â‚æ‚â/‚âÓ‚â‚æ3‚â‚æ‚âŸ‚â·‚â‚æ3‚æ‚â_‚æ#‚âË‚âg‚âÇ‚æ'‚âg‚â_‚â×‚æ#‚æ‚â+‚æ'‚â‚âÏ‚â«‚âÇ‚æ#‚â‚âg‚â×‚æ'‚æ‚âS‚æ$ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‹‚â«‚âŸ‚âÇ‚â«‚âS‚âÔƒ‚â'‚âÇ‚âg‚â‚â·‚â‚â‚âÇ‚âk‚â¯‚â—‚âË‚â‹‚âƒ‚âË‚â§‚âÈƒ‚æ‚â+‚æ$€½¡•±Á€ƒ‚æ‚â{‚âß‚æ#‚â·‚âS‚âç‚â‚âŸ‚âË‚â‡‚â«‚âË‚â‡‚âË‚â‚â[‚â‚â·‚â‚â'‚âÇ‚âdˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸]•‰M½­•Ğ±…Ñ•¹äèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‹‚â‚æ'‚â·‚â‡‚âç‚â—‚âk‚â·‚â\ˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‹‚â‚æ'‚â·‚â‡‚âç‚â—‚æ‚â/‚âÓ‚â‚æ3‚â‚æ‚âŸ‚â·‚â‚æ0ˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‹‚â‚æ'‚â·‚â‡‚âç‚â—‚âs‚âç‚æ'‚æ‚â+‚æ$ˆ°(€€€¡½¥•I•Á±äè€‹‚â'‚âÇ‚âg‚æ‚â—‚âß‚â·‚âèí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‹‚æ‚â{‚â”ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‹‚â«‚æ#‚â‚âo‚â‚âÃ‚â‚âË‚â£‚æ‚â—‚æ'‚âœˆ(€ô°(€©„èì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰)…Á…¹•Í”ˆ°(€€€¡•±ÁQ¥Ñ±”è€‰	½Ğƒ
Ï{Ï$ˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‹¢¢¢ª{
Kš^—šr³¢ª{¯¢¢·–ºk_û_ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‹–"§R£Ÿ7
/_§Ìˆ°(€€€µåA±…¹Q¥Ñ±”è€‹«»_§Ìˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‹>û–r£»_§ÌèíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‹¢ª7¢¢ğèíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‹O»
Ï{Ï'¿
×óCóº‡B¢»ÿ’öÿR£Ÿ7ûgˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‹O
O¯‡¿–’k¢¢¢ª{¯–¾û–şs_›ûg	€½¡•±Á€ƒŸš¦¢÷
KŠë¢ª7Ÿ7ûgˆ°(€€€Á¥¹I•Á±äè€‰A½¹Ÿ	]•‰M½­•Ğƒ³
“Ï
Üèí±…Ñ•¹åõµÏˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‰	½Ğƒš–‚Äˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‹
×óCóš–‚Äˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‹›ó
Ûóš–‚Äˆ°(€€€¡½¥•I•Á±äè€‹O
3
K¦ãÏûdèí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‹š*W– ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‹+~—
'o
K¦’ş‡_û_ˆ(€ô°(€­¼èì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰-½É•…¸ˆ°(€€€¡•±ÁQ¥Ñ±”è€‹®Òƒ®ª®‚ç²ZĞˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‹²Zã²ZÓªÂ ƒ¶VsªÖ·²ZÓ®†pƒ²“²‚W®Bc²^#²*×®.#®.¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‹²
³²j¤ƒªÂ®*—¶Vpƒ®Ê²‚ˆ°(€€€µåA±…¹Q¥Ñ±”è€‹®
Ğƒ®Ê²‚ˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‹¶b²z°ƒ®Ê²‚èíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‹²vã²štèíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‹²s®ÊƒªÒ®š³²zC®0ƒ²vĞƒ®ª®‚ç²ZÓ®–ğƒ²
³²j§¶V€ƒ²"`ƒ²z#²*×®.#®.¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‹²V#®W¶Vc²ã²jP¸ƒ²^³®~°ƒ²Zã²ZÓ®–ğƒ²²nC¶V§®.#®.¸€½¡•±Á€ƒ®†pƒªâÃ®*—²vƒ¶fW²vã¶Vc²ã²jP¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸]•‰M½­•Ğƒ²²^Àƒ².sªÂèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‹®Òƒ²‚W®ÎĞˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‹²s®Êƒ²‚W®ÎĞˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‹²
³²j§²z@ƒ²‚W®ÎĞˆ°(€€€¡½¥•I•Á±äè€‹²‚pƒ²ƒ¶w²v èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‹¶"³¶Fpˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‹ªÎ×²²
³¶V·²vƒ®ÎÓ®#²*×®.#®.¸ˆ(€ô°(€•Ìèì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰MÁ…¹¥Í ˆ°(€€€¡•±ÁQ¥Ñ±”è€‰½µ…¹‘½Ì‘•°‰½Ğˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‰QÔ¥‘¥½µ„…¡½É„•Ì•ÍÁ‡Å½°¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‰Y•ÉÍ¥½¹•Ì‘¥ÍÁ½¹¥‰±•Ìˆ°(€€€µåA±…¹Q¥Ñ±”è€‰QÔÙ•ÉÍ§Í¸ˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‰Y•ÉÍ§Í¸…ÑÕ…°èíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‰Y•É¥™¥…§Í¸èíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‰M½±¼±½Ì…‘µ¥¹¥ÍÑÉ…‘½É•Ì‘•°Í•ÉÙ¥‘½ÈÁÕ•‘•¸ÕÍ…È•ÍÑ”½µ…¹‘¼¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‰!½±„¸M½Á½ÉÑ¼µÕ¡½Ì¥‘¥½µ…Ì¸UÍ„€½¡•±Á€Á…É„Ù•Èµ¥Ì™Õ¹¥½¹•Ì¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸1…Ñ•¹¥„]•‰M½­•Ğèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‰%¹™½Éµ…§Í¸‘•°‰½Ğˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‰%¹™½Éµ…§Í¸‘•°Í•ÉÙ¥‘½Èˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‰%¹™½Éµ…§Í¸‘•°ÕÍÕ…É¥¼ˆ°(€€€¡½¥•I•Á±äè€‰±¥©¼èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‰¹Õ•ÍÑ„ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‰¹Õ¹¥¼•¹Ù¥…‘¼¸ˆ(€ô°(€™Èèì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰É•¹ ˆ°(€€€¡•±ÁQ¥Ñ±”è€‰½µµ…¹‘•Ì‘Ô‰½Ğˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‰Y½ÑÉ”±…¹Õ”•ÍĞµ…¥¹Ñ•¹…¹Ğ±”™É…»…¥Ì¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‰Y•ÉÍ¥½¹Ì‘¥ÍÁ½¹¥‰±•Ìˆ°(€€€µåA±…¹Q¥Ñ±”è€‰Y½ÑÉ”Ù•ÉÍ¥½¸ˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‰Y•ÉÍ¥½¸…ÑÕ•±±”€èíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‰[¥É¥™¥…Ñ¥½¸€èíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‰M•Õ±Ì±•Ì•ÍÑ¥½¹¹…¥É•Ì‘ÔÍ•ÉÙ•ÕÈÁ•ÕÙ•¹ĞÕÑ¥±¥Í•È•ÑÑ”½µµ…¹‘”¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‰	½¹©½ÕÈ¸)”ÁÉ•¹‘Ì•¸¡…É”Á±ÕÍ¥•ÕÉÌ±…¹Õ•Ì¸UÑ¥±¥Í•è€½¡•±Á€Á½ÕÈÙ½¥Èµ•Ì™½¹Ñ¥½¹Ì¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸1…Ñ•¹”]•‰M½­•Ğ€èí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‰%¹™½Éµ…Ñ¥½¹Ì‘Ô‰½Ğˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‰%¹™½Éµ…Ñ¥½¹Ì‘ÔÍ•ÉÙ•ÕÈˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‰%¹™½Éµ…Ñ¥½¹ÌÕÑ¥±¥Í…Ñ•ÕÈˆ°(€€€¡½¥•I•Á±äè€‰)”¡½¥Í¥Ì€èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‰M½¹‘…”ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‰¹¹½¹”•¹Ù½ç¥”¸ˆ(€ô°(€‘”èì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰•Éµ…¸ˆ°(€€€¡•±ÁQ¥Ñ±”è€‰	½Ğµ	•™•¡±”ˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‰•¥¹”MÁÉ…¡”¥ÍĞ©•ÑéĞ•ÕÑÍ ¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‰Y•É›ñ‰…É”Y•ÉÍ¥½¹•¸ˆ°(€€€µåA±…¹Q¥Ñ±”è€‰•¥¹”Y•ÉÍ¥½¸ˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‰­ÑÕ•±±”Y•ÉÍ¥½¸èíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‰Y•É¥™¥é¥•ÉÕ¹œèíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‰9ÕÈM•ÉÙ•Èµ5…¹…•È¯Ù¹¹•¸‘¥•Í•¸	•™•¡°Ù•Éİ•¹‘•¸¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‰!…±±¼¸% Õ¹Ñ•ÉÍÓñÑé”Ù¥•±”MÁÉ…¡•¸¸9ÕÑé”€½¡•±Á€°Õ´µ•¥¹”Õ¹­Ñ¥½¹•¸éÔÍ•¡•¸¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸]•‰M½­•Ğµ1…Ñ•¹èèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‰	½Ğµ%¹™½Éµ…Ñ¥½¹•¸ˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‰M•ÉÙ•Èµ%¹™½Éµ…Ñ¥½¹•¸ˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‰	•¹ÕÑé•É¥¹™½Éµ…Ñ¥½¹•¸ˆ°(€€€¡½¥•I•Á±äè€‰% ß‘¡±”èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‰Uµ™É…”ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‰¹¯ñ¹‘¥Õ¹œ•Í•¹‘•Ğ¸ˆ(€ô°(€…Èèì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰É…‰¥Œˆ°(€€€¡•±ÁQ¥Ñ±”è€‹bf#bŸfbÄƒbŸfb£f#b¨ˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‹b«fƒb«bëf+f+bÄƒfbëb«fƒb—ff$ƒbŸfbçbÇb£f+b¤¸ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‹bŸfb—b×b¿bŸbÇbŸb¨ƒbŸffb«bŸb·b¤ˆ°(€€€µåA±…¹Q¥Ñ±”è€‹b—b×b¿bŸbÇfˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‹bŸfb—b×b¿bŸbÄƒbŸfb·bŸff(èíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‹bŸfb«b·ffèíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‹f+fffƒffb¿f+bÇf(ƒbŸfb»bŸb¿fƒffbÜƒbŸbÏb«b»b¿bŸfƒfbÃbœƒbŸfbfbÄ¸ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‹fbÇb·b£bŸf,¸ƒbb¿bçfƒbçb¿b¤ƒfbëbŸb¨¸ƒbŸbÏb«b»b¿f€½¡•±Á€ƒfbÇb“f+b¤ƒbŸfff+bËbŸb¨¸ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸ƒbËff]•‰M½­•Ğèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‹fbçff#fbŸb¨ƒbŸfb£f#b¨ˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‹fbçff#fbŸb¨ƒbŸfb»bŸb¿fˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‹fbçff#fbŸb¨ƒbŸffbÏb«b»b¿fˆ°(€€€¡½¥•I•Á±äè€‹bb»b«bŸbÄèí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‹b«b×f#f+b¨ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‹b«fƒb—bÇbÏbŸfƒbŸfb—bçfbŸf¸ˆ(€ô°(€¡¤èì(€€€€¸¸¹•¸°(€€€±…¹Õ…•9…µ”è€‰!¥¹‘¤ˆ°(€€€¡•±ÁQ¥Ñ±”è€‹‚’³‚–'‚’|ƒ‚’W‚’»‚’û‚’‚’„ˆ°(€€€±…¹Õ…•UÁ‘…Ñ•è€‹‚’‚’«‚’W‚– ƒ‚’·‚’û‚’ß‚’øƒ‚’‚’°ƒ‚’ç‚’ÿ‚’‚’›‚– ƒ‚’ç‚–#‚–ˆ°(€€€Á±…¹ÍQ¥Ñ±”è€‹‚’'‚’«‚’Ë‚’³‚–7‚’œƒ‚’ã‚’‚’ã‚–7‚’W‚’Ã‚’Œˆ°(€€€µåA±…¹Q¥Ñ±”è€‹‚’‚’«‚’W‚’øƒ‚’ã‚’‚’ã‚–7‚’W‚’Ã‚’Œˆ°(€€€ÕÉÉ•¹ÑA±…¸è€‹‚’×‚’Ã‚–7‚’“‚’»‚’û‚’ ƒ‚’ã‚’‚’ã‚–7‚’W‚’Ã‚’ŒèíÁ±…¹ôˆ°(€€€Ù•É¥™¥…Ñ¥½¹MÑ…ÑÕÌè€‹‚’ã‚’“‚–7‚’¿‚’û‚’«‚’ èíÍÑ…ÑÕÍôˆ°(€€€…‘µ¥¹=¹±äè€‹‚’W‚–‚’×‚’Èƒ‚’ã‚’Ã‚–7‚’×‚’Àƒ‚’»‚–#‚’£‚–‚’s‚’Àƒ‚’‚’àƒ‚’W‚’»‚’û‚’‚’„ƒ‚’W‚’øƒ‚’'‚’«‚’¿‚–/‚’\ƒ‚’W‚’Àƒ‚’ã‚’W‚’“‚–ƒ‚’ç‚–#‚’‚–ˆ°(€€€µ•¹Ñ¥½¹I•Á±äè€‹‚’£‚’»‚’ã‚–7‚’“‚–‚–ƒ‚’»‚–#‚’ƒ‚’W‚’ ƒ‚’·‚’û‚’ß‚’û‚’O‚’ƒ‚’W‚’øƒ‚’ã‚’»‚’Ã‚–7‚’—‚’ ƒ‚’W‚’Ã‚’“‚’øƒ‚’ç‚–‚’‚–ƒ‚’»‚–‚’Ã‚– ƒ‚’ã‚–‚’×‚’ÿ‚’Ÿ‚’û‚’?‚’ƒ‚’›‚–‚’[‚’£‚–ƒ‚’W‚–ƒ‚’Ë‚’ÿ‚’<€½¡•±Á€ƒ‚’'‚’«‚’¿‚–/‚’\ƒ‚’W‚’Ã‚–‚’‚–ˆ°(€€€Á¥¹I•Á±äè€‰A½¹œ¸]•‰M½­•Ğ±…Ñ•¹äèí±…Ñ•¹åõµÌ¸ˆ°(€€€‰½Ñ%¹™½Q¥Ñ±”è€‹‚’³‚–'‚’|ƒ‚’s‚’û‚’£‚’W‚’û‚’Ã‚– ˆ°(€€€Í•ÉÙ•É%¹™½Q¥Ñ±”è€‹‚’ã‚’Ã‚–7‚’×‚’Àƒ‚’s‚’û‚’£‚’W‚’û‚’Ã‚– ˆ°(€€€ÕÍ•É%¹™½Q¥Ñ±”è€‹‚’¿‚–‚’s‚’Àƒ‚’s‚’û‚’£‚’W‚’û‚’Ã‚– ˆ°(€€€¡½¥•I•Á±äè€‹‚’»‚–#‚’ƒ‚’k‚–‚’£‚’“‚’øƒ‚’ç‚–‚’èí¡½¥•ôˆ°(€€€Á½±±Q¥Ñ±”è€‹‚’»‚’“‚’›‚’û‚’ ˆ°(€€€…¹¹½Õ¹•M•¹Ğè€‹‚’c‚–/‚’ß‚’‚’øƒ‚’·‚–‚’pƒ‚’›‚– ƒ‚’_‚’#‚–ˆ(€ô)ôì()™Õ¹Ñ¥½¸¹½Éµ…±¥é•1…¹Õ…”¡±…¹Õ…”¤ì(€É•ÑÕÉ¸‘¥Ñ¥½¹…É¥•Ím±…¹Õ…•t€ü±…¹Õ…”€è€‰•¸ˆì)ô()™Õ¹Ñ¥½¸™É½µ¥Í½É‘1½…±”¡±½…±”¤ì(€¥˜€ …±½…±”¤ì(€€€É•ÑÕÉ¸€‰•¸ˆì(€ô((€½¹ÍĞ¹½Éµ…±¥é•€ô±½…±”¹Ñ½1½İ•É…Í” ¤ì(€½¹ÍĞ•á…Ğ€ô¹½Éµ…±¥é•¹ÍÁ±¥Ğ ˆ´ˆ¥lÁtì((€¥˜€¡‘¥Ñ¥½¹…É¥•Ím•á…Ñt¤ì(€€€É•ÑÕÉ¸•á…Ğì(€ô((€É•ÑÕÉ¸€‰•¸ˆì)ô()™Õ¹Ñ¥½¸‘•Ñ•Ñ1…¹Õ…”¡Ñ•áĞ¤ì(€¥˜€ ½mqÔÌĞÀÀµqÔå™™™t¼¹Ñ•ÍĞ¡Ñ•áĞ¤¤ì(€€€É•ÑÕÉ¸€‰é ˆì(€ô((€¥˜€ ½mqÔÌÀĞÀµqÔÌÁ™™t¼¹Ñ•ÍĞ¡Ñ•áĞ¤¤ì(€€€É•ÑÕÉ¸€‰©„ˆì(€ô((€¥˜€ ½mqÕ…ŒÀÀµqÕİ…™t¼¹Ñ•ÍĞ¡Ñ•áĞ¤¤ì(€€€É•ÑÕÉ¸€‰­¼ˆì(€ô((€¥˜€ ½mqÔÁ”ÀÀµqÔÁ”İ™t¼¹Ñ•ÍĞ¡Ñ•áĞ¤¤ì(€€€É•ÑÕÉ¸€‰Ñ ˆì(€ô((€¥˜€ ½mqÔÀØÀÀµqÔÀÙ™™t¼¹Ñ•ÍĞ¡Ñ•áĞ¤¤ì(€€€É•ÑÕÉ¸€‰…Èˆì(€ô((€¥˜€ ½mqÔÀäÀÀµqÔÀäİ™t¼¹Ñ•ÍĞ¡Ñ•áĞ¤¤ì(€€€É•ÑÕÉ¸€‰¡¤ˆì(€ô((€¥˜€ (€€€€½qˆ¡Í…å…ñ…¹‘…ñ‰½±•¡ñÑ¥‘…­ñÑ•É¥µ„­…Í¥¡ñÍ•±…µ…Ññ‰…¡…Í…ñÁ•±…©…ÉñÁ•ÉÕµ…ñÍå…É¥­…Ññ‰…å…È¥qˆ½¤¹Ñ•ÍĞ (€€€€€Ñ•áĞ(€€€€¤(€€¤ì(€€€É•ÑÕÉ¸€‰µÌˆì(€ô((€É•ÑÕÉ¸€‰•¸ˆì)ô()™Õ¹Ñ¥½¸•ÑY…±Õ”¡‘¥Ñ¥½¹…Éä°­•ä¤ì(€É•ÑÕÉ¸­•ä¹ÍÁ±¥Ğ ˆ¸ˆ¤¹É•‘Õ” ¡Ù…±Õ”°Á…ÉĞ¤€ôøì(€€€¥˜€ …Ù…±Õ”ñğÑåÁ•½˜Ù…±Õ”€„ôô€‰½‰©•Ğˆ¤ì(€€€€€É•ÑÕÉ¸Õ¹‘•™¥¹•ì(€€€ô((€€€É•ÑÕÉ¸Ù…±Õ•mÁ…ÉÑtì(€ô°‘¥Ñ¥½¹…Éä¤ì)ô()™Õ¹Ñ¥½¸¥¹Ñ•ÉÁ½±…Ñ”¡Ñ•µÁ±…Ñ”°Ù…É¥…‰±•Ì¤ì(€É•ÑÕÉ¸Ñ•µÁ±…Ñ”¹É•Á±…” ½qì¡qÜ¬¥qô½œ°€¡|°¹…µ”¤€ôøì(€€€É•ÑÕÉ¸Ù…É¥…‰±•Ím¹…µ•t€ôôôÕ¹‘•™¥¹•€üì‘í¹…µ•õõ€€èMÑÉ¥¹œ¡Ù…É¥…‰±•Ím¹…µ•t¤ì(€ô¤ì)ô()™Õ¹Ñ¥½¸Ğ¡±…¹Õ…”°­•ä°Ù…É¥…‰±•Ì€ôíô¤ì(€½¹ÍĞ±…¹œ€ô¹½Éµ…±¥é•1…¹Õ…”¡±…¹Õ…”¤ì(€½¹ÍĞ‘¥Ñ¥½¹…Éä€ô‘¥Ñ¥½¹…É¥•Ím±…¹tì(€½¹ÍĞ™…±±‰…¬€ô‘¥Ñ¥½¹…É¥•Ì¹•¸ì(€½¹ÍĞÑ•µÁ±…Ñ”€ô•ÑY…±Õ”¡‘¥Ñ¥½¹…Éä°­•ä¤ñğ•ÑY…±Õ”¡™…±±‰…¬°­•ä¤ñğ­•äì((€¥˜€¡ÑåÁ•½˜Ñ•µÁ±…Ñ”€„ôô€‰ÍÑÉ¥¹œˆ¤ì(€€€É•ÑÕÉ¸­•äì(€ô((€É•ÑÕÉ¸¥¹Ñ•ÉÁ½±…Ñ”¡Ñ•µÁ±…Ñ”°Ù…É¥…‰±•Ì¤ì)ô()µ½‘Õ±”¹•áÁ½ÉÑÌ€ôì(€MUAA=IQ}19UL°(€‘•Ñ•Ñ1…¹Õ…”°(€‘¥Ñ¥½¹…É¥•Ì°(€™É½µ¥Í½É‘1½…±”°(€¹½Éµ…±¥é•1…¹Õ…”°(€Ğ)ôì(