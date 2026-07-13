const { getTier, membershipLevelFromPoints } = require("./plans");

const PLAN_XP_MULTIPLIERS = Object.fromEntries(
  Object.entries(require("./plans").TIERS).map(([name, tier]) => [
    name,
    tier.xpMultiplier
  ])
);

const PLAN_THEMES = {
  free: { accent: "#4f8577", label: "FREE" },
  starter: { accent: "#6a9a70", label: "STARTER" },
  basic: { accent: "#258fa1", label: "BASIC" },
  plus: { accent: "#6f78c9", label: "PLUS" },
  premium: { accent: "#d75d82", label: "PREMIUM" },
  creator: { accent: "#d46b45", label: "CREATOR" },
  pro: { accent: "#8d5abc", label: "PRO" },
  community: { accent: "#2b9b87", label: "COMMUNITY" },
  student: { accent: "#5275cf", label: "STUDENT" },
  business: { accent: "#496579", label: "BUSINESS" },
  enterprise: { accent: "#b98518", label: "ENTERPRISE" }
};

function xpForLevel(level) {
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
  return (safeLevel - 1) ** 2 * 100;
}

function levelFromXp(xp) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  return Math.floor(Math.sqrt(safeXp / 100)) + 1;
}

function levelProgress(xp) {
  const level = levelFromXp(xp);
  const levelStart = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const current = Math.max(0, xp - levelStart);
  const needed = Math.max(1, nextLevelXp - levelStart);

  return {
    current,
    level,
    needed,
    nextLevelXp,
    percent: Math.min(1, current / needed)
  };
}

function multiplierForPlan(plan, membershipPoints = 0) {
  const base = getTier(plan).xpMultiplier;
  const membership = membershipLevelFromPoints(membershipPoints);
  return Number((base * (1 + membership.xpBonus)).toFixed(3));
}

function dailyMultiplierForPlan(plan, membershipPoints = 0) {
  const base = getTier(plan).xpMultiplier;
  const membership = membershipLevelFromPoints(membershipPoints);
  return Number((base * (1 + membership.dailyBonus)).toFixed(3));
}

function themeForPlan(plan) {
  return PLAN_THEMES[plan] || PLAN_THEMES.free;
}

function normalizeHexColor(value) {
  const normalized = String(value || "").trim();
  return /^#[0-9a-f]{6}$/i.test(normalized) ? normalized.toLowerCase() : null;
}

module.exports = {
  PLAN_THEMES,
  PLAN_XP_MULTIPLIERS,
  dailyMultiplierForPlan,
  levelFromXp,
  levelProgress,
  multiplierForPlan,
  normalizeHexColor,
  themeForPlan,
  xpForLevel
};
