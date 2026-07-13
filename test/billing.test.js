const assert = require("node:assert/strict");
const test = require("node:test");

const {
  parseBillingEvent,
  signBody,
  verifySignature
} = require("../src/billing");

const GUILD_ID = "1481640516931031050";

test("timestamped billing signatures reject tampering and stale requests", () => {
  const body = JSON.stringify({ guildId: GUILD_ID, plan: "premium" });
  const secret = "test-secret-with-enough-entropy";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = signBody(body, secret, timestamp);

  assert.equal(verifySignature(body, signature, secret, timestamp), true);
  assert.equal(verifySignature(`${body} `, signature, secret, timestamp), false);
  assert.equal(
    verifySignature(body, signature, secret, String(Number(timestamp) - 301)),
    false
  );
});

test("billing events normalize provider data and expiration", () => {
  const event = parseBillingEvent(
    JSON.stringify({
      currentPeriodEnd: 1893456000,
      customerId: "cus_123",
      guildId: GUILD_ID,
      id: "evt_123",
      membershipLevel: 4,
      plan: "premium",
      provider: "test",
      status: "active"
    })
  );

  assert.equal(event.eventId, "evt_123");
  assert.equal(event.plan, "premium");
  assert.equal(event.membershipPoints, 700);
  assert.equal(event.planExpiresAt, "2030-01-01T00:00:00.000Z");
  assert.equal(event.planStatus, "active");
});

test("billing events reject invalid commercial data", () => {
  assert.throws(
    () => parseBillingEvent(JSON.stringify({ guildId: "not-a-guild", plan: "premium" })),
    /valid Discord guildId/
  );
  assert.throws(
    () => parseBillingEvent(JSON.stringify({ guildId: GUILD_ID, plan: "unknown" })),
    /unknown plan/
  );
  assert.throws(
    () => parseBillingEvent(JSON.stringify({ guildId: GUILD_ID, plan: "premium", status: "mystery" })),
    /unknown subscription status/
  );
  assert.throws(
    () => parseBillingEvent(JSON.stringify({ guildId: GUILD_ID, membershipLevel: 8, plan: "premium" })),
    /invalid membership level/
  );
});
