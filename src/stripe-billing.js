const crypto = require("crypto");
const { TIERS } = require("./plans");

const STRIPE_API_URL = "https://api.stripe.com/v1/checkout/sessions";
const MAX_SIGNATURE_AGE_SECONDS = 300;

function stripeCheckoutPlans(config) {
  if (!isStripeConfigured(config)) {
    return [];
  }

  return Object.entries(config.stripePrices || {})
    .filter(([plan, priceId]) => Boolean(TIERS[plan]?.paid && priceId && plan !== "enterprise"))
    .map(([plan]) => plan);
}

function isStripeConfigured(config) {
  return Boolean(config?.stripeSecretKey && config?.stripeWebhookSecret);
}

function trustedCheckoutUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

async function createStripeCheckoutSession({
  fetchImpl = globalThis.fetch,
  guildId,
  orderId,
  plan,
  priceId,
  publicBaseUrl,
  secretKey,
  userId
}) {
  if (typeof fetchImpl !== "function") {
    throw new Error("Stripe checkout requires a fetch implementation.");
  }
  if (!secretKey || !priceId) {
    throw new Error("Stripe checkout is not configured for this plan.");
  }
  if (!TIERS[plan]?.paid || plan === "enterprise") {
    throw new Error("This plan cannot use self-service checkout.");
  }

  const baseUrl = new URL(publicBaseUrl);
  const successUrl = new URL("/pricing", baseUrl);
  successUrl.searchParams.set("checkout", "success");
  successUrl.searchParams.set("session_id", "{CHECKOUT_SESSION_ID}");
  const cancelUrl = new URL("/pricing", baseUrl);
  cancelUrl.searchParams.set("checkout", "canceled");

  const form = new URLSearchParams();
  form.set("mode", "subscription");
  form.set("success_url", successUrl.toString());
  form.set("cancel_url", cancelUrl.toString());
  form.set("client_reference_id", orderId);
  form.set("line_items[0][price]", priceId);
  form.set("line_items[0][quantity]", "1");
  form.set("allow_promotion_codes", "true");

  const metadata = { guildId, orderId, plan, userId };
  for (const [key, value] of Object.entries(metadata)) {
    form.set(`metadata[${key}]`, value);
    form.set(`subscription_data[metadata][${key}]`, value);
  }

  const response = await fetchImpl(STRIPE_API_URL, {
    body: form,
    headers: {
      authorization: `Bearer ${secretKey}`,
      "content-type": "application/x-www-form-urlencoded",
      "idempotency-key": orderId
    },
    method: "POST",
    signal: AbortSignal.timeout(12000)
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = String(data.error?.message || "Stripe rejected the checkout request.")
      .replaceAll(secretKey, "[redacted]")
      .slice(0, 300);
    throw new Error(`Stripe checkout failed (${response.status}): ${message}`);
  }
  if (!/^cs_(?:test_|live_)?[A-Za-z0-9]+$/.test(String(data.id || ""))) {
    throw new Error("Stripe returned an invalid Checkout Session ID.");
  }
  if (!trustedCheckoutUrl(data.url)) {
    throw new Error("Stripe returned an untrusted Checkout URL.");
  }

  return { id: data.id, url: data.url };
}

function safeHexEqual(expected, received) {
  if (!/^[a-f0-9]{64}$/i.test(received || "")) {
    return false;
  }
  const expectedBuffer = Buffer.from(expected, "hex");
  const receivedBuffer = Buffer.from(received, "hex");
  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

function verifyStripeSignature(body, signatureHeader, secret, now = Date.now()) {
  if (!secret || !signatureHeader) {
    return false;
  }

  const parts = String(signatureHeader).split(",").map((part) => part.trim());
  const timestampPart = parts.find((part) => part.startsWith("t="));
  const signatures = parts
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3));
  const timestamp = Number(timestampPart?.slice(2));

  if (!Number.isInteger(timestamp) || signatures.length === 0) {
    return false;
  }
  if (Math.abs(now / 1000 - timestamp) > MAX_SIGNATURE_AGE_SECONDS) {
    return false;
  }

  const payload = `${timestamp}.${body}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return signatures.some((signature) => safeHexEqual(expected, signature));
}

function expirationFromSubscription(subscription) {
  const periodEnd = subscription.current_period_end ||
    subscription.items?.data?.[0]?.current_period_end;
  if (!periodEnd) {
    return null;
  }
  const timestamp = Number(periodEnd) * 1000;
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

function normalizedMetadata(event, object) {
  const metadata = object.metadata || {};
  const guildId = String(metadata.guildId || "").trim();
  const plan = String(metadata.plan || "").trim().toLowerCase();
  const orderId = String(metadata.orderId || object.client_reference_id || "").trim();

  if (!/^\d{16,22}$/.test(guildId) || !TIERS[plan]?.paid) {
    return null;
  }
  if (orderId && !/^ord_[a-f0-9]{24}$/.test(orderId)) {
    return null;
  }

  return { guildId, orderId: orderId || null, plan };
}

function normalizeStripeEvent(event) {
  const eventId = String(event?.id || "").trim();
  const type = String(event?.type || "").trim();
  const object = event?.data?.object;

  if (!/^evt_[A-Za-z0-9]+$/.test(eventId) || !object || typeof object !== "object") {
    throw new Error("Stripe webhook contains an invalid event envelope.");
  }

  const metadata = normalizedMetadata(event, object);
  if (!metadata) {
    return null;
  }

  const base = {
    billingCustomerId: object.customer ? String(object.customer).slice(0, 200) : null,
    billingSubscriptionId: object.subscription
      ? String(object.subscription).slice(0, 200)
      : type.startsWith("customer.subscription.")
        ? String(object.id).slice(0, 200)
        : null,
    checkoutOrderId: metadata.orderId,
    eventId,
    guildId: metadata.guildId,
    plan: metadata.plan,
    planExpiresAt: null,
    planSource: "stripe",
    shouldUpdatePlan: false
  };

  if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(type)) {
    const paid = ["paid", "no_payment_required"].includes(object.payment_status);
    return {
      ...base,
      checkoutSessionId: String(object.id).slice(0, 200),
      orderStatus: paid ? "active" : "pending",
      planStatus: paid ? "active" : "trialing",
      shouldUpdatePlan: paid
    };
  }

  if (type === "checkout.session.async_payment_failed") {
    return { ...base, orderStatus: "failed", planStatus: null };
  }
  if (type === "checkout.session.expired") {
    return { ...base, orderStatus: "expired", planStatus: null };
  }

  if (type.startsWith("customer.subscription.")) {
    const statusMap = {
      active: "active",
      canceled: "canceled",
      incomplete: "past_due",
      incomplete_expired: "expired",
      past_due: "past_due",
      paused: "paused",
      trialing: "trialing",
      unpaid: "past_due"
    };
    const planStatus = type === "customer.subscription.deleted"
      ? "canceled"
      : statusMap[object.status];
    if (!planStatus) {
      return null;
    }
    return {
      ...base,
      orderStatus: planStatus,
      planExpiresAt: expirationFromSubscription(object),
      planStatus,
      shouldUpdatePlan: true
    };
  }

  return null;
}

module.exports = {
  createStripeCheckoutSession,
  isStripeConfigured,
  normalizeStripeEvent,
  stripeCheckoutPlans,
  trustedCheckoutUrl,
  verifyStripeSignature
};
