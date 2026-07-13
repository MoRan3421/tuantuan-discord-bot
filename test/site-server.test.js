const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { once } = require("node:events");

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "tuantuan-site-test-"));

const {
  createDashboardSession,
  getCheckoutOrder,
  getGuild,
  listAutomations,
  setGuildPlan,
  updateUser
} = require("../src/store");
const { startSiteServer } = require("../src/site-server");

async function withServer(run, overrides = {}) {
  const server = startSiteServer({
    clientId: "1481640516931031050",
    getStatus: () => ({ ok: true, ready: true }),
    port: 0,
    publicBaseUrl: "http://localhost:3000",
    ...overrides
  });
  await once(server, "listening");
  const port = server.address().port;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("unconfigured OAuth reports safely and redirects without exposing a secret", async () => {
  await withServer(async (baseUrl) => {
    const sessionResponse = await fetch(`${baseUrl}/api/session`);
    assert.deepEqual(await sessionResponse.json(), {
      authenticated: false,
      oauthConfigured: false
    });

    const authResponse = await fetch(`${baseUrl}/auth/discord`, { redirect: "manual" });
    assert.equal(authResponse.status, 302);
    assert.equal(authResponse.headers.get("location"), "/dashboard?auth=unavailable");
  });
});

test("configured OAuth creates a secure state cookie and Discord authorization redirect", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/auth/discord`, { redirect: "manual" });
    assert.equal(response.status, 302);

    const location = new URL(response.headers.get("location"));
    assert.equal(location.origin, "https://discord.com");
    assert.equal(location.pathname, "/oauth2/authorize");
    assert.equal(location.searchParams.get("client_id"), "1481640516931031050");
    assert.equal(location.searchParams.get("scope"), "identify guilds");
    assert.equal(location.searchParams.get("response_type"), "code");
    assert.equal(
      location.searchParams.get("redirect_uri"),
      "https://panda.example/auth/discord/callback"
    );
    assert.equal(location.searchParams.get("state").length, 43);

    const cookie = response.headers.get("set-cookie");
    assert.match(cookie, /^tt_oauth_state=/);
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, /Secure/);
  }, {
    discordClientSecret: "test-secret",
    publicBaseUrl: "https://panda.example"
  });
});

test("guild settings API requires session, guild access, and CSRF", async () => {
  const guildId = "111111111111111111";
  const session = createDashboardSession({
    guilds: [{ id: guildId, name: "Managed", owner: true, permissions: "0" }],
    user: { id: "222222222222222222", globalName: "Admin", username: "admin" }
  });

  await withServer(async (baseUrl) => {
    const unauthorized = await fetch(`${baseUrl}/api/guilds/${guildId}/settings`);
    assert.equal(unauthorized.status, 401);

    const cookie = `tt_session=${session.id}`;
    const forbidden = await fetch(
      `${baseUrl}/api/guilds/333333333333333333/settings`,
      { headers: { cookie } }
    );
    assert.equal(forbidden.status, 403);

    const missingCsrf = await fetch(`${baseUrl}/api/guilds/${guildId}/settings`, {
      body: JSON.stringify({ modules: { leveling: false } }),
      headers: { "content-type": "application/json", cookie },
      method: "PATCH"
    });
    assert.equal(missingCsrf.status, 403);

    const updated = await fetch(`${baseUrl}/api/guilds/${guildId}/settings`, {
      body: JSON.stringify({ modules: { leveling: false } }),
      headers: {
        "content-type": "application/json",
        cookie,
        "x-csrf-token": session.csrfToken
      },
      method: "PATCH"
    });
    assert.equal(updated.status, 200);
    assert.equal((await updated.json()).settings.modules.leveling, false);
    assert.equal(getGuild(guildId).modules.leveling, false);
  });
});

test("automation API enforces plan access, limits, validation, and CSRF", async () => {
  const guildId = "444444444444444444";
  const session = createDashboardSession({
    guilds: [{ id: guildId, name: "Automation Lab", owner: true, permissions: "0" }],
    user: { id: "555555555555555555", globalName: "Admin", username: "admin" }
  });
  const cookie = `tt_session=${session.id}`;
  const headers = {
    "content-type": "application/json",
    cookie,
    "x-csrf-token": session.csrfToken
  };
  const payload = {
    action: {
      channelId: "666666666666666666",
      message: "Welcome {user}.",
      type: "send_message"
    },
    enabled: true,
    name: "Welcome flow",
    trigger: { type: "member_join" }
  };

  await withServer(async (baseUrl) => {
    const endpoint = `${baseUrl}/api/guilds/${guildId}/automations`;
    const freeResponse = await fetch(endpoint, {
      body: JSON.stringify(payload),
      headers,
      method: "POST"
    });
    assert.equal(freeResponse.status, 403);

    setGuildPlan(guildId, { plan: "pro", planStatus: "active" });
    const missingCsrf = await fetch(endpoint, {
      body: JSON.stringify(payload),
      headers: { "content-type": "application/json", cookie },
      method: "POST"
    });
    assert.equal(missingCsrf.status, 403);

    const createdResponse = await fetch(endpoint, {
      body: JSON.stringify(payload),
      headers,
      method: "POST"
    });
    assert.equal(createdResponse.status, 201);
    const created = (await createdResponse.json()).automation;
    assert.match(created.id, /^au_[a-f0-9]{16}$/);
    assert.equal(getGuild(guildId).modules.automations, true);

    const listed = await (await fetch(endpoint, { headers: { cookie } })).json();
    assert.equal(listed.entitlement.limit, 5);
    assert.equal(listed.automations.length, 1);

    const updatedResponse = await fetch(`${endpoint}/${created.id}`, {
      body: JSON.stringify({ enabled: false }),
      headers,
      method: "PATCH"
    });
    assert.equal(updatedResponse.status, 200);
    assert.equal((await updatedResponse.json()).automation.enabled, false);

    const deletedResponse = await fetch(`${endpoint}/${created.id}`, {
      headers: { cookie, "x-csrf-token": session.csrfToken },
      method: "DELETE"
    });
    assert.equal(deletedResponse.status, 200);
    assert.equal(listAutomations(guildId).length, 0);
  });
});

test("checkout API requires guild access and CSRF, then returns only a trusted hosted URL", async () => {
  const guildId = "777777777777777777";
  const userId = "888888888888888888";
  const session = createDashboardSession({
    guilds: [{ id: guildId, name: "Billing Lab", owner: true, permissions: "0" }],
    user: { id: userId, globalName: "Buyer", username: "buyer" }
  });
  const cookie = `tt_session=${session.id}`;
  let submitted;

  await withServer(async (baseUrl) => {
    const endpoint = `${baseUrl}/api/guilds/${guildId}/billing/checkout`;
    assert.equal((await fetch(endpoint, { method: "POST" })).status, 401);
    const missingCsrf = await fetch(endpoint, {
      body: JSON.stringify({ plan: "premium" }),
      headers: { "content-type": "application/json", cookie },
      method: "POST"
    });
    assert.equal(missingCsrf.status, 403);

    const response = await fetch(endpoint, {
      body: JSON.stringify({ plan: "premium" }),
      headers: {
        "content-type": "application/json",
        cookie,
        "x-csrf-token": session.csrfToken
      },
      method: "POST"
    });
    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.url, "https://checkout.stripe.com/c/pay/cs_test_hosted");
    assert.equal(submitted.guildId, guildId);
    assert.equal(submitted.userId, userId);
    assert.equal(getCheckoutOrder(body.orderId).status, "checkout_created");
  }, {
    checkoutPlans: ["premium"],
    createBillingCheckout: async (request) => {
      submitted = request;
      return {
        id: "cs_test_hosted",
        url: "https://checkout.stripe.com/c/pay/cs_test_hosted"
      };
    }
  });
});

test("checkout API keeps verified and custom plans behind their commercial gates", async () => {
  const guildId = "999999999999999999";
  const userId = "1099999999999999999";
  const session = createDashboardSession({
    guilds: [{ id: guildId, name: "Verified Lab", owner: true, permissions: "0" }],
    user: { id: userId, globalName: "Applicant", username: "applicant" }
  });
  const headers = {
    "content-type": "application/json",
    cookie: `tt_session=${session.id}`,
    "x-csrf-token": session.csrfToken
  };

  await withServer(async (baseUrl) => {
    const endpoint = `${baseUrl}/api/guilds/${guildId}/billing/checkout`;
    const unverified = await fetch(endpoint, {
      body: JSON.stringify({ plan: "student" }),
      headers,
      method: "POST"
    });
    assert.equal(unverified.status, 403);

    updateUser(userId, { plan: "student", verificationStatus: "verified" });
    const verified = await fetch(endpoint, {
      body: JSON.stringify({ plan: "student" }),
      headers,
      method: "POST"
    });
    assert.equal(verified.status, 201);

    const enterprise = await fetch(endpoint, {
      body: JSON.stringify({ plan: "enterprise" }),
      headers,
      method: "POST"
    });
    assert.equal(enterprise.status, 409);
  }, {
    checkoutPlans: ["student"],
    createBillingCheckout: async ({ orderId }) => ({
      id: "cs_test_student",
      orderId,
      url: "https://checkout.stripe.com/c/pay/cs_test_student"
    })
  });
});
