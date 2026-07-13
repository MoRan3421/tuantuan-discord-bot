const assert = require("node:assert/strict");
const test = require("node:test");

const { normalizeDashboardPatch } = require("../src/dashboard-settings");

const currentGuild = {
  language: "en",
  leveling: { announceLevelUps: true, xpCooldownSeconds: 60 },
  moderation: {
    antiRaid: true,
    antiSpam: true,
    auditTrail: true,
    gentleWarnings: true,
    linkSafety: true
  },
  modules: { leveling: true, music: true, welcome: true },
  welcomeChannelId: null,
  welcomeMessage: "Welcome {user} to {server}.",
  welcomeRoleId: null
};

test("dashboard patch accepts only normalized operational settings", () => {
  const patch = normalizeDashboardPatch(
    {
      language: "zh",
      leveling: { announceLevelUps: false, xpCooldownSeconds: 120 },
      modules: { leveling: false },
      welcome: {
        channelId: "111111111111111111",
        message: "Welcome {user}.",
        roleId: "222222222222222222"
      }
    },
    currentGuild
  );

  assert.equal(patch.language, "zh");
  assert.equal(patch.modules.leveling, false);
  assert.equal(patch.modules.music, true);
  assert.equal(patch.leveling.xpCooldownSeconds, 120);
  assert.equal(patch.welcomeChannelId, "111111111111111111");
  assert.equal(patch.welcomeRoleId, "222222222222222222");
});

test("dashboard patch rejects commercial fields and malformed values", () => {
  assert.throws(
    () => normalizeDashboardPatch({ plan: "enterprise" }, currentGuild),
    /not allowed/
  );
  assert.throws(
    () => normalizeDashboardPatch({ modules: { unknown: true } }, currentGuild),
    /not an allowed boolean/
  );
  assert.throws(
    () => normalizeDashboardPatch({ leveling: { xpCooldownSeconds: 5 } }, currentGuild),
    /between 30 and 300/
  );
  assert.throws(
    () => normalizeDashboardPatch({ welcome: { channelId: "bad" } }, currentGuild),
    /Discord ID/
  );
  assert.throws(
    () => normalizeDashboardPatch({ modules: { automations: true } }, currentGuild),
    /requires an active plan/
  );
  assert.equal(
    normalizeDashboardPatch(
      { modules: { automations: true } },
      { ...currentGuild, plan: "pro", planStatus: "active" }
    ).modules.automations,
    true
  );
});
