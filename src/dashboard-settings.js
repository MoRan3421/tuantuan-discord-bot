const { SUPPORTED_LANGUAGES } = require("./i18n");
const { getTier, normalizeTier } = require("./plans");

const ALLOWED_MODULES = new Set([
  "leveling",
  "moderation",
  "welcome",
  "music",
  "automations",
  "reactionRoles",
  "socialAlerts",
  "analytics",
  "economy",
  "antiRaid"
]);
const MODERATION_KEYS = new Set([
  "antiSpam",
  "antiRaid",
  "auditTrail",
  "gentleWarnings",
  "linkSafety"
]);
const LANGUAGE_CODES = new Set(SUPPORTED_LANGUAGES.map((language) => language.code));
const MODULE_FEATURES = Object.freeze({
  moderation: "moderation",
  welcome: "welcome",
  music: "music",
  automations: "automations",
  reactionRoles: "reactionRoles",
  socialAlerts: "socialAlerts",
  analytics: "analytics",
  economy: "economy",
  antiRaid: "antiRaid"
});

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validateSnowflake(value, fieldName) {
  if (value === null || value === "") {
    return null;
  }

  const normalized = String(value || "").trim();
  if (!/^\d{16,22}$/.test(normalized)) {
    throw new Error(`${fieldName} must be a Discord ID or null.`);
  }
  return normalized;
}

function mergeBooleanSettings(current, submitted, allowedKeys, fieldName) {
  if (!isPlainObject(submitted)) {
    throw new Error(`${fieldName} must be an object.`);
  }

  const result = { ...current };
  for (const [key, value] of Object.entries(submitted)) {
    if (!allowedKeys.has(key) || typeof value !== "boolean") {
      throw new Error(`${fieldName}.${key} is not an allowed boolean setting.`);
    }
    result[key] = value;
  }
  return result;
}

function guildHasActiveFeature(guild, feature) {
  const expiration = guild.planExpiresAt ? Date.parse(guild.planExpiresAt) : null;
  const active =
    ["active", "trialing"].includes(guild.planStatus || "active") &&
    (!guild.planExpiresAt || (Number.isFinite(expiration) && expiration > Date.now()));
  return active && getTier(normalizeTier(guild.plan)).features.includes(feature);
}

function normalizeDashboardPatch(submitted, currentGuild) {
  if (!isPlainObject(submitted)) {
    throw new Error("Dashboard settings payload must be an object.");
  }

  const allowedSections = new Set([
    "language",
    "leveling",
    "moderation",
    "modules",
    "welcome"
  ]);
  for (const key of Object.keys(submitted)) {
    if (!allowedSections.has(key)) {
      throw new Error(`Dashboard setting section ${key} is not allowed.`);
    }
  }

  const patch = {};

  if (submitted.language !== undefined) {
    if (!LANGUAGE_CODES.has(submitted.language)) {
      throw new Error("Dashboard language is not supported.");
    }
    patch.language = submitted.language;
  }

  if (submitted.modules !== undefined) {
    for (const [moduleName, enabled] of Object.entries(submitted.modules)) {
      const paidFeature = MODULE_FEATURES[moduleName];
      if (enabled === true && paidFeature && !guildHasActiveFeature(currentGuild, paidFeature)) {
        throw new Error(`modules.${moduleName} requires an active plan with ${paidFeature}.`);
      }
    }
    patch.modules = mergeBooleanSettings(
      currentGuild.modules,
      submitted.modules,
      ALLOWED_MODULES,
      "modules"
    );
  }

  if (submitted.moderation !== undefined) {
    patch.moderation = mergeBooleanSettings(
      currentGuild.moderation,
      submitted.moderation,
      MODERATION_KEYS,
      "moderation"
    );
  }

  if (submitted.leveling !== undefined) {
    if (!isPlainObject(submitted.leveling)) {
      throw new Error("leveling must be an object.");
    }
    const allowedKeys = new Set(["announceLevelUps", "xpCooldownSeconds"]);
    const leveling = { ...currentGuild.leveling };
    for (const [key, value] of Object.entries(submitted.leveling)) {
      if (!allowedKeys.has(key)) {
        throw new Error(`leveling.${key} is not allowed.`);
      }
      if (key === "announceLevelUps") {
        if (typeof value !== "boolean") {
          throw new Error("leveling.announceLevelUps must be boolean.");
        }
        leveling.announceLevelUps = value;
      } else {
        const seconds = Number(value);
        if (!Number.isInteger(seconds) || seconds < 30 || seconds > 300) {
          throw new Error("leveling.xpCooldownSeconds must be between 30 and 300.");
        }
        leveling.xpCooldownSeconds = seconds;
      }
    }
    patch.leveling = leveling;
  }

  if (submitted.welcome !== undefined) {
    if (!isPlainObject(submitted.welcome)) {
      throw new Error("welcome must be an object.");
    }
    const allowedKeys = new Set(["channelId", "message", "roleId"]);
    for (const key of Object.keys(submitted.welcome)) {
      if (!allowedKeys.has(key)) {
        throw new Error(`welcome.${key} is not allowed.`);
      }
    }
    const welcome = {
      channelId: currentGuild.welcomeChannelId,
      message: currentGuild.welcomeMessage,
      roleId: currentGuild.welcomeRoleId
    };
    if (submitted.welcome.channelId !== undefined) {
      welcome.channelId = validateSnowflake(submitted.welcome.channelId, "welcome.channelId");
    }
    if (submitted.welcome.roleId !== undefined) {
      welcome.roleId = validateSnowflake(submitted.welcome.roleId, "welcome.roleId");
    }
    if (submitted.welcome.message !== undefined) {
      const message = String(submitted.welcome.message || "").trim();
      if (message.length < 1 || message.length > 500) {
        throw new Error("welcome.message must contain 1 to 500 characters.");
      }
      welcome.message = message;
    }
    patch.welcomeChannelId = welcome.channelId;
    patch.welcomeMessage = welcome.message;
    patch.welcomeRoleId = welcome.roleId;
  }

  if (!Object.keys(patch).length) {
    throw new Error("Dashboard settings payload did not contain changes.");
  }

  return patch;
}

module.exports = {
  ALLOWED_MODULES,
  normalizeDashboardPatch
};
