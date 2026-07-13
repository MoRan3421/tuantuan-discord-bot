const { getTier, normalizeTier } = require("./plans");

const AUTOMATION_LIMITS = Object.freeze({
  free: 0,
  starter: 0,
  basic: 0,
  plus: 0,
  premium: 0,
  creator: 0,
  pro: 5,
  community: 15,
  student: 0,
  business: 40,
  enterprise: 200
});
const TRIGGER_TYPES = new Set(["member_join", "level_reached"]);
const ACTION_TYPES = new Set(["send_message", "add_role"]);

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function rejectUnknownKeys(value, allowedKeys, fieldName) {
  for (const key of Object.keys(value)) {
    if (!allowedKeys.has(key)) {
      throw new Error(`${fieldName}.${key} is not allowed.`);
    }
  }
}

function normalizeDiscordId(value, fieldName) {
  const normalized = String(value || "").trim();
  if (!/^\d{16,22}$/.test(normalized)) {
    throw new Error(`${fieldName} must be a Discord ID.`);
  }
  return normalized;
}

function normalizeTrigger(value) {
  if (!isPlainObject(value)) {
    throw new Error("automation.trigger must be an object.");
  }
  rejectUnknownKeys(value, new Set(["type", "level"]), "automation.trigger");

  if (!TRIGGER_TYPES.has(value.type)) {
    throw new Error("automation.trigger.type is not supported.");
  }

  if (value.type === "member_join") {
    if (value.level !== undefined) {
      throw new Error("automation.trigger.level is only available for level triggers.");
    }
    return { type: value.type };
  }

  const level = Number(value.level);
  if (!Number.isInteger(level) || level < 2 || level > 100) {
    throw new Error("automation.trigger.level must be between 2 and 100.");
  }
  return { level, type: value.type };
}

function normalizeAction(value) {
  if (!isPlainObject(value)) {
    throw new Error("automation.action must be an object.");
  }
  rejectUnknownKeys(
    value,
    new Set(["type", "channelId", "message", "roleId"]),
    "automation.action"
  );

  if (!ACTION_TYPES.has(value.type)) {
    throw new Error("automation.action.type is not supported.");
  }

  if (value.type === "add_role") {
    if (value.channelId !== undefined || value.message !== undefined) {
      throw new Error("add_role actions only accept roleId.");
    }
    return {
      roleId: normalizeDiscordId(value.roleId, "automation.action.roleId"),
      type: value.type
    };
  }

  if (value.roleId !== undefined) {
    throw new Error("send_message actions only accept channelId and message.");
  }
  const message = String(value.message || "").trim();
  if (message.length < 1 || message.length > 500) {
    throw new Error("automation.action.message must contain 1 to 500 characters.");
  }
  return {
    channelId: normalizeDiscordId(value.channelId, "automation.action.channelId"),
    message,
    type: value.type
  };
}

function normalizeAutomationInput(submitted, existing = null) {
  if (!isPlainObject(submitted)) {
    throw new Error("Automation payload must be an object.");
  }
  rejectUnknownKeys(
    submitted,
    new Set(["name", "enabled", "trigger", "action"]),
    "automation"
  );

  const merged = {
    name: submitted.name ?? existing?.name,
    enabled: submitted.enabled ?? existing?.enabled ?? true,
    trigger: submitted.trigger ?? existing?.trigger,
    action: submitted.action ?? existing?.action
  };
  const name = String(merged.name || "").trim();
  if (name.length < 1 || name.length > 60) {
    throw new Error("automation.name must contain 1 to 60 characters.");
  }
  if (typeof merged.enabled !== "boolean") {
    throw new Error("automation.enabled must be boolean.");
  }

  return {
    action: normalizeAction(merged.action),
    enabled: merged.enabled,
    name,
    trigger: normalizeTrigger(merged.trigger)
  };
}

function automationEntitlement(guild) {
  const plan = normalizeTier(guild?.plan);
  const tier = getTier(plan);
  const expiration = guild?.planExpiresAt ? Date.parse(guild.planExpiresAt) : null;
  const active =
    ["active", "trialing"].includes(guild?.planStatus) &&
    (!guild?.planExpiresAt || (Number.isFinite(expiration) && expiration > Date.now()));
  const entitled = active && tier.features.includes("automations");

  return {
    entitled,
    limit: entitled ? Number(tier.limits.automations ?? AUTOMATION_LIMITS[plan] ?? 0) : 0,
    minimumPlan: "pro",
    plan
  };
}

module.exports = {
  ACTION_TYPES,
  AUTOMATION_LIMITS,
  TRIGGER_TYPES,
  automationEntitlement,
  normalizeAutomationInput
};
