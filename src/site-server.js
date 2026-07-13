const fs = require("fs");
const http = require("http");
const path = require("path");
const { commandDefinitions } = require("./commands");
const {
  automationEntitlement,
  normalizeAutomationInput
} = require("./automations");
const {
  authorizationUrl,
  exchangeAuthorizationCode,
  fetchDiscordIdentity,
  isOAuthConfigured,
  randomToken
} = require("./dashboard-auth");
const { normalizeDashboardPatch } = require("./dashboard-settings");
const { FEATURES, MEMBERSHIP_LEVELS, TIERS, listTiers } = require("./plans");
const { trustedCheckoutUrl } = require("./stripe-billing");
const {
  addAuditEvent,
  createAutomation,
  createCheckoutOrder,
  createDashboardSession,
  deleteAutomation,
  deleteDashboardSession,
  getDashboardSession,
  getAutomation,
  getGuild,
  getUser,
  listAutomations,
  updateAutomation,
  updateCheckoutOrder,
  updateGuild
} = require("./store");

const PUBLIC_DIR = path.join(__dirname, "..", "public");
const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
  ".webp": "image/webp"
};
const PORTAL_ROUTES = new Set([
  "/dashboard",
  "/dashboard/automations",
  "/dashboard/levels",
  "/dashboard/moderation",
  "/dashboard/modules",
  "/dashboard/welcome",
  "/features",
  "/pricing",
  "/commands"
]);
const SESSION_COOKIE = "tt_session";
const OAUTH_STATE_COOKIE = "tt_oauth_state";

function parseCookies(header) {
  const cookies = {};
  for (const part of String(header || "").split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) {
      continue;
    }
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key) {
      cookies[key] = value;
    }
  }
  return cookies;
}

function cookieValue(name, value, { maxAge, secure }) {
  const parts = [
    `${name}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.max(0, Math.floor(maxAge))}`
  ];
  if (secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

function appendCookie(response, value) {
  const existing = response.getHeader("set-cookie");
  const cookies = existing ? (Array.isArray(existing) ? existing : [existing]) : [];
  response.setHeader("set-cookie", [...cookies, value]);
}

function redirect(response, location) {
  response.writeHead(302, { "cache-control": "no-store", location });
  response.end();
}

function safeTokenEqual(left, right) {
  const leftBuffer = Buffer.from(String(left || ""), "utf8");
  const rightBuffer = Buffer.from(String(right || ""), "utf8");
  return leftBuffer.length === rightBuffer.length &&
    leftBuffer.length > 0 &&
    require("crypto").timingSafeEqual(leftBuffer, rightBuffer);
}

function publicSession(session, oauthConfigured) {
  if (!session) {
    return { authenticated: false, oauthConfigured };
  }

  const account = getUser(session.user.id);
  return {
    account: {
      plan: account.plan,
      verificationStatus: account.verificationStatus
    },
    authenticated: true,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt,
    guilds: session.guilds.map(({ permissions, ...guild }) => guild),
    oauthConfigured,
    user: session.user
  };
}

function publicGuildSettings(guild) {
  return {
    language: guild.language,
    leveling: guild.leveling,
    membershipPoints: guild.membershipPoints,
    moderation: guild.moderation,
    modules: guild.modules,
    plan: guild.plan,
    planExpiresAt: guild.planExpiresAt,
    planStatus: guild.planStatus,
    welcome: {
      channelId: guild.welcomeChannelId,
      message: guild.welcomeMessage,
      roleId: guild.welcomeRoleId
    }
  };
}

function publicAutomation(automation) {
  return {
    action: automation.action,
    createdAt: automation.createdAt,
    enabled: automation.enabled,
    failures: automation.failures,
    id: automation.id,
    lastError: automation.lastError,
    lastRunAt: automation.lastRunAt,
    name: automation.name,
    runs: automation.runs,
    trigger: automation.trigger,
    updatedAt: automation.updatedAt
  };
}

function publicCatalog(checkoutPlans = new Set()) {
  return {
    commands: commandDefinitions.map((command) => {
      const definition = command.toJSON();
      return {
        description: definition.description,
        name: definition.name,
        options: definition.options?.map((option) => option.name) || []
      };
    }),
    features: Object.keys(FEATURES),
    membershipLevels: MEMBERSHIP_LEVELS,
    plans: listTiers().map((tier) => ({
      checkoutAvailable: checkoutPlans.has(tier.name),
      features: tier.features,
      limits: tier.limits,
      monthlyPrice: tier.monthlyPrice,
      name: tier.name,
      paid: Boolean(tier.paid),
      rank: tier.rank,
      requiresVerification: tier.requiresVerification,
      xpMultiplier: tier.xpMultiplier
    }))
  };
}

function setSecurityHeaders(response) {
  response.setHeader(
    "content-security-policy",
    "default-src 'self'; base-uri 'self'; connect-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; img-src 'self' data:; object-src 'none'; script-src 'self'; style-src 'self'"
  );
  response.setHeader("permissions-policy", "camera=(), geolocation=(), microphone=()");
  response.setHeader("referrer-policy", "strict-origin-when-cross-origin");
  response.setHeader("x-content-type-options", "nosniff");
  response.setHeader("x-frame-options", "DENY");
}

function sendJson(response, value, statusCode = 200) {
  response.writeHead(statusCode, {
    "cache-control": "no-store",
    "content-type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(value));
}

function sendError(response, statusCode, error) {
  sendJson(response, { ok: false, error }, statusCode);
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    request.on("data", (chunk) => {
      size += chunk.length;

      if (size > 1024 * 128) {
        reject(new Error("Request body too large."));
        request.destroy();
        return;
      }

      chunks.push(chunk);
    });

    request.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    request.on("error", reject);
  });
}

function safePublicPath(requestPath) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(requestPath);
  } catch {
    return null;
  }

  const cleanPath = decodedPath === "/" ? "/index.html" : decodedPath;
  const resolvedPath = path.normalize(path.join(PUBLIC_DIR, cleanPath));
  const relativePath = path.relative(PUBLIC_DIR, resolvedPath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return null;
  }

  return resolvedPath;
}

function inviteUrl(clientId) {
  if (!clientId) {
    return "/";
  }

  const permissions = "412317273152";
  return `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&scope=bot%20applications.commands`;
}

function methodNotAllowed(response) {
  sendError(response, 405, "method_not_allowed");
}

function staticCacheControl(filePath) {
  if (filePath.startsWith(path.join(PUBLIC_DIR, "assets"))) {
    return "public, max-age=86400";
  }

  if (path.extname(filePath) === ".html") {
    return "no-cache";
  }

  return "public, max-age=300";
}

function startSiteServer({
  billingWebhook,
  checkoutPlans = [],
  clientId,
  createBillingCheckout,
  discordClientSecret = "",
  exitOnListenError = false,
  getGuildRuntime,
  getStatus,
  port,
  publicBaseUrl = `http://localhost:${port}`,
  stripeWebhook
}) {
  const oauthConfig = {
    clientId,
    clientSecret: discordClientSecret,
    publicBaseUrl
  };
  const oauthConfigured = isOAuthConfigured(oauthConfig);
  const checkoutPlanSet = new Set(checkoutPlans);
  const secureCookies = new URL(publicBaseUrl).protocol === "https:";

  const server = http.createServer(async (request, response) => {
    setSecurityHeaders(response);

    let requestUrl;

    try {
      requestUrl = new URL(request.url, "http://localhost");
    } catch {
      sendError(response, 400, "invalid_url");
      return;
    }

    const pathname = requestUrl.pathname;

    if (pathname === "/api/session") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        methodNotAllowed(response);
        return;
      }
      const cookies = parseCookies(request.headers.cookie);
      const session = getDashboardSession(cookies[SESSION_COOKIE]);
      sendJson(response, publicSession(session, oauthConfigured));
      return;
    }

    if (pathname === "/auth/discord") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        methodNotAllowed(response);
        return;
      }
      if (!oauthConfigured) {
        redirect(response, "/dashboard?auth=unavailable");
        return;
      }
      const state = randomToken();
      appendCookie(
        response,
        cookieValue(OAUTH_STATE_COOKIE, state, {
          maxAge: 10 * 60,
          secure: secureCookies
        })
      );
      redirect(response, authorizationUrl({ ...oauthConfig, state }));
      return;
    }

    if (pathname === "/auth/discord/callback") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        methodNotAllowed(response);
        return;
      }
      const cookies = parseCookies(request.headers.cookie);
      appendCookie(
        response,
        cookieValue(OAUTH_STATE_COOKIE, "", { maxAge: 0, secure: secureCookies })
      );
      const state = requestUrl.searchParams.get("state");
      const code = requestUrl.searchParams.get("code");
      if (
        !oauthConfigured ||
        requestUrl.searchParams.has("error") ||
        !code ||
        !/^[A-Za-z0-9_-]{43}$/.test(state || "") ||
        !safeTokenEqual(state, cookies[OAUTH_STATE_COOKIE])
      ) {
        redirect(response, "/dashboard?auth=denied");
        return;
      }

      try {
        const accessToken = await exchangeAuthorizationCode({ ...oauthConfig, code });
        const identity = await fetchDiscordIdentity(accessToken);
        const session = createDashboardSession(identity);
        appendCookie(
          response,
          cookieValue(SESSION_COOKIE, session.id, {
            maxAge: 8 * 60 * 60,
            secure: secureCookies
          })
        );
        redirect(response, "/dashboard");
      } catch (error) {
        console.error(`Discord OAuth callback failed: ${error.message}`);
        redirect(response, "/dashboard?auth=failed");
      }
      return;
    }

    if (pathname === "/api/logout") {
      if (request.method !== "POST") {
        methodNotAllowed(response);
        return;
      }
      const cookies = parseCookies(request.headers.cookie);
      const session = getDashboardSession(cookies[SESSION_COOKIE]);
      if (!session || !safeTokenEqual(request.headers["x-csrf-token"], session.csrfToken)) {
        sendError(response, 403, "invalid_csrf_token");
        return;
      }
      deleteDashboardSession(session.id);
      appendCookie(
        response,
        cookieValue(SESSION_COOKIE, "", { maxAge: 0, secure: secureCookies })
      );
      sendJson(response, { ok: true });
      return;
    }

    const guildAutomationMatch = pathname.match(
      /^\/api\/guilds\/(\d{16,22})\/automations(?:\/(au_[a-f0-9]{16}))?$/
    );
    if (guildAutomationMatch) {
      const guildId = guildAutomationMatch[1];
      const automationId = guildAutomationMatch[2] || null;
      const collectionMethod = !automationId && ["GET", "POST"].includes(request.method);
      const itemMethod = automationId && ["PATCH", "DELETE"].includes(request.method);
      if (!collectionMethod && !itemMethod) {
        methodNotAllowed(response);
        return;
      }

      const cookies = parseCookies(request.headers.cookie);
      const session = getDashboardSession(cookies[SESSION_COOKIE]);
      if (!session) {
        sendError(response, 401, "authentication_required");
        return;
      }
      if (!session.guilds.some((guild) => guild.id === guildId)) {
        sendError(response, 403, "guild_access_denied");
        return;
      }

      const currentGuild = getGuild(guildId);
      const entitlement = automationEntitlement(currentGuild);
      if (request.method === "GET") {
        sendJson(response, {
          automations: listAutomations(guildId).map(publicAutomation),
          entitlement,
          ok: true
        });
        return;
      }

      if (!safeTokenEqual(request.headers["x-csrf-token"], session.csrfToken)) {
        sendError(response, 403, "invalid_csrf_token");
        return;
      }

      if (request.method === "DELETE") {
        const deleted = deleteAutomation(guildId, automationId);
        if (!deleted) {
          sendError(response, 404, "automation_not_found");
          return;
        }
        addAuditEvent({
          actorId: session.user.id,
          guildId,
          summary: `Deleted automation ${deleted.name}`,
          type: "automation_deleted"
        });
        sendJson(response, { ok: true });
        return;
      }

      if (!entitlement.entitled) {
        sendError(response, 403, "automation_plan_required");
        return;
      }
      if (!String(request.headers["content-type"] || "").startsWith("application/json")) {
        sendError(response, 415, "application_json_required");
        return;
      }

      try {
        const submitted = JSON.parse(await readBody(request));
        if (request.method === "POST") {
          if (listAutomations(guildId).length >= entitlement.limit) {
            sendError(response, 409, "automation_limit_reached");
            return;
          }
          const automation = createAutomation(
            guildId,
            normalizeAutomationInput(submitted)
          );
          updateGuild(guildId, {
            modules: { ...currentGuild.modules, automations: true }
          });
          addAuditEvent({
            actorId: session.user.id,
            guildId,
            summary: `Created automation ${automation.name}`,
            type: "automation_created"
          });
          sendJson(response, { automation: publicAutomation(automation), ok: true }, 201);
          return;
        }

        const existing = getAutomation(guildId, automationId);
        if (!existing) {
          sendError(response, 404, "automation_not_found");
          return;
        }
        const automation = updateAutomation(
          guildId,
          automationId,
          normalizeAutomationInput(submitted, existing)
        );
        addAuditEvent({
          actorId: session.user.id,
          guildId,
          summary: `Updated automation ${automation.name}`,
          type: "automation_updated"
        });
        sendJson(response, { automation: publicAutomation(automation), ok: true });
      } catch (error) {
        sendError(response, 400, error.message);
      }
      return;
    }

    const guildCheckoutMatch = pathname.match(
      /^\/api\/guilds\/(\d{16,22})\/billing\/checkout$/
    );
    if (guildCheckoutMatch) {
      if (request.method !== "POST") {
        methodNotAllowed(response);
        return;
      }
      const cookies = parseCookies(request.headers.cookie);
      const session = getDashboardSession(cookies[SESSION_COOKIE]);
      if (!session) {
        sendError(response, 401, "authentication_required");
        return;
      }
      const guildId = guildCheckoutMatch[1];
      if (!session.guilds.some((guild) => guild.id === guildId)) {
        sendError(response, 403, "guild_access_denied");
        return;
      }
      if (!safeTokenEqual(request.headers["x-csrf-token"], session.csrfToken)) {
        sendError(response, 403, "invalid_csrf_token");
        return;
      }
      if (!String(request.headers["content-type"] || "").startsWith("application/json")) {
        sendError(response, 415, "application_json_required");
        return;
      }

      let plan;
      try {
        plan = String(JSON.parse(await readBody(request)).plan || "").trim().toLowerCase();
      } catch {
        sendError(response, 400, "invalid_json");
        return;
      }
      const tier = TIERS[plan];
      if (!tier) {
        sendError(response, 400, "unknown_plan");
        return;
      }
      if (!tier.paid) {
        sendError(response, 400, "checkout_not_required");
        return;
      }
      if (plan === "enterprise") {
        sendError(response, 409, "custom_plan_contact_required");
        return;
      }
      if (!createBillingCheckout || !checkoutPlanSet.has(plan)) {
        sendError(response, 503, "checkout_unavailable");
        return;
      }
      if (tier.requiresVerification) {
        const user = getUser(session.user.id);
        if (user.plan !== plan || user.verificationStatus !== "verified") {
          sendError(response, 403, "plan_verification_required");
          return;
        }
      }

      const order = createCheckoutOrder({
        guildId,
        plan,
        provider: "stripe",
        userId: session.user.id
      });
      try {
        const checkout = await createBillingCheckout({
          guildId,
          orderId: order.id,
          plan,
          userId: session.user.id
        });
        if (!checkout?.id || !trustedCheckoutUrl(checkout.url)) {
          throw new Error("Billing provider returned an invalid checkout session.");
        }
        updateCheckoutOrder(order.id, {
          checkoutSessionId: checkout.id,
          status: "checkout_created"
        });
        addAuditEvent({
          actorId: session.user.id,
          guildId,
          summary: `Created Stripe checkout for ${plan} (${order.id})`,
          type: "billing_checkout_created"
        });
        sendJson(response, { ok: true, orderId: order.id, url: checkout.url }, 201);
      } catch (error) {
        updateCheckoutOrder(order.id, {
          error: String(error.message || "Checkout failed.").slice(0, 500),
          status: "failed"
        });
        sendError(response, 502, "checkout_creation_failed");
      }
      return;
    }

    const guildSettingsMatch = pathname.match(
      /^\/api\/guilds\/(\d{16,22})\/settings$/
    );
    if (guildSettingsMatch) {
      if (request.method !== "GET" && request.method !== "PATCH") {
        methodNotAllowed(response);
        return;
      }
      const cookies = parseCookies(request.headers.cookie);
      const session = getDashboardSession(cookies[SESSION_COOKIE]);
      if (!session) {
        sendError(response, 401, "authentication_required");
        return;
      }
      const guildId = guildSettingsMatch[1];
      if (!session.guilds.some((guild) => guild.id === guildId)) {
        sendError(response, 403, "guild_access_denied");
        return;
      }

      if (request.method === "PATCH") {
        if (!safeTokenEqual(request.headers["x-csrf-token"], session.csrfToken)) {
          sendError(response, 403, "invalid_csrf_token");
          return;
        }
        if (!String(request.headers["content-type"] || "").startsWith("application/json")) {
          sendError(response, 415, "application_json_required");
          return;
        }
        try {
          const submitted = JSON.parse(await readBody(request));
          const current = getGuild(guildId);
          const patch = normalizeDashboardPatch(submitted, current);
          const updated = updateGuild(guildId, patch);
          addAuditEvent({
            actorId: session.user.id,
            guildId,
            summary: `Dashboard settings updated: ${Object.keys(patch).join(", ")}`,
            type: "dashboard_settings_updated"
          });
          const runtime = getGuildRuntime ? await getGuildRuntime(guildId) : null;
          sendJson(response, {
            ok: true,
            runtime,
            settings: publicGuildSettings(updated)
          });
        } catch (error) {
          sendError(response, 400, error.message);
        }
        return;
      }

      const runtime = getGuildRuntime ? await getGuildRuntime(guildId) : null;
      sendJson(response, {
        ok: true,
        runtime,
        settings: publicGuildSettings(getGuild(guildId))
      });
      return;
    }

    if (pathname === "/health" || pathname === "/api/status") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        methodNotAllowed(response);
        return;
      }

      sendJson(response, getStatus());
      return;
    }

    if (pathname === "/api/catalog") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        methodNotAllowed(response);
        return;
      }

      sendJson(response, publicCatalog(checkoutPlanSet));
      return;
    }

    if (pathname === "/api/billing/stripe-webhook") {
      if (request.method !== "POST") {
        methodNotAllowed(response);
        return;
      }
      if (!stripeWebhook) {
        sendError(response, 503, "stripe_webhook_disabled");
        return;
      }
      try {
        const body = await readBody(request);
        const result = await stripeWebhook({ body, headers: request.headers });
        sendJson(response, { ok: true, result });
      } catch (error) {
        sendError(response, 400, error.message);
      }
      return;
    }

    if (pathname === "/api/billing/webhook") {
      if (request.method !== "POST") {
        methodNotAllowed(response);
        return;
      }

      if (!billingWebhook) {
        response.writeHead(503, {
          "content-type": "application/json; charset=utf-8"
        });
        response.end(JSON.stringify({ ok: false, error: "billing_webhook_disabled" }));
        return;
      }

      try {
        const body = await readBody(request);
        const result = await billingWebhook({
          body,
          headers: request.headers
        });
        sendJson(response, { ok: true, result });
      } catch (error) {
        response.writeHead(400, {
          "content-type": "application/json; charset=utf-8"
        });
        response.end(JSON.stringify({ ok: false, error: error.message }));
      }
      return;
    }

    if (pathname === "/invite") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        methodNotAllowed(response);
        return;
      }

      response.writeHead(302, {
        "cache-control": "no-store",
        location: inviteUrl(clientId)
      });
      response.end();
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      methodNotAllowed(response);
      return;
    }

    const filePath = PORTAL_ROUTES.has(pathname.replace(/\/$/, ""))
      ? path.join(PUBLIC_DIR, "portal.html")
      : safePublicPath(pathname);

    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      response.writeHead(404, {
        "content-type": "text/plain; charset=utf-8"
      });
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "cache-control": staticCacheControl(filePath),
      "content-type": CONTENT_TYPES[path.extname(filePath)] || "application/octet-stream"
    });

    if (request.method === "HEAD") {
      response.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      if (!response.headersSent) {
        sendError(response, 500, "file_read_failed");
      } else {
        response.destroy();
      }
    });
    stream.pipe(response);
  });

  server.headersTimeout = 12000;
  server.keepAliveTimeout = 5000;
  server.requestTimeout = 15000;

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use. Close the old server or set PORT to another value, for example PORT=3001.`
      );
    } else {
      console.error(error);
    }

    if (exitOnListenError) {
      process.exitCode = 1;
    }
  });

  server.listen(port, "0.0.0.0", () => {
    console.log(`Tuantuan Panda website listening on port ${port}`);
  });

  return server;
}

module.exports = {
  startSiteServer
};
