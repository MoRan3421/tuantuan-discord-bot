const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { levelFromXp } = require("./leveling");

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, "..", "data"));
const FILES = {
  users: path.join(DATA_DIR, "users.json"),
  guilds: path.join(DATA_DIR, "guilds.json"),
  billing: path.join(DATA_DIR, "billing.json"),
  orders: path.join(DATA_DIR, "orders.json"),
  verifications: path.join(DATA_DIR, "verifications.json"),
  levels: path.join(DATA_DIR, "levels.json"),
  audit: path.join(DATA_DIR, "audit.json"),
  usage: path.join(DATA_DIR, "usage.json"),
  notes: path.join(DATA_DIR, "notes.json"),
  reminders: path.join(DATA_DIR, "reminders.json"),
  sessions: path.join(DATA_DIR, "sessions.json"),
  warnings: path.join(DATA_DIR, "warnings.json"),
  automations: path.join(DATA_DIR, "automations.json")
};

const DEFAULT_MODULES = {
  leveling: true,
  moderation: true,
  welcome: true,
  music: true,
  automations: false,
  reactionRoles: false,
  socialAlerts: false,
  analytics: false,
  economy: false,
  antiRaid: true
};

const DEFAULT_MODERATION = {
  antiSpam: true,
  antiRaid: true,
  auditTrail: true,
  gentleWarnings: true,
  linkSafety: true
};

const DEFAULT_LEVELING = {
  announceLevelUps: true,
  xpCooldownSeconds: 60
};

const DEFAULT_USER = {
  language: null,
  membershipPoints: 0,
  plan: "free",
  requestedPlan: null,
  verificationStatus: "none",
  updatedAt: null
};

const DEFAULT_GUILD = {
  language: null,
  membershipPoints: 0,
  plan: "free",
  billingCustomerId: null,
  billingSubscriptionId: null,
  planSource: "manual",
  planStatus: "active",
  planExpiresAt: null,
  modules: DEFAULT_MODULES,
  moderation: DEFAULT_MODERATION,
  leveling: DEFAULT_LEVELING,
  welcomeChannelId: null,
  welcomeMessage: "Welcome {user} to {server}.",
  welcomeRoleId: null,
  updatedAt: null
};

const DEFAULT_LEVEL_PROFILE = {
  accent: null,
  background: "garden",
  bio: null,
  dailyStreak: 0,
  lastDailyAt: null,
  lastXpAt: null,
  messages: 0,
  updatedAt: null,
  xp: 0
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function ensureFile(file) {
  ensureDataDir();

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "{}\n", "utf8");
  }
}

function readJson(file) {
  ensureFile(file);

  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    const backupFile = `${file}.bak`;

    if (fs.existsSync(backupFile)) {
      try {
        return JSON.parse(fs.readFileSync(backupFile, "utf8"));
      } catch {
        // Report the original error because it points to the active data file.
      }
    }

    throw new Error(`Could not read ${file}: ${error.message}`);
  }
}

function writeJson(file, value) {
  ensureFile(file);
  const backupFile = `${file}.bak`;
  const temporaryFile = `${file}.${process.pid}.${Date.now()}.tmp`;

  try {
    fs.writeFileSync(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, "utf8");

    if (fs.existsSync(file)) {
      fs.copyFileSync(file, backupFile);
    }

    fs.renameSync(temporaryFile, file);
  } catch (error) {
    if (fs.existsSync(temporaryFile)) {
      fs.unlinkSync(temporaryFile);
    }

    throw new Error(`Could not write ${file}: ${error.message}`);
  }
}

function getUser(userId) {
  const users = readJson(FILES.users);

  return {
    ...DEFAULT_USER,
    ...(users[userId] || {})
  };
}

function updateUser(userId, patch) {
  const users = readJson(FILES.users);
  const current = {
    ...DEFAULT_USER,
    ...(users[userId] || {})
  };

  const updated = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString()
  };

  users[userId] = updated;
  writeJson(FILES.users, users);

  return updated;
}

function getGuild(guildId) {
  const guilds = readJson(FILES.guilds);
  const saved = guilds[guildId] || {};

  return {
    ...DEFAULT_GUILD,
    ...saved,
    leveling: { ...DEFAULT_LEVELING, ...(saved.leveling || {}) },
    moderation: { ...DEFAULT_MODERATION, ...(saved.moderation || {}) },
    modules: { ...DEFAULT_MODULES, ...(saved.modules || {}) }
  };
}

function updateGuild(guildId, patch) {
  const guilds = readJson(FILES.guilds);
  const saved = guilds[guildId] || {};
  const current = {
    ...DEFAULT_GUILD,
    ...saved,
    leveling: { ...DEFAULT_LEVELING, ...(saved.leveling || {}) },
    moderation: { ...DEFAULT_MODERATION, ...(saved.moderation || {}) },
    modules: { ...DEFAULT_MODULES, ...(saved.modules || {}) }
  };

  const updated = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString()
  };

  guilds[guildId] = updated;
  writeJson(FILES.guilds, guilds);

  return updated;
}

function listAutomations(guildId) {
  const automations = readJson(FILES.automations);
  return automations[guildId] || [];
}

function getAutomation(guildId, automationId) {
  return listAutomations(guildId).find((automation) => automation.id === automationId) || null;
}

function createAutomation(guildId, automation) {
  const automations = readJson(FILES.automations);
  const list = automations[guildId] || [];
  const now = new Date().toISOString();
  const saved = {
    ...automation,
    createdAt: now,
    failures: 0,
    id: `au_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`,
    lastError: null,
    lastRunAt: null,
    runs: 0,
    updatedAt: now
  };
  list.push(saved);
  automations[guildId] = list;
  writeJson(FILES.automations, automations);
  return saved;
}

function updateAutomation(guildId, automationId, patch) {
  const automations = readJson(FILES.automations);
  const list = automations[guildId] || [];
  const index = list.findIndex((automation) => automation.id === automationId);
  if (index === -1) {
    return null;
  }
  list[index] = {
    ...list[index],
    ...patch,
    id: automationId,
    updatedAt: new Date().toISOString()
  };
  automations[guildId] = list;
  writeJson(FILES.automations, automations);
  return list[index];
}

function deleteAutomation(guildId, automationId) {
  const automations = readJson(FILES.automations);
  const list = automations[guildId] || [];
  const index = list.findIndex((automation) => automation.id === automationId);
  if (index === -1) {
    return null;
  }
  const [deleted] = list.splice(index, 1);
  automations[guildId] = list;
  writeJson(FILES.automations, automations);
  return deleted;
}

function recordAutomationRun(guildId, automationId, error = null) {
  const automation = getAutomation(guildId, automationId);
  if (!automation) {
    return null;
  }
  return updateAutomation(guildId, automationId, {
    failures: automation.failures + (error ? 1 : 0),
    lastError: error ? String(error).slice(0, 300) : null,
    lastRunAt: new Date().toISOString(),
    runs: automation.runs + (error ? 0 : 1)
  });
}

function addNote(userId, text) {
  const notes = readJson(FILES.notes);
  const list = notes[userId] || [];
  const note = {
    id: Date.now().toString(36),
    text,
    createdAt: new Date().toISOString()
  };

  list.push(note);
  notes[userId] = list.slice(-25);
  writeJson(FILES.notes, notes);

  return note;
}

function listNotes(userId) {
  const notes = readJson(FILES.notes);
  return notes[userId] || [];
}

function deleteNote(userId, number) {
  const notes = readJson(FILES.notes);
  const list = notes[userId] || [];
  const index = number - 1;

  if (index < 0 || index >= list.length) {
    return null;
  }

  const [deleted] = list.splice(index, 1);
  notes[userId] = list;
  writeJson(FILES.notes, notes);

  return deleted;
}

function addReminder(userId, reminder) {
  const reminders = readJson(FILES.reminders);
  const list = reminders[userId] || [];
  const saved = {
    id: Date.now().toString(36),
    ...reminder,
    createdAt: new Date().toISOString()
  };

  list.push(saved);
  reminders[userId] = list.slice(-25);
  writeJson(FILES.reminders, reminders);

  return saved;
}

function listReminders(userId) {
  const reminders = readJson(FILES.reminders);
  return reminders[userId] || [];
}

function listAllReminders() {
  const reminders = readJson(FILES.reminders);

  return Object.entries(reminders).flatMap(([userId, list]) =>
    list.map((reminder) => ({
      userId,
      ...reminder
    }))
  );
}

function completeReminder(userId, reminderId) {
  const reminders = readJson(FILES.reminders);
  const list = reminders[userId] || [];

  reminders[userId] = list.filter((reminder) => reminder.id !== reminderId);
  writeJson(FILES.reminders, reminders);
}

function addWarning(guildId, userId, warning) {
  const warnings = readJson(FILES.warnings);
  const guildWarnings = warnings[guildId] || {};
  const list = guildWarnings[userId] || [];
  const saved = {
    id: Date.now().toString(36),
    ...warning,
    createdAt: new Date().toISOString()
  };

  list.push(saved);
  guildWarnings[userId] = list;
  warnings[guildId] = guildWarnings;
  writeJson(FILES.warnings, warnings);

  return saved;
}

function listWarnings(guildId, userId) {
  const warnings = readJson(FILES.warnings);
  return warnings[guildId]?.[userId] || [];
}

function clearWarnings(guildId, userId) {
  const warnings = readJson(FILES.warnings);

  if (warnings[guildId]) {
    warnings[guildId][userId] = [];
    writeJson(FILES.warnings, warnings);
  }
}

function setGuildPlan(guildId, patch) {
  const current = getGuild(guildId);
  return updateGuild(guildId, {
    billingCustomerId: patch.billingCustomerId ?? current.billingCustomerId,
    billingSubscriptionId: patch.billingSubscriptionId ?? current.billingSubscriptionId,
    membershipPoints: patch.membershipPoints ?? current.membershipPoints,
    plan: patch.plan,
    planExpiresAt: patch.planExpiresAt ?? current.planExpiresAt,
    planSource: patch.planSource || current.planSource || "manual",
    planStatus: patch.planStatus || current.planStatus || "active"
  });
}

function createCheckoutOrder({ guildId, plan, provider, userId }) {
  const orders = readJson(FILES.orders);
  const now = new Date();
  const order = {
    checkoutSessionId: null,
    createdAt: now.toISOString(),
    error: null,
    expiresAt: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
    guildId,
    id: `ord_${crypto.randomBytes(12).toString("hex")}`,
    plan,
    provider,
    status: "pending",
    subscriptionId: null,
    updatedAt: now.toISOString(),
    userId
  };
  orders[order.id] = order;
  writeJson(FILES.orders, Object.fromEntries(Object.entries(orders).slice(-5000)));
  return order;
}

function getCheckoutOrder(orderId) {
  return readJson(FILES.orders)[orderId] || null;
}

function updateCheckoutOrder(orderId, patch) {
  const orders = readJson(FILES.orders);
  const current = orders[orderId];
  if (!current) {
    return null;
  }
  const updated = {
    ...current,
    ...patch,
    id: orderId,
    updatedAt: new Date().toISOString()
  };
  orders[orderId] = updated;
  writeJson(FILES.orders, orders);
  return updated;
}

function isGuildSubscriptionActive(guild) {
  if (!guild || !["active", "trialing"].includes(guild.planStatus)) {
    return false;
  }

  if (!guild.planExpiresAt) {
    return true;
  }

  const expiration = Date.parse(guild.planExpiresAt);
  return Number.isFinite(expiration) && expiration > Date.now();
}

function claimBillingEvent(eventId, details = {}) {
  const events = readJson(FILES.billing);

  if (Object.prototype.hasOwnProperty.call(events, eventId)) {
    return false;
  }

  events[eventId] = {
    ...details,
    receivedAt: new Date().toISOString()
  };

  const recentEvents = Object.fromEntries(Object.entries(events).slice(-2000));
  writeJson(FILES.billing, recentEvents);

  return true;
}

function hasBillingEvent(eventId) {
  const events = readJson(FILES.billing);
  return Object.prototype.hasOwnProperty.call(events, eventId);
}

function createDashboardSession({ guilds, user }, ttlMs = 8 * 60 * 60 * 1000) {
  const sessions = readJson(FILES.sessions);
  const now = Date.now();

  for (const [id, session] of Object.entries(sessions)) {
    if (!session.expiresAt || Date.parse(session.expiresAt) <= now) {
      delete sessions[id];
    }
  }

  const id = crypto.randomBytes(32).toString("base64url");
  const session = {
    createdAt: new Date(now).toISOString(),
    csrfToken: crypto.randomBytes(24).toString("base64url"),
    expiresAt: new Date(now + ttlMs).toISOString(),
    guilds,
    user
  };
  sessions[id] = session;
  writeJson(FILES.sessions, sessions);

  return { id, ...session };
}

function getDashboardSession(sessionId) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(String(sessionId || ""))) {
    return null;
  }

  const sessions = readJson(FILES.sessions);
  const session = sessions[sessionId];

  if (!session) {
    return null;
  }

  if (!session.expiresAt || Date.parse(session.expiresAt) <= Date.now()) {
    delete sessions[sessionId];
    writeJson(FILES.sessions, sessions);
    return null;
  }

  return { id: sessionId, ...session };
}

function deleteDashboardSession(sessionId) {
  const sessions = readJson(FILES.sessions);
  if (!Object.prototype.hasOwnProperty.call(sessions, sessionId)) {
    return false;
  }
  delete sessions[sessionId];
  writeJson(FILES.sessions, sessions);
  return true;
}

function getLevelProfile(guildId, userId) {
  const levels = readJson(FILES.levels);
  return {
    ...DEFAULT_LEVEL_PROFILE,
    ...(levels[guildId]?.[userId] || {})
  };
}

function saveLevelProfile(guildId, userId, profile) {
  const levels = readJson(FILES.levels);
  levels[guildId] ||= {};
  levels[guildId][userId] = {
    ...DEFAULT_LEVEL_PROFILE,
    ...profile,
    updatedAt: new Date().toISOString()
  };
  writeJson(FILES.levels, levels);
  return levels[guildId][userId];
}

function addExperience(guildId, userId, amount, { cooldownMs = 0, message = false } = {}) {
  const current = getLevelProfile(guildId, userId);
  const now = Date.now();

  if (
    cooldownMs > 0 &&
    current.lastXpAt &&
    now - Date.parse(current.lastXpAt) < cooldownMs
  ) {
    return {
      awarded: 0,
      leveledUp: false,
      profile: current
    };
  }

  const previousLevel = levelFromXp(current.xp);
  const awarded = Math.max(0, Math.floor(Number(amount) || 0));
  const profile = saveLevelProfile(guildId, userId, {
    ...current,
    lastXpAt: cooldownMs > 0 ? new Date(now).toISOString() : current.lastXpAt,
    messages: current.messages + (message ? 1 : 0),
    xp: current.xp + awarded
  });
  const level = levelFromXp(profile.xp);

  return {
    awarded,
    level,
    leveledUp: level > previousLevel,
    previousLevel,
    profile
  };
}

function claimDailyExperience(guildId, userId, multiplier = 1) {
  const current = getLevelProfile(guildId, userId);
  const today = new Date().toISOString().slice(0, 10);

  if (current.lastDailyAt === today) {
    return {
      claimed: false,
      profile: current,
      reward: 0,
      streak: current.dailyStreak
    };
  }

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const streak = current.lastDailyAt === yesterday ? current.dailyStreak + 1 : 1;
  const reward = Math.round((60 + Math.min(streak, 7) * 10) * multiplier);
  const previousLevel = levelFromXp(current.xp);
  const profile = saveLevelProfile(guildId, userId, {
    ...current,
    dailyStreak: streak,
    lastDailyAt: today,
    xp: current.xp + reward
  });
  const level = levelFromXp(profile.xp);

  return {
    claimed: true,
    level,
    leveledUp: level > previousLevel,
    profile,
    reward,
    streak
  };
}

function getLeaderboard(guildId, limit = 10) {
  const levels = readJson(FILES.levels);
  return Object.entries(levels[guildId] || {})
    .map(([userId, profile]) => ({
      ...DEFAULT_LEVEL_PROFILE,
      ...profile,
      level: levelFromXp(profile.xp || 0),
      userId
    }))
    .sort((left, right) => right.xp - left.xp || right.messages - left.messages)
    .slice(0, limit);
}

function getUserRank(guildId, userId) {
  const leaderboard = getLeaderboard(guildId, Number.MAX_SAFE_INTEGER);
  const index = leaderboard.findIndex((entry) => entry.userId === userId);
  return index === -1 ? null : index + 1;
}

function updateLevelProfile(guildId, userId, patch) {
  return saveLevelProfile(guildId, userId, {
    ...getLevelProfile(guildId, userId),
    ...patch
  });
}

function createVerificationRequest(userId, tier, reference) {
  const requests = readJson(FILES.verifications);
  const existing = Object.values(requests).find(
    (request) => request.userId === userId && request.status === "pending"
  );

  if (existing) {
    return { ...existing, alreadyPending: true };
  }

  const now = new Date().toISOString();
  const id = `vr_${Date.now().toString(36)}_${crypto.randomUUID().slice(0, 8)}`;
  const request = {
    createdAt: now,
    id,
    reference,
    reviewedAt: null,
    reviewedBy: null,
    reviewNote: null,
    status: "pending",
    tier,
    updatedAt: now,
    userId
  };

  requests[id] = request;
  const recentRequests = Object.fromEntries(Object.entries(requests).slice(-5000));
  writeJson(FILES.verifications, recentRequests);

  return request;
}

function getLatestVerificationRequest(userId) {
  const requests = Object.values(readJson(FILES.verifications));
  return requests
    .filter((request) => request.userId === userId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] || null;
}

function getVerificationRequest(requestId) {
  const requests = readJson(FILES.verifications);
  return requests[requestId] || null;
}

function reviewVerificationRequest(requestId, reviewerId, decision, reviewNote) {
  const requests = readJson(FILES.verifications);
  const request = requests[requestId];

  if (!request || request.status !== "pending") {
    return null;
  }

  const now = new Date().toISOString();
  const reviewed = {
    ...request,
    reviewedAt: now,
    reviewedBy: reviewerId,
    reviewNote: reviewNote || null,
    status: decision,
    updatedAt: now
  };

  requests[requestId] = reviewed;
  writeJson(FILES.verifications, requests);
  return reviewed;
}

function exportUserData(userId) {
  const warnings = readJson(FILES.warnings);
  const audit = readJson(FILES.audit);
  const verifications = readJson(FILES.verifications);
  const levels = readJson(FILES.levels);
  const orders = readJson(FILES.orders);
  const userWarnings = {};
  const userAuditEvents = {};
  const userLevels = {};

  for (const [guildId, guildWarnings] of Object.entries(warnings)) {
    if (guildWarnings[userId]?.length) {
      userWarnings[guildId] = guildWarnings[userId];
    }
  }

  for (const [guildId, events] of Object.entries(audit)) {
    const matchingEvents = events.filter((event) => event.actorId === userId);
    if (matchingEvents.length) {
      userAuditEvents[guildId] = matchingEvents;
    }
  }

  for (const [guildId, guildLevels] of Object.entries(levels)) {
    if (guildLevels[userId]) {
      userLevels[guildId] = guildLevels[userId];
    }
  }

  return {
    auditEvents: userAuditEvents,
    checkoutOrders: Object.values(orders).filter((order) => order.userId === userId),
    exportedAt: new Date().toISOString(),
    levels: userLevels,
    notes: listNotes(userId),
    profile: getUser(userId),
    reminders: listReminders(userId),
    userId,
    verificationRequests: Object.values(verifications).filter(
      (request) => request.userId === userId
    ),
    warnings: userWarnings
  };
}

function deleteUserData(userId) {
  const users = readJson(FILES.users);
  const notes = readJson(FILES.notes);
  const reminders = readJson(FILES.reminders);
  const warnings = readJson(FILES.warnings);
  const audit = readJson(FILES.audit);
  const verifications = readJson(FILES.verifications);
  const levels = readJson(FILES.levels);
  const orders = readJson(FILES.orders);
  const sessions = readJson(FILES.sessions);
  const reminderIds = (reminders[userId] || []).map((reminder) => reminder.id);
  let anonymizedAuditEvents = 0;
  let removedWarnings = 0;
  let removedVerifications = 0;
  let removedLevelProfiles = 0;
  let removedSessions = 0;
  let removedCheckoutOrderLinks = 0;

  delete users[userId];
  delete notes[userId];
  delete reminders[userId];

  for (const guildWarnings of Object.values(warnings)) {
    if (guildWarnings[userId]) {
      removedWarnings += guildWarnings[userId].length;
      delete guildWarnings[userId];
    }
  }

  for (const events of Object.values(audit)) {
    for (const event of events) {
      const mentionsUser = String(event.summary || "").includes(userId);
      if (event.actorId === userId || mentionsUser) {
        if (event.actorId === userId) {
          event.actorId = "deleted-user";
        }
        if (mentionsUser) {
          event.summary = event.summary.replaceAll(userId, "deleted-user");
        }
        anonymizedAuditEvents += 1;
      }
    }
  }

  for (const [requestId, request] of Object.entries(verifications)) {
    if (request.userId === userId) {
      delete verifications[requestId];
      removedVerifications += 1;
    }
  }

  for (const guildLevels of Object.values(levels)) {
    if (guildLevels[userId]) {
      delete guildLevels[userId];
      removedLevelProfiles += 1;
    }
  }

  for (const [sessionId, session] of Object.entries(sessions)) {
    if (session.user?.id === userId) {
      delete sessions[sessionId];
      removedSessions += 1;
    }
  }

  for (const order of Object.values(orders)) {
    if (order.userId === userId) {
      order.userId = "deleted-user";
      order.updatedAt = new Date().toISOString();
      removedCheckoutOrderLinks += 1;
    }
  }

  writeJson(FILES.users, users);
  writeJson(FILES.notes, notes);
  writeJson(FILES.reminders, reminders);
  writeJson(FILES.warnings, warnings);
  writeJson(FILES.audit, audit);
  writeJson(FILES.verifications, verifications);
  writeJson(FILES.levels, levels);
  writeJson(FILES.sessions, sessions);
  writeJson(FILES.orders, orders);

  return {
    anonymizedAuditEvents,
    reminderIds,
    removedVerifications,
    removedLevelProfiles,
    removedSessions,
    removedCheckoutOrderLinks,
    removedWarnings
  };
}

function addAuditEvent(event) {
  const audit = readJson(FILES.audit);
  const guildId = event.guildId || "global";
  const list = audit[guildId] || [];
  const saved = {
    id: Date.now().toString(36),
    ...event,
    createdAt: new Date().toISOString()
  };

  list.push(saved);
  audit[guildId] = list.slice(-500);
  writeJson(FILES.audit, audit);

  return saved;
}

function listAuditEvents(guildId, limit = 10) {
  const audit = readJson(FILES.audit);
  return (audit[guildId] || []).slice(-limit).reverse();
}

function addUsageEvent(event) {
  const usage = readJson(FILES.usage);
  const day = new Date().toISOString().slice(0, 10);
  const key = `${event.guildId || "dm"}:${day}`;
  const current = usage[key] || {
    commands: {},
    day,
    guildId: event.guildId || null,
    total: 0
  };

  current.total += 1;
  current.commands[event.commandName] = (current.commands[event.commandName] || 0) + 1;
  usage[key] = current;
  writeJson(FILES.usage, usage);

  return current;
}

module.exports = {
  createAutomation,
  addNote,
  addReminder,
  addAuditEvent,
  addExperience,
  addUsageEvent,
  addWarning,
  clearWarnings,
  claimBillingEvent,
  claimDailyExperience,
  completeReminder,
  createCheckoutOrder,
  createVerificationRequest,
  createDashboardSession,
  deleteUserData,
  deleteNote,
  deleteDashboardSession,
  deleteAutomation,
  exportUserData,
  getGuild,
  getCheckoutOrder,
  getAutomation,
  getDashboardSession,
  getLeaderboard,
  getLevelProfile,
  getUser,
  getUserRank,
  getLatestVerificationRequest,
  getVerificationRequest,
  hasBillingEvent,
  isGuildSubscriptionActive,
  listNotes,
  listAutomations,
  listAllReminders,
  listReminders,
  listWarnings,
  reviewVerificationRequest,
  recordAutomationRun,
  listAuditEvents,
  setGuildPlan,
  updateGuild,
  updateCheckoutOrder,
  updateAutomation,
  updateLevelProfile,
  updateUser
};
