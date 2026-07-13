const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const test = require("node:test");

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "tuantuan-store-"));
process.env.DATA_DIR = dataDir;

const {
  addAuditEvent,
  addExperience,
  addNote,
  addReminder,
  addWarning,
  claimBillingEvent,
  claimDailyExperience,
  createCheckoutOrder,
  createAutomation,
  createVerificationRequest,
  deleteAutomation,
  deleteUserData,
  exportUserData,
  getGuild,
  getCheckoutOrder,
  getLeaderboard,
  getLevelProfile,
  getLatestVerificationRequest,
  getUser,
  getUserRank,
  getVerificationRequest,
  hasBillingEvent,
  isGuildSubscriptionActive,
  listNotes,
  listAutomations,
  listReminders,
  listWarnings,
  reviewVerificationRequest,
  setGuildPlan,
  recordAutomationRun,
  updateAutomation,
  updateCheckoutOrder,
  updateLevelProfile,
  updateUser
} = require("../src/store");

test.after(() => {
  fs.rmSync(dataDir, { force: true, recursive: true });
});

test("store writes atomically and can read the previous backup", () => {
  updateUser("user-1", { language: "en" });
  updateUser("user-1", { language: "zh" });

  const usersFile = path.join(dataDir, "users.json");
  assert.equal(fs.existsSync(`${usersFile}.bak`), true);

  fs.writeFileSync(usersFile, "{broken", "utf8");
  assert.equal(getUser("user-1").language, "en");
});

test("billing event claims are idempotent", () => {
  assert.equal(hasBillingEvent("evt_1"), false);
  assert.equal(claimBillingEvent("evt_1", { guildId: "guild-1" }), true);
  assert.equal(claimBillingEvent("evt_1", { guildId: "guild-1" }), false);
  assert.equal(hasBillingEvent("evt_1"), true);
});

test("checkout orders persist provider state without storing payment secrets", () => {
  const order = createCheckoutOrder({
    guildId: "111111111111111111",
    plan: "premium",
    provider: "stripe",
    userId: "222222222222222222"
  });
  assert.match(order.id, /^ord_[a-f0-9]{24}$/);
  assert.equal(order.status, "pending");

  const updated = updateCheckoutOrder(order.id, {
    checkoutSessionId: "cs_test_123",
    status: "active"
  });
  assert.equal(updated.status, "active");
  assert.equal(getCheckoutOrder(order.id).checkoutSessionId, "cs_test_123");
  assert.equal(Object.hasOwn(getCheckoutOrder(order.id), "secretKey"), false);
});

test("automations persist updates, run metrics, and deletion", () => {
  const created = createAutomation("automation-guild", {
    action: { roleId: "111111111111111111", type: "add_role" },
    enabled: true,
    name: "Level reward",
    trigger: { level: 10, type: "level_reached" }
  });
  assert.match(created.id, /^au_[a-f0-9]{16}$/);
  assert.equal(listAutomations("automation-guild").length, 1);

  const updated = updateAutomation("automation-guild", created.id, { enabled: false });
  assert.equal(updated.enabled, false);
  assert.equal(recordAutomationRun("automation-guild", created.id).runs, 1);
  assert.equal(recordAutomationRun("automation-guild", created.id, "missing role").failures, 1);
  assert.equal(deleteAutomation("automation-guild", created.id).id, created.id);
  assert.equal(listAutomations("automation-guild").length, 0);
});

test("expired guild subscriptions do not grant paid access", () => {
  setGuildPlan("guild-1", {
    plan: "premium",
    planExpiresAt: new Date(Date.now() - 1000).toISOString(),
    planStatus: "active"
  });
  assert.equal(isGuildSubscriptionActive(getGuild("guild-1")), false);

  setGuildPlan("guild-2", {
    plan: "premium",
    planExpiresAt: new Date(Date.now() + 60000).toISOString(),
    planStatus: "trialing"
  });
  assert.equal(isGuildSubscriptionActive(getGuild("guild-2")), true);
});

test("verification requests allow one pending application and a review", () => {
  const request = createVerificationRequest("applicant-1", "student", "Example College");
  const duplicate = createVerificationRequest(
    "applicant-1",
    "enterprise",
    "Another reference"
  );

  assert.equal(duplicate.id, request.id);
  assert.equal(duplicate.alreadyPending, true);
  assert.equal(getLatestVerificationRequest("applicant-1").status, "pending");

  const reviewed = reviewVerificationRequest(
    request.id,
    "reviewer-1",
    "approved",
    "Reference checked"
  );
  assert.equal(reviewed.status, "approved");
  assert.equal(getVerificationRequest(request.id).reviewedBy, "reviewer-1");
  assert.equal(
    reviewVerificationRequest(request.id, "reviewer-2", "rejected", null),
    null
  );
});

test("user exports include feature data and deletion removes or anonymizes it", () => {
  updateUser("privacy-user", { language: "ms" });
  addNote("privacy-user", "private note");
  addReminder("privacy-user", {
    channelId: "channel-1",
    dueAt: new Date(Date.now() + 60000).toISOString(),
    message: "private reminder"
  });
  addWarning("guild-privacy", "privacy-user", { reason: "test warning" });
  const request = createVerificationRequest(
    "privacy-user",
    "student",
    "Privacy College"
  );
  addAuditEvent({
    actorId: "privacy-user",
    guildId: "guild-privacy",
    summary: "privacy-user changed a setting",
    type: "privacy_test"
  });
  addExperience("guild-privacy", "privacy-user", 250, { message: true });
  updateLevelProfile("guild-privacy", "privacy-user", {
    accent: "#f3a9b8",
    bio: "Private profile"
  });
  const order = createCheckoutOrder({
    guildId: "guild-privacy",
    plan: "premium",
    provider: "stripe",
    userId: "privacy-user"
  });

  const exported = exportUserData("privacy-user");
  assert.equal(exported.profile.language, "ms");
  assert.equal(exported.levels["guild-privacy"].xp, 250);
  assert.equal(exported.notes.length, 1);
  assert.equal(exported.reminders.length, 1);
  assert.equal(exported.warnings["guild-privacy"].length, 1);
  assert.equal(exported.verificationRequests[0].id, request.id);
  assert.equal(exported.checkoutOrders[0].id, order.id);

  const deleted = deleteUserData("privacy-user");
  assert.equal(deleted.reminderIds.length, 1);
  assert.equal(listNotes("privacy-user").length, 0);
  assert.equal(listReminders("privacy-user").length, 0);
  assert.equal(listWarnings("guild-privacy", "privacy-user").length, 0);
  assert.equal(getLatestVerificationRequest("privacy-user"), null);
  assert.equal(getLevelProfile("guild-privacy", "privacy-user").xp, 0);
  assert.equal(getUser("privacy-user").language, null);
  assert.equal(getCheckoutOrder(order.id).userId, "deleted-user");
});

test("XP, daily streaks, and leaderboards are persisted per server", () => {
  const first = addExperience("level-guild", "level-user", 100, {
    cooldownMs: 60000,
    message: true
  });
  const blocked = addExperience("level-guild", "level-user", 100, {
    cooldownMs: 60000,
    message: true
  });
  const daily = claimDailyExperience("level-guild", "level-user", 1.5);
  const duplicateDaily = claimDailyExperience("level-guild", "level-user", 1.5);

  assert.equal(first.leveledUp, true);
  assert.equal(blocked.awarded, 0);
  assert.equal(daily.claimed, true);
  assert.equal(daily.reward, 105);
  assert.equal(duplicateDaily.claimed, false);
  assert.equal(getUserRank("level-guild", "level-user"), 1);
  assert.equal(getLeaderboard("level-guild", 10)[0].level, 2);
});
