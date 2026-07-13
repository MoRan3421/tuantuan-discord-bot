const crypto = require("crypto");

const DISCORD_API_BASE = "https://discord.com/api/v10";
const DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";
const ADMINISTRATOR_PERMISSION = 1n << 3n;
const MANAGE_GUILD_PERMISSION = 1n << 5n;

function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function isOAuthConfigured({ clientId, clientSecret, publicBaseUrl }) {
  if (!clientId || !clientSecret || !publicBaseUrl) {
    return false;
  }

  return !/your_|replace_|paste_/i.test(clientSecret);
}

function callbackUrl(publicBaseUrl) {
  return new URL("/auth/discord/callback", publicBaseUrl).toString();
}

function authorizationUrl({ clientId, publicBaseUrl, state }) {
  const url = new URL(DISCORD_AUTHORIZE_URL);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", callbackUrl(publicBaseUrl));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "identify guilds");
  url.searchParams.set("state", state);
  return url.toString();
}

async function discordJson(url, options, fetchImplementation = fetch) {
  const response = await fetchImplementation(url, {
    ...options,
    signal: AbortSignal.timeout(10000)
  });
  const text = await response.text();
  let body;

  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const reason = body?.error_description || body?.message || `HTTP ${response.status}`;
    throw new Error(`Discord OAuth request failed: ${reason}`);
  }

  return body;
}

async function exchangeAuthorizationCode(
  { clientId, clientSecret, code, publicBaseUrl },
  fetchImplementation = fetch
) {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    code,
    grant_type: "authorization_code",
    redirect_uri: callbackUrl(publicBaseUrl)
  });

  const result = await discordJson(
    `${DISCORD_API_BASE}/oauth2/token`,
    {
      body,
      headers: { "content-type": "application/x-www-form-urlencoded" },
      method: "POST"
    },
    fetchImplementation
  );

  if (!result?.access_token || result.token_type?.toLowerCase() !== "bearer") {
    throw new Error("Discord OAuth response did not include a bearer token.");
  }

  return result.access_token;
}

function hasManageGuildPermission(guild) {
  if (guild.owner) {
    return true;
  }

  try {
    const permissions = BigInt(guild.permissions || "0");
    return Boolean(
      permissions & ADMINISTRATOR_PERMISSION || permissions & MANAGE_GUILD_PERMISSION
    );
  } catch {
    return false;
  }
}

function sanitizeGuild(guild) {
  return {
    approximateMemberCount: Number(guild.approximate_member_count) || null,
    icon: guild.icon || null,
    id: String(guild.id),
    name: String(guild.name || "Discord Server").slice(0, 100),
    owner: Boolean(guild.owner),
    permissions: String(guild.permissions || "0")
  };
}

function sanitizeUser(user) {
  return {
    avatar: user.avatar || null,
    globalName: String(user.global_name || user.username || "Discord User").slice(0, 80),
    id: String(user.id),
    username: String(user.username || "discord-user").slice(0, 80)
  };
}

async function fetchDiscordIdentity(accessToken, fetchImplementation = fetch) {
  const options = { headers: { authorization: `Bearer ${accessToken}` } };
  const [user, guilds] = await Promise.all([
    discordJson(`${DISCORD_API_BASE}/users/@me`, options, fetchImplementation),
    discordJson(
      `${DISCORD_API_BASE}/users/@me/guilds?limit=200&with_counts=true`,
      options,
      fetchImplementation
    )
  ]);

  if (!/^\d{16,22}$/.test(String(user?.id || "")) || !Array.isArray(guilds)) {
    throw new Error("Discord OAuth identity response was incomplete.");
  }

  return {
    guilds: guilds.filter(hasManageGuildPermission).map(sanitizeGuild),
    user: sanitizeUser(user)
  };
}

module.exports = {
  authorizationUrl,
  callbackUrl,
  exchangeAuthorizationCode,
  fetchDiscordIdentity,
  hasManageGuildPermission,
  isOAuthConfigured,
  randomToken
};
