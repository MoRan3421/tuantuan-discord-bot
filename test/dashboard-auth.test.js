const assert = require("node:assert/strict");
const test = require("node:test");

const {
  authorizationUrl,
  callbackUrl,
  exchangeAuthorizationCode,
  fetchDiscordIdentity,
  hasManageGuildPermission
} = require("../src/dashboard-auth");

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    headers: { "content-type": "application/json" },
    status
  });
}

test("Discord authorization URL uses code flow, state, identify, and guilds", () => {
  const url = new URL(
    authorizationUrl({
      clientId: "1481640516931031050",
      publicBaseUrl: "https://panda.example",
      state: "a".repeat(43)
    })
  );

  assert.equal(url.origin, "https://discord.com");
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("scope"), "identify guilds");
  assert.equal(url.searchParams.get("state"), "a".repeat(43));
  assert.equal(
    url.searchParams.get("redirect_uri"),
    "https://panda.example/auth/discord/callback"
  );
  assert.equal(callbackUrl("http://localhost:3000"), "http://localhost:3000/auth/discord/callback");
});

test("manageable guilds require owner, Administrator, or Manage Server", () => {
  assert.equal(hasManageGuildPermission({ owner: true, permissions: "0" }), true);
  assert.equal(hasManageGuildPermission({ owner: false, permissions: "8" }), true);
  assert.equal(hasManageGuildPermission({ owner: false, permissions: "32" }), true);
  assert.equal(hasManageGuildPermission({ owner: false, permissions: "1024" }), false);
  assert.equal(hasManageGuildPermission({ owner: false, permissions: "invalid" }), false);
});

test("OAuth code exchange and identity lookup discard non-manageable guilds", async () => {
  const requests = [];
  const fakeFetch = async (url, options = {}) => {
    requests.push({ body: options.body?.toString(), url: String(url) });
    if (String(url).endsWith("/oauth2/token")) {
      return jsonResponse({ access_token: "temporary-access", token_type: "Bearer" });
    }
    if (String(url).includes("/users/@me/guilds")) {
      return jsonResponse([
        { id: "111111111111111111", name: "Managed", owner: false, permissions: "32" },
        { id: "222222222222222222", name: "Member only", owner: false, permissions: "1024" }
      ]);
    }
    return jsonResponse({
      avatar: null,
      global_name: "Panda Admin",
      id: "333333333333333333",
      username: "panda-admin"
    });
  };

  const accessToken = await exchangeAuthorizationCode(
    {
      clientId: "1481640516931031050",
      clientSecret: "new-secret",
      code: "oauth-code",
      publicBaseUrl: "https://panda.example"
    },
    fakeFetch
  );
  const identity = await fetchDiscordIdentity(accessToken, fakeFetch);

  assert.equal(accessToken, "temporary-access");
  assert.equal(identity.user.globalName, "Panda Admin");
  assert.deepEqual(identity.guilds.map((guild) => guild.id), ["111111111111111111"]);
  assert.match(requests[0].body, /grant_type=authorization_code/);
});
