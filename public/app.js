const localeText = {
  zh: {
    brand: "团团熊猫",
    navPlans: "版本",
    navFeatures: "功能",
    navLevels: "等级",
    navCommands: "指令",
    navDeploy: "控制台",
    languageLabel: "网页语言",
    heroEyebrow: "Discord.js 多语言机器人",
    heroText: "温柔、可爱、功能丰富。等级图片、管理、游戏、音乐、工单与多语言服务，都在同一只熊猫里。",
    invite: "邀请机器人",
    viewCommands: "打开控制台",
    languagesStat: "机器人语言",
    commandsStat: "指令组",
    plansStat: "服务版本",
    checking: "检测中",
    statusStat: "运行状态",
    levelHeading: "每一次升级，都有一张专属熊猫图片",
    levelText: "聊天获得经验，升级自动生成图片。付费版本拥有更高倍率、排行榜、颜色、简介与主题定制。",
    levelLabel: "等级",
    multiplierLabel: "倍率",
    plansHeading: "十一个方案，各有清楚的成长路径",
    plansIntro: "每个付费方案还有五级会员成长；学生版和企业版需要验证。",
    featuresHeading: "按版本查看已解锁功能",
    businessHeading: "为持续运营准备的基础能力",
    commandsHeading: "所有指令一眼就能找到",
    allPlans: "全部版本",
    noCommands: "没有找到符合条件的指令。",
    languagesHeading: "网站三语，机器人支持十二种语言",
    deployHeading: "为持续在线与自动部署做好准备",
    deployText: "Docker 健康检查、自动重启、日志轮替和 GitHub Actions 部署流程都已经配置完成。",
    footer: "团团熊猫，温柔陪伴每一个服务器。",
    online: "在线",
    websiteOnline: "网页在线",
    offline: "暂时离线",
    searchPlaceholder: "搜索指令，例如 music、game、ticket",
    verified: "需要验证",
    featured: "推荐",
    perMonth: "/月"
  },
  en: {
    brand: "Tuantuan Panda",
    navPlans: "Plans",
    navFeatures: "Features",
    navLevels: "Levels",
    navCommands: "Commands",
    navDeploy: "Dashboard",
    languageLabel: "Website language",
    heroEyebrow: "A multilingual Discord.js bot",
    heroText: "Gentle, cute, and genuinely useful. Illustrated levels, moderation, games, music, tickets, and multilingual support in one panda.",
    invite: "Invite bot",
    viewCommands: "Open dashboard",
    languagesStat: "bot languages",
    commandsStat: "command groups",
    plansStat: "service plans",
    checking: "Checking",
    statusStat: "service status",
    levelHeading: "Every level-up earns a personal panda card",
    levelText: "Chat to earn XP and generate a new image when you level up. Paid plans add higher multipliers, leaderboards, colors, bios, and themes.",
    levelLabel: "level",
    multiplierLabel: "multiplier",
    plansHeading: "Eleven plans with a clear growth path",
    plansIntro: "Every paid plan includes five membership levels. Student and Enterprise require verification.",
    featuresHeading: "See what each plan unlocks",
    businessHeading: "A foundation built for ongoing operations",
    commandsHeading: "Every command, easy to discover",
    allPlans: "All plans",
    noCommands: "No matching commands found.",
    languagesHeading: "A trilingual website and twelve bot languages",
    deployHeading: "Ready for continuous uptime and automated deployment",
    deployText: "Docker health checks, automatic restarts, log rotation, and a GitHub Actions deployment workflow are already configured.",
    footer: "Tuantuan Panda, gentle company for every server.",
    online: "Online",
    websiteOnline: "Website online",
    offline: "Offline",
    searchPlaceholder: "Search commands, such as music, game, ticket",
    verified: "Verification required",
    featured: "Recommended",
    perMonth: "/month"
  },
  ms: {
    brand: "Tuantuan Panda",
    navPlans: "Pelan",
    navFeatures: "Fungsi",
    navLevels: "Tahap",
    navCommands: "Arahan",
    navDeploy: "Papan kawalan",
    languageLabel: "Bahasa laman web",
    heroEyebrow: "Bot Discord.js pelbagai bahasa",
    heroText: "Lembut, comel dan berguna. Kad tahap bergambar, moderasi, permainan, muzik, tiket dan sokongan pelbagai bahasa dalam satu panda.",
    invite: "Jemput bot",
    viewCommands: "Buka papan kawalan",
    languagesStat: "bahasa bot",
    commandsStat: "kumpulan arahan",
    plansStat: "pelan perkhidmatan",
    checking: "Memeriksa",
    statusStat: "status perkhidmatan",
    levelHeading: "Setiap kenaikan tahap mendapat kad panda peribadi",
    levelText: "Berbual untuk memperoleh XP dan jana imej baharu apabila naik tahap. Pelan berbayar menambah pengganda, carta, warna, bio dan tema.",
    levelLabel: "tahap",
    multiplierLabel: "pengganda",
    plansHeading: "Sebelas pelan dengan laluan pertumbuhan yang jelas",
    plansIntro: "Setiap pelan berbayar mempunyai lima tahap keahlian. Student dan Enterprise memerlukan pengesahan.",
    featuresHeading: "Lihat fungsi yang dibuka oleh setiap pelan",
    businessHeading: "Asas untuk operasi berterusan",
    commandsHeading: "Semua arahan mudah ditemui",
    allPlans: "Semua pelan",
    noCommands: "Tiada arahan yang sepadan.",
    languagesHeading: "Laman tiga bahasa dan dua belas bahasa bot",
    deployHeading: "Sedia untuk operasi berterusan dan pelancaran automatik",
    deployText: "Pemeriksaan kesihatan Docker, mula semula automatik, putaran log dan aliran kerja GitHub Actions telah dikonfigurasi.",
    footer: "Tuantuan Panda, teman lembut untuk setiap pelayan.",
    online: "Dalam talian",
    websiteOnline: "Laman dalam talian",
    offline: "Luar talian",
    searchPlaceholder: "Cari arahan seperti music, game, ticket",
    verified: "Pengesahan diperlukan",
    featured: "Disyorkan",
    perMonth: "/bulan"
  }
};

const plans = [
  {
    id: "free",
    name: ["Free 免费版", "Free", "Free Percuma"],
    price: "$0",
    summary: ["适合刚开始的服务器，包含多语言、小游戏与基础等级图片。", "For new servers with multilingual replies, mini games, and illustrated levels.", "Untuk pelayan baharu dengan pelbagai bahasa, permainan mini dan kad tahap."],
    tags: [["基础指令", "等级图片", "1x XP"], ["Core commands", "Rank cards", "1x XP"], ["Arahan asas", "Kad tahap", "1x XP"]]
  },
  {
    id: "starter",
    name: ["Starter 入门版", "Starter", "Starter"],
    price: "$1.99",
    summary: ["适合小型社群，新增排行榜、投票、笔记与会员成长。", "For small communities with leaderboards, polls, notes, and membership progression.", "Untuk komuniti kecil dengan carta, undian, nota dan perkembangan keahlian."],
    tags: [["排行榜", "会员 1–5 级", "1.05x XP"], ["Leaderboards", "Member Lv.1–5", "1.05x XP"], ["Carta", "Ahli Tahap 1–5", "1.05x XP"]]
  },
  {
    id: "basic",
    name: ["Basic 付费版", "Basic", "Basic Berbayar"],
    price: "$4.99",
    summary: ["翻译、提醒和服务器工具，让日常管理更顺手。", "Translation, reminders, and server tools for smoother daily operations.", "Terjemahan, peringatan dan alat pelayan untuk operasi harian."],
    tags: [["翻译", "提醒", "1.1x XP"], ["Translation", "Reminders", "1.1x XP"], ["Terjemahan", "Peringatan", "1.1x XP"]]
  },
  {
    id: "plus",
    name: ["Plus 进阶版", "Plus", "Plus"],
    price: "$6.99",
    summary: ["音乐、等级卡定制、身份组奖励和自定义公告。", "Music, custom rank cards, role rewards, and announcements.", "Muzik, kad tahap tersuai, ganjaran peranan dan pengumuman."],
    tags: [["音乐", "身份组奖励", "1.2x XP"], ["Music", "Role rewards", "1.2x XP"], ["Muzik", "Ganjaran peranan", "1.2x XP"]]
  },
  {
    id: "premium",
    name: ["Premium 高级版", "Premium", "Premium"],
    price: "$9.99",
    featured: true,
    summary: ["完整管理、欢迎、工单、抽奖和自定义指令。", "Complete moderation, welcome, tickets, giveaways, and custom commands.", "Pengurusan, sambutan, tiket, cabutan dan arahan tersuai."],
    tags: [["管理", "工单", "1.35x XP"], ["Moderation", "Tickets", "1.35x XP"], ["Pengurusan", "Tiket", "1.35x XP"]]
  },
  {
    id: "creator",
    name: ["Creator 创作者版", "Creator", "Creator"],
    price: "$14.99",
    summary: ["社交提醒、定时内容、创作者品牌和语音工具。", "Social alerts, scheduled content, creator branding, and voice tools.", "Peringatan sosial, kandungan berjadual, penjenamaan dan alat suara."],
    tags: [["社交提醒", "定时内容", "1.45x XP"], ["Social alerts", "Scheduling", "1.45x XP"], ["Peringatan sosial", "Jadual", "1.45x XP"]]
  },
  {
    id: "pro",
    name: ["Pro 专业版", "Pro", "Pro"],
    price: "$19.99",
    summary: ["AI、工作流自动化、社区分析和经济系统。", "AI, workflow automation, community analytics, and economy.", "AI, automasi aliran kerja, analitik komuniti dan ekonomi."],
    tags: [["AI", "自动化", "1.55x XP"], ["AI", "Automation", "1.55x XP"], ["AI", "Automasi", "1.55x XP"]]
  },
  {
    id: "community",
    name: ["Community 社群版", "Community", "Community"],
    price: "$29.99",
    summary: ["反应身份组、表单、防突袭与多服务器控制。", "Reaction roles, forms, anti-raid, and multi-server control.", "Peranan reaksi, borang, anti-serbuan dan kawalan berbilang pelayan."],
    tags: [["防突袭", "多服务器", "1.65x XP"], ["Anti-raid", "Multi-server", "1.65x XP"], ["Anti-serbuan", "Pelbagai pelayan", "1.65x XP"]]
  },
  {
    id: "student",
    name: ["Student 学生版", "Student", "Student Pelajar"],
    price: "$2.99",
    verified: true,
    summary: ["经验证学生可用的折扣 Premium、AI 和学习工具。", "Discounted Premium, AI, and study tools for verified students.", "Premium, AI dan alat pembelajaran diskaun untuk pelajar disahkan."],
    tags: [["学生验证", "AI", "1.3x XP"], ["Student verification", "AI", "1.3x XP"], ["Pengesahan pelajar", "AI", "1.3x XP"]]
  },
  {
    id: "business",
    name: ["Business 商务版", "Business", "Business"],
    price: "$59.99",
    summary: ["团队控制台、API、审计日志和优先支持。", "Team control center, API access, audit logs, and priority support.", "Pusat kawalan pasukan, API, log audit dan sokongan utama."],
    tags: [["团队面板", "API", "1.8x XP"], ["Team dashboard", "API", "1.8x XP"], ["Papan pasukan", "API", "1.8x XP"]]
  },
  {
    id: "enterprise",
    name: ["Enterprise 企业版", "Enterprise", "Enterprise"],
    price: "Custom",
    verified: true,
    summary: ["面向经验证组织，提供白标、全部模块和自定义额度。", "For verified organizations with white label, every module, and custom limits.", "Untuk organisasi disahkan dengan label putih, semua modul dan had tersuai."],
    tags: [["白标", "自定义额度", "2x XP"], ["White label", "Custom limits", "2x XP"], ["Label putih", "Had tersuai", "2x XP"]]
  }
];

const features = {
  free: [
    ["基础指令", "12 种语言回复", "等级图片", "每日经验", "趣味工具", "小游戏"],
    ["Core commands", "12 reply languages", "Rank card images", "Daily XP", "Fun tools", "Mini games"],
    ["Arahan asas", "12 bahasa balasan", "Imej kad tahap", "XP harian", "Alat hiburan", "Permainan mini"]
  ],
  starter: [
    ["Free 全部功能", "服务器排行榜", "1.05x XP", "投票", "私人笔记", "会员 1–5 级"],
    ["Everything in Free", "Server leaderboard", "1.05x XP", "Polls", "Private notes", "Member levels 1–5"],
    ["Semua dalam Free", "Carta pelayan", "1.05x XP", "Undian", "Nota peribadi", "Tahap ahli 1–5"]
  ],
  basic: [
    ["Starter 全部功能", "1.1x XP", "提醒", "服务器工具", "翻译", "更多用量"],
    ["Everything in Starter", "1.1x XP", "Reminders", "Server tools", "Translation", "Higher limits"],
    ["Semua dalam Starter", "1.1x XP", "Peringatan", "Alat pelayan", "Terjemahan", "Had lebih tinggi"]
  ],
  plus: [
    ["Basic 全部功能", "1.2x XP", "等级卡定制", "音乐", "身份组奖励", "自定义公告"],
    ["Everything in Basic", "1.2x XP", "Rank customization", "Music", "Role rewards", "Custom announcements"],
    ["Semua dalam Basic", "1.2x XP", "Kad tersuai", "Muzik", "Ganjaran peranan", "Pengumuman tersuai"]
  ],
  premium: [
    ["Plus 全部功能", "1.35x XP", "自动管理", "欢迎流程", "工单", "抽奖与自定义指令"],
    ["Everything in Plus", "1.35x XP", "Moderation", "Welcome flows", "Tickets", "Giveaways and custom commands"],
    ["Semua dalam Plus", "1.35x XP", "Pengurusan", "Aliran sambutan", "Tiket", "Cabutan dan arahan tersuai"]
  ],
  creator: [
    ["Premium 全部功能", "1.45x XP", "社交提醒", "定时消息", "创作者品牌", "语音工具"],
    ["Everything in Premium", "1.45x XP", "Social alerts", "Scheduled messages", "Creator branding", "Voice tools"],
    ["Semua dalam Premium", "1.45x XP", "Peringatan sosial", "Mesej berjadual", "Penjenamaan", "Alat suara"]
  ],
  pro: [
    ["Creator 全部功能", "1.55x XP", "AI 聊天", "自动化", "社区分析", "经济系统"],
    ["Everything in Creator", "1.55x XP", "AI chat", "Automations", "Analytics", "Economy"],
    ["Semua dalam Creator", "1.55x XP", "Sembang AI", "Automasi", "Analitik", "Ekonomi"]
  ],
  community: [
    ["Pro 全部功能", "1.65x XP", "反应身份组", "表单", "防突袭", "多服务器控制"],
    ["Everything in Pro", "1.65x XP", "Reaction roles", "Forms", "Anti-raid", "Multi-server control"],
    ["Semua dalam Pro", "1.65x XP", "Peranan reaksi", "Borang", "Anti-serbuan", "Kawalan berbilang pelayan"]
  ],
  student: [
    ["学生身份验证", "1.3x XP", "Premium 功能", "AI 与分析", "学习社群工具", "优先支持"],
    ["Student verification", "1.3x XP", "Premium features", "AI and analytics", "Study-community tools", "Priority support"],
    ["Pengesahan pelajar", "1.3x XP", "Fungsi Premium", "AI dan analitik", "Alat komuniti belajar", "Sokongan utama"]
  ],
  business: [
    ["Community 全部功能", "1.8x XP", "团队控制台", "审计日志", "API", "优先支持"],
    ["Everything in Community", "1.8x XP", "Team dashboard", "Audit logs", "API", "Priority support"],
    ["Semua dalam Community", "1.8x XP", "Papan pasukan", "Log audit", "API", "Sokongan utama"]
  ],
  enterprise: [
    ["Business 全部功能", "2x XP", "白标品牌", "全部模块", "金色等级主题", "自定义额度"],
    ["Everything in Business", "2x XP", "White label", "Every module", "Golden rank theme", "Custom limits"],
    ["Semua dalam Business", "2x XP", "Label putih", "Semua modul", "Tema emas", "Had tersuai"]
  ]
};

const businessItems = [
  [["服务器级订阅", "一个服务器订阅即可让成员共享相应高级功能。"], ["Server subscriptions", "One server subscription shares the matching premium features with its members."], ["Langganan pelayan", "Satu langganan pelayan berkongsi fungsi premium dengan ahlinya."]],
  [["签名付款通知", "付款 webhook 使用 HMAC 签名验证，减少伪造请求。"], ["Signed billing events", "Billing webhooks use HMAC signature verification to reduce forged requests."], ["Acara bil ditandatangani", "Webhook pembayaran menggunakan pengesahan HMAC untuk mengurangkan permintaan palsu."]],
  [["权限与审计", "敏感管理指令有权限检查，关键动作会写入审计记录。"], ["Permissions and audit", "Sensitive commands check permissions and important actions are recorded."], ["Kebenaran dan audit", "Arahan sensitif menyemak kebenaran dan tindakan penting direkodkan."]],
  [["持续在线", "健康检查、自动重启、日志轮替和自动部署已经准备好。"], ["Continuous uptime", "Health checks, automatic restarts, log rotation, and deployment automation are ready."], ["Operasi berterusan", "Pemeriksaan kesihatan, mula semula, putaran log dan pelancaran automatik telah tersedia."]]
];

const commands = [
  ["free", "/help", ["查看指令菜单", "Open the command menu", "Buka menu arahan"]],
  ["free", "/language", ["设置机器人回复语言", "Set the bot reply language", "Tetapkan bahasa balasan bot"]],
  ["free", "/plans", ["比较十一个服务方案", "Compare all eleven plans", "Bandingkan sebelas pelan"]],
  ["free", "/myplan", ["查看自己的版本", "View your current plan", "Lihat pelan semasa anda"]],
  ["free", "/upgrade", ["选择或申请新版本", "Select or request a plan", "Pilih atau mohon pelan"]],
  ["free", "/verify", ["验证学生或企业身份", "Verify Student or Enterprise access", "Sahkan akses Student atau Enterprise"]],
  ["free", "/verification", ["提交、查看和审核身份申请", "Submit, inspect, and review verification applications", "Hantar, periksa dan semak permohonan pengesahan"]],
  ["free", "/data", ["导出或删除个人数据", "Export or delete your personal data", "Eksport atau padam data peribadi anda"]],
  ["free", "/feature", ["检查功能是否解锁", "Check whether a feature is unlocked", "Semak sama ada fungsi dibuka"]],
  ["free", "/subscription", ["查看服务器订阅", "View the server subscription", "Lihat langganan pelayan"]],
  ["free", "/membership", ["查看会员等级、点数和下一个奖励", "View membership level, points, and the next reward", "Lihat tahap keahlian, mata dan ganjaran seterusnya"]],
  ["free", "/dashboard", ["打开服务器控制中心", "Open the server control center", "Buka pusat kawalan pelayan"]],
  ["free", "/ping", ["检查机器人延迟", "Check bot latency", "Semak latensi bot"]],
  ["free", "/botinfo", ["查看运行时间和版本", "View uptime and version", "Lihat masa operasi dan versi"]],
  ["basic", "/serverinfo", ["查看服务器资料", "View server information", "Lihat maklumat pelayan"]],
  ["free", "/userinfo", ["查看成员资料", "View member information", "Lihat maklumat ahli"]],
  ["free", "/avatar", ["查看高清头像", "View a full-size avatar", "Lihat avatar bersaiz penuh"]],
  ["free", "/choose", ["随机选择一个答案", "Pick one option at random", "Pilih satu pilihan secara rawak"]],
  ["starter", "/poll", ["创建多人投票", "Create a community poll", "Cipta undian komuniti"]],
  ["premium", "/announce", ["发送公告卡片", "Send an announcement card", "Hantar kad pengumuman"]],
  ["free", "/fun", ["硬币、骰子和八号球", "Coins, dice, and magic 8-ball", "Syiling, dadu dan bola ajaib"]],
  ["free", "/game", ["猜数字、猜拳与抽牌", "Number, RPS, and card games", "Permainan nombor, RPS dan kad"]],
  ["free", "/rank", ["生成熊猫等级图片", "Generate an illustrated panda rank card", "Jana kad tahap panda bergambar"]],
  ["starter", "/leaderboard", ["查看服务器等级排行榜", "View the server level leaderboard", "Lihat carta tahap pelayan"]],
  ["free", "/daily", ["领取每日经验与连续奖励", "Claim daily XP and streak rewards", "Tuntut XP harian dan ganjaran rentetan"]],
  ["plus", "/profile", ["定制等级卡颜色、简介与主题", "Customize rank card colors, bio, and themes", "Sesuaikan warna, bio dan tema kad tahap"]],
  ["plus", "/music", ["播放、排队和控制音乐", "Play, queue, and control music", "Main, susun dan kawal muzik"]],
  ["starter", "/note", ["新增、查看和删除私人笔记", "Add, list, and delete private notes", "Tambah, lihat dan padam nota peribadi"]],
  ["basic", "/remind", ["创建与查看提醒", "Create and view reminders", "Cipta dan lihat peringatan"]],
  ["premium", "/mod", ["清理、警告、禁言和慢速模式", "Clear, warn, timeout, and slowmode", "Padam, amaran, timeout dan mod perlahan"]],
  ["premium", "/ticket", ["创建和关闭客服工单", "Create and close support tickets", "Cipta dan tutup tiket sokongan"]],
  ["premium", "/welcome", ["设置和预览欢迎消息", "Set and preview welcome messages", "Tetap dan pratonton mesej alu-aluan"]],
  ["premium", "/giveaway", ["创建自动开奖活动", "Create timed giveaways", "Cipta cabutan bertuah bermasa"]],
  ["business", "/audit", ["查看服务器审计记录", "View server audit events", "Lihat acara audit pelayan"]],
  ["enterprise", "/admin-set-plan", ["管理成员版本", "Manage member plans", "Urus pelan ahli"]],
  ["enterprise", "/admin-set-server-plan", ["管理服务器订阅", "Manage server subscriptions", "Urus langganan pelayan"]]
];

const languages = ["English", "华语", "Bahasa Melayu", "Bahasa Indonesia", "ไทย", "日本語", "한국어", "Español", "Français", "Deutsch", "العربية", "हिन्दी"];
const localeIndexes = { zh: 0, en: 1, ms: 2 };
const planAccess = {
  free: ["free"],
  starter: ["free", "starter"],
  basic: ["free", "starter", "basic"],
  plus: ["free", "starter", "basic", "plus"],
  premium: ["free", "starter", "basic", "plus", "premium"],
  creator: ["free", "starter", "basic", "plus", "premium", "creator"],
  pro: ["free", "starter", "basic", "plus", "premium", "creator", "pro"],
  community: ["free", "starter", "basic", "plus", "premium", "creator", "pro", "community"],
  student: ["free", "starter", "basic", "plus", "premium", "student"],
  business: ["free", "starter", "basic", "plus", "premium", "creator", "pro", "community", "business"],
  enterprise: ["free", "starter", "basic", "plus", "premium", "creator", "pro", "community", "student", "business", "enterprise"]
};

const elements = {
  businessGrid: document.querySelector("#business-grid"),
  commandEmpty: document.querySelector("#command-empty"),
  commandGrid: document.querySelector("#command-grid"),
  commandSearch: document.querySelector("#command-search"),
  commandTier: document.querySelector("#command-tier"),
  featurePanel: document.querySelector("#feature-panel"),
  languageList: document.querySelector("#language-list"),
  planGrid: document.querySelector("#plan-grid"),
  siteLanguage: document.querySelector("#site-language"),
  status: document.querySelector("#status-value")
};

const motionAllowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let currentLocale = "zh";
let selectedPlan = "free";
let serviceStatus = null;

function localeIndex() {
  return localeIndexes[currentLocale];
}

function renderPlans() {
  const index = localeIndex();
  elements.planGrid.innerHTML = plans.map((plan) => {
    const badges = plan.tags[index].map((tag) => `<span class="badge">${tag}</span>`).join("");
    const verification = plan.verified ? `<span class="verification-label">${localeText[currentLocale].verified}</span>` : "";
    const featured = plan.featured ? `<span class="featured-label">${localeText[currentLocale].featured}</span>` : "";
    const suffix = plan.price.startsWith("$") && plan.price !== "$0" ? localeText[currentLocale].perMonth : "";
    return `<article class="plan-card ${plan.featured ? "featured" : ""}">
      <div class="plan-heading"><h3>${plan.name[index]}</h3>${featured}</div>
      <div class="price">${plan.price}<small>${suffix}</small></div>
      <p>${plan.summary[index]}</p>${verification}<div class="badge-row">${badges}</div>
    </article>`;
  }).join("");
  enablePlanMotion();
}

function enablePlanMotion() {
  if (!motionAllowed || !window.matchMedia("(pointer: fine)").matches) return;
  document.querySelectorAll(".plan-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -4;
      const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 5;
      card.style.transform = `translateY(-5px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

function renderFeatures() {
  const index = localeIndex();
  const plan = plans.find((entry) => entry.id === selectedPlan);
  elements.featurePanel.innerHTML = `<h3>${plan.name[index]}</h3><p>${plan.summary[index]}</p>
    <ul class="feature-list">${features[selectedPlan][index].map((feature) => `<li><span class="check-mark">✓</span>${feature}</li>`).join("")}</ul>`;
}

function renderBusiness() {
  const index = localeIndex();
  elements.businessGrid.innerHTML = businessItems.map((item) => `<article><strong>${item[index][0]}</strong><p>${item[index][1]}</p></article>`).join("");
}

function renderCommands() {
  const index = localeIndex();
  const query = elements.commandSearch.value.trim().toLocaleLowerCase();
  const tier = elements.commandTier.value;
  const allowed = tier === "all" ? null : planAccess[tier];
  const visible = commands.filter(([requiredTier, name, descriptions]) => {
    const searchable = `${name} ${descriptions.join(" ")}`.toLocaleLowerCase();
    return (!allowed || allowed.includes(requiredTier)) && searchable.includes(query);
  });

  elements.commandGrid.innerHTML = visible.map(([tierName, name, descriptions]) => `<article class="command-card">
    <code>${name}</code><p>${descriptions[index]}</p><span class="badge">${tierName}</span>
  </article>`).join("");
  elements.commandEmpty.hidden = visible.length !== 0;
}

function renderLanguages() {
  elements.languageList.innerHTML = languages.map((language) => `<span>${language}</span>`).join("");
}

function renderStatus() {
  const copy = localeText[currentLocale];
  if (!serviceStatus) {
    elements.status.textContent = copy.checking;
    return;
  }
  elements.status.className = serviceStatus.ready ? "status-online" : "status-web";
  elements.status.textContent = serviceStatus.ready ? copy.online : copy.websiteOnline;
  if (Number.isInteger(serviceStatus.commands)) {
    document.querySelector("#command-count").textContent = serviceStatus.commands;
  }
}

function applyLocale(locale) {
  currentLocale = localeText[locale] ? locale : "zh";
  const copy = localeText[currentLocale];
  document.documentElement.lang = currentLocale === "zh" ? "zh-CN" : currentLocale;
  document.title = `${copy.brand} | Discord`;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = copy[element.dataset.i18n];
    if (value) element.textContent = value;
  });
  elements.commandSearch.placeholder = copy.searchPlaceholder;
  elements.siteLanguage.value = currentLocale;
  try { localStorage.setItem("tuantuan-site-language", currentLocale); } catch {}
  renderPlans();
  renderFeatures();
  renderBusiness();
  renderCommands();
  renderStatus();
}

document.querySelectorAll(".segment[data-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segment[data-plan]").forEach((entry) => entry.classList.remove("active"));
    button.classList.add("active");
    selectedPlan = button.dataset.plan;
    renderFeatures();
  });
});

function updateLevelDemo(multiplier) {
  const xp = Math.round(1837 * multiplier);
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const levelStart = (level - 1) ** 2 * 100;
  const nextLevel = level ** 2 * 100;
  const progress = (xp - levelStart) / (nextLevel - levelStart);

  document.querySelector("#demo-level").textContent = level;
  document.querySelector("#demo-xp").textContent = xp.toLocaleString();
  document.querySelector("#demo-multiplier").textContent = `${multiplier}x`;
  document.querySelector("#demo-progress").style.width = `${Math.max(5, progress * 100)}%`;
}

document.querySelectorAll(".multiplier-tabs .segment").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".multiplier-tabs .segment").forEach((entry) => entry.classList.remove("active"));
    button.classList.add("active");
    updateLevelDemo(Number(button.dataset.multiplier));
  });
});

if (motionAllowed && "IntersectionObserver" in window) {
  document.body.classList.add("motion-ready");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll("[data-reveal]").forEach((section) => observer.observe(section));
} else {
  document.querySelectorAll("[data-reveal]").forEach((section) => section.classList.add("is-visible"));
}

const hero = document.querySelector(".hero");
const heroStars = document.querySelector(".hero-stars");
if (motionAllowed && hero && heroStars && window.matchMedia("(pointer: fine)").matches) {
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 18;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 12;
    heroStars.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });
  hero.addEventListener("pointerleave", () => {
    heroStars.style.transform = "";
  });
}

elements.commandSearch.addEventListener("input", renderCommands);
elements.commandTier.addEventListener("change", renderCommands);
elements.siteLanguage.addEventListener("change", (event) => applyLocale(event.target.value));

fetch("/api/status", { headers: { accept: "application/json" } })
  .then((response) => {
    if (!response.ok) throw new Error("Status endpoint unavailable");
    return response.json();
  })
  .then((status) => {
    serviceStatus = status;
    renderStatus();
  })
  .catch(() => {
    serviceStatus = { ready: false };
    renderStatus();
  });

let initialLocale = "zh";
try {
  initialLocale = localStorage.getItem("tuantuan-site-language") || (navigator.language.toLowerCase().startsWith("ms") ? "ms" : navigator.language.toLowerCase().startsWith("en") ? "en" : "zh");
} catch {}

renderLanguages();
updateLevelDemo(1.35);
applyLocale(initialLocale);
