function optionalList(value) {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function readConfig({ requireToken = true } = {}) {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const port = Number(process.env.PORT || 3000);
  const errors = [];
  const tokenLooksPlaceholder =
    !token ||
    token.includes("paste_your") ||
    token.includes("your_discord_bot_token") ||
    token.includes("replace_with_new_reset_bot_token");

  if (requireToken && tokenLooksPlaceholder) {
    errors.push("DISCORD_TOKEN is missing or still uses the placeholder value.");
  }

  if (!clientId) {
    errors.push("CLIENT_ID is required.");
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push("PORT must be a number between 1 and 65535.");
  }

  if (errors.length) {
    throw new Error(`Invalid configuration:\n- ${errors.join("\n- ")}`);
  }

  return {
    billingWebhookSecret: process.env.BILLING_WEBHOOK_SECRET || "",
    botOwnerIds: optionalList(process.env.BOT_OWNER_IDS),
    clientId,
    databaseUrl: process.env.DATABASE_URL || "",
    defaultLanguage: process.env.DEFAULT_LANGUAGE || "en",
    discordClientSecret: process.env.DISCORD_CLIENT_SECRET || "",
    enterpriseVerifyCode: process.env.ENTERPRISE_VERIFY_CODE,
    guildId: process.env.GUILD_ID,
    port,
    publicBaseUrl: process.env.PUBLIC_BASE_URL || `http://localhost:${port}`,
    studentVerifyCode: process.env.STUDENT_VERIFY_CODE,
    supportServerUrl: process.env.SUPPORT_SERVER_URL || "",
    stripePrices: {
      basic: process.env.STRIPE_PRICE_BASIC || "",
      business: process.env.STRIPE_PRICE_BUSINESS || "",
      community: process.env.STRIPE_PRICE_COMMUNITY || "",
      creator: process.env.STRIPE_PRICE_CREATOR || "",
      plus: process.env.STRIPE_PRICE_PLUS || "",
      premium: process.env.STRIPE_PRICE_PREMIUM || "",
      pro: process.env.STRIPE_PRICE_PRO || "",
      starter: process.env.STRIPE_PRICE_STARTER || "",
      student: process.env.STRIPE_PRICE_STUDENT || ""
    },
    stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
    token
  };
}

module.exports = {
  isPlaceholderToken: (token) =>
    !token ||
    token.includes("paste_your") ||
    token.includes("your_discord_bot_token") ||
    token.includes("replace_with_new_reset_bot_token"),
  readConfig
};
