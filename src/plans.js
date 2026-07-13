const CORE_FEATURES = [
  "basicCommands",
  "triLanguageReplies",
  "infoTools",
  "funTools",
  "miniGames",
  "leveling"
];

function withFeatures(base, ...features) {
  return [...new Set([...base, ...features])];
}

const STARTER_FEATURES = withFeatures(
  CORE_FEATURES,
  "leaderboards",
  "polls",
  "notes"
);
const BASIC_FEATURES = withFeatures(
  STARTER_FEATURES,
  "reminders",
  "serverTools",
  "translation"
);
const PLUS_FEATURES = withFeatures(
  BASIC_FEATURES,
  "profileCustomization",
  "music",
  "customAnnouncements",
  "roleRewards"
);
const PREMIUM_FEATURES = withFeatures(
  PLUS_FEATURES,
  "moderation",
  "welcome",
  "tickets",
  "giveaways",
  "customCommands"
);
const CREATOR_FEATURES = withFeatures(
  PREMIUM_FEATURES,
  "socialAlerts",
  "scheduledMessages",
  "customBranding",
  "voiceTools"
);
const PRO_FEATURES = withFeatures(
  CREATOR_FEATURES,
  "aiChat",
  "automations",
  "analytics",
  "economy"
);
const COMMUNITY_FEATURES = withFeatures(
  PRO_FEATURES,
  "reactionRoles",
  "forms",
  "antiRaid",
  "multiServerControl"
);
const BUSINESS_FEATURES = withFeatures(
  COMMUNITY_FEATURES,
  "teamDashboard",
  "auditLogs",
  "prioritySupport",
  "apiAccess"
);

const TIERS = {
  free: {
    rank: 0,
    monthlyPrice: "$0",
    requiresVerification: false,
    xpMultiplier: 1,
    limits: { automations: 0, dailyMessages: 25, servers: 1 },
    features: CORE_FEATURES
  },
  starter: {
    rank: 1,
    monthlyPrice: "$1.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.05,
    limits: { automations: 0, dailyMessages: 100, servers: 2 },
    features: STARTER_FEATURES
  },
  basic: {
    rank: 2,
    monthlyPrice: "$4.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.1,
    limits: { automations: 0, dailyMessages: 250, servers: 3 },
    features: BASIC_FEATURES
  },
  plus: {
    rank: 3,
    monthlyPrice: "$6.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.2,
    limits: { automations: 0, dailyMessages: 500, servers: 5 },
    features: PLUS_FEATURES
  },
  premium: {
    rank: 4,
    monthlyPrice: "$9.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.35,
    limits: { automations: 0, dailyMessages: 1000, servers: 10 },
    features: PREMIUM_FEATURES
  },
  creator: {
    rank: 5,
    monthlyPrice: "$14.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.45,
    limits: { automations: 0, dailyMessages: 2500, servers: 15 },
    features: CREATOR_FEATURES
  },
  pro: {
    rank: 6,
    monthlyPrice: "$19.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.55,
    limits: { automations: 5, dailyMessages: 5000, servers: 25 },
    features: PRO_FEATURES
  },
  community: {
    rank: 7,
    monthlyPrice: "$29.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.65,
    limits: { automations: 15, dailyMessages: 10000, servers: 50 },
    features: COMMUNITY_FEATURES
  },
  student: {
    rank: 4.5,
    monthlyPrice: "$2.99",
    requiresVerification: true,
    verificationType: "student",
    paid: true,
    xpMultiplier: 1.3,
    limits: { automations: 0, dailyMessages: 1500, servers: 5 },
    features: withFeatures(
      PREMIUM_FEATURES,
      "aiChat",
      "analytics",
      "studentTools",
      "prioritySupport"
    )
  },
  business: {
    rank: 8,
    monthlyPrice: "$59.99",
    requiresVerification: false,
    paid: true,
    xpMultiplier: 1.8,
    limits: { automations: 40, dailyMessages: 25000, servers: 100 },
    features: BUSINESS_FEATURES
  },
  enterprise: {
    rank: 9,
    monthlyPrice: "Custom",
    requiresVerification: true,
    verificationType: "enterprise",
    paid: true,
    xpMultiplier: 2,
    limits: { automations: 200, dailyMessages: "Unlimited", servers: "Unlimited" },
    features: withFeatures(BUSINESS_FEATURES, "whiteLabel", "studentTools")
  }
};

const MEMBERSHIP_LEVELS = [
  {
    level: 1,
    minPoints: 0,
    name: "Seed",
    xpBonus: 0,
    dailyBonus: 0,
    reward: "Plan badge"
  },
  {
    level: 2,
    minPoints: 100,
    name: "Sprout",
    xpBonus: 0.03,
    dailyBonus: 0.05,
    reward: "Silver card frame"
  },
  {
    level: 3,
    minPoints: 300,
    name: "Bloom",
    xpBonus: 0.06,
    dailyBonus: 0.1,
    reward: "Profile sparkle"
  },
  {
    level: 4,
    minPoints: 700,
    name: "Crown",
    xpBonus: 0.1,
    dailyBonus: 0.15,
    reward: "Crown rank emblem"
  },
  {
    level: 5,
    minPoints: 1500,
    name: "Legend",
    xpBonus: 0.15,
    dailyBonus: 0.25,
    reward: "Legend card glow"
  }
];

const FEATURE_KEYS = [
  "basicCommands",
  "triLanguageReplies",
  "infoTools",
  "funTools",
  "miniGames",
  "leveling",
  "leaderboards",
  "profileCustomization",
  "music",
  "polls",
  "notes",
  "reminders",
  "serverTools",
  "translation",
  "moderation",
  "aiChat",
  "automations",
  "welcome",
  "tickets",
  "giveaways",
  "customAnnouncements",
  "customBranding",
  "studentTools",
  "teamDashboard",
  "auditLogs",
  "prioritySupport",
  "reactionRoles",
  "socialAlerts",
  "economy",
  "analytics",
  "scheduledMessages",
  "roleRewards",
  "voiceTools",
  "forms",
  "antiRaid",
  "apiAccess",
  "whiteLabel",
  "multiServerControl",
  "customCommands"
];

const FEATURES = Object.fromEntries(
  FEATURE_KEYS.map((feature) => [feature, { labelKey: `features.${feature}` }])
);

function normalizeTier(tier) {
  return TIERS[tier] ? tier : "free";
}

function getTier(tier) {
  return TIERS[normalizeTier(tier)];
}

function normalizeMembershipPoints(points) {
  return Math.min(1000000, Math.max(0, Math.floor(Number(points) || 0)));
}

function membershipLevelFromPoints(points) {
  const normalized = normalizeMembershipPoints(points);
  return MEMBERSHIP_LEVELS.reduce(
    (current, level) => (normalized >= level.minPoints ? level : current),
    MEMBERSHIP_LEVELS[0]
  );
}

function membershipPointsForLevel(level) {
  const normalized = Math.min(
    MEMBERSHIP_LEVELS.length,
    Math.max(1, Math.floor(Number(level) || 1))
  );
  return MEMBERSHIP_LEVELS[normalized - 1].minPoints;
}

function membershipProgress(points) {
  const normalized = normalizeMembershipPoints(points);
  const current = membershipLevelFromPoints(normalized);
  const next = MEMBERSHIP_LEVELS[current.level] || null;
  const earned = normalized - current.minPoints;
  const needed = next ? next.minPoints - current.minPoints : 0;

  return {
    current,
    earned,
    needed,
    next,
    percent: next ? Math.min(1, earned / needed) : 1,
    points: normalized
  };
}

function isVerifiedForTier(user, tierName) {
  const tier = getTier(tierName);

  if (!tier.requiresVerification) {
    return true;
  }

  return user.plan === tierName && user.verificationStatus === "verified";
}

function canUseFeature(user, featureName) {
  const planName = normalizeTier(user.plan);
  const tier = getTier(planName);

  if (!tier.features.includes(featureName)) {
    return false;
  }

  return isVerifiedForTier(user, planName);
}

function listTiers() {
  return Object.entries(TIERS).map(([name, tier]) => ({ name, ...tier }));
}

module.exports = {
  FEATURES,
  MEMBERSHIP_LEVELS,
  TIERS,
  canUseFeature,
  getTier,
  isVerifiedForTier,
  listTiers,
  membershipLevelFromPoints,
  membershipPointsForLevel,
  membershipProgress,
  normalizeMembershipPoints,
  normalizeTier
};
