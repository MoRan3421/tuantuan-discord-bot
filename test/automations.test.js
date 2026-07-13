const assert = require("node:assert/strict");
const test = require("node:test");
const {
  automationEntitlement,
  normalizeAutomationInput
} = require("../src/automations");

test("automation payloads normalize supported triggers and actions", () => {
  const automation = normalizeAutomationInput({
    action: {
      channelId: "111111111111111111",
      message: "Welcome {user} to {server}.",
      type: "send_message"
    },
    enabled: true,
    name: "Welcome message",
    trigger: { type: "member_join" }
  });

  assert.equal(automation.trigger.type, "member_join");
  assert.equal(automation.action.channelId, "111111111111111111");
  assert.equal(automation.enabled, true);
});

test("automation payloads reject unsupported fields and malformed Discord IDs", () => {
  assert.throws(
    () => normalizeAutomationInput({ name: "Bad", secret: "nope" }),
    /not allowed/
  );
  assert.throws(
    () => normalizeAutomationInput({
      action: { roleId: "bad", type: "add_role" },
      name: "Role",
      trigger: { level: 10, type: "level_reached" }
    }),
    /Discord ID/
  );
});

test("automation access follows active commercial plan limits", () => {
  assert.deepEqual(
    automationEntitlement({ plan: "free", planStatus: "active" }),
    { entitled: false, limit: 0, minimumPlan: "pro", plan: "free" }
  );
  assert.equal(
    automationEntitlement({ plan: "pro", planStatus: "active" }).limit,
    5
  );
  assert.equal(
    automationEntitlement({
      plan: "enterprise",
      planExpiresAt: new Date(Date.now() - 1000).toISOString(),
      planStatus: "active"
    }).entitled,
    false
  );
});
