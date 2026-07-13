const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const test = require("node:test");
const {
  createStripeCheckoutSession,
  normalizeStripeEvent,
  stripeCheckoutPlans,
  verifyStripeSignature
} = require("../src/stripe-billing");

const GUILD_ID = "1481640516931031050";
const USER_ID = "2481640516931031050";
const ORDER_ID = "ord_1234567890abcdef12345678";

test("Stripe Checkout is server-side, plan-aware, and uses an idempotency key", async () => {
  let request;
  const checkout = await createStripeCheckoutSession({
    fetchImpl: async (url, options) => {
      request = { options, url };
      return {
        json: async () => ({
          id: "cs_test_123abc",
          url: "https://checkout.stripe.com/c/pay/cs_test_123abc"
        }),
        ok: true,
        status: 200
      };
    },
    guildId: GUILD_ID,
    orderId: ORDER_ID,
    plan: "premium",
    priceId: "price_premium_test",
    publicBaseUrl: "https://panda.example",
    secretKey: "sk_test_private",
    userId: USER_ID
  });

  assert.equal(checkout.id, "cs_test_123abc");
  assert.equal(request.url, "https://api.stripe.com/v1/checkout/sessions");
  assert.equal(request.options.headers.authorization, "Bearer sk_test_private");
  assert.equal(request.options.headers["idempotency-key"], ORDER_ID);
  assert.equal(request.options.body.get("mode"), "subscription");
  assert.equal(request.options.body.get("line_items[0][price]"), "price_premium_test");
  assert.equal(request.options.body.get("metadata[guildId]"), GUILD_ID);
  assert.equal(request.options.body.get("subscription_data[metadata][plan]"), "premium");
  assert.equal(request.options.body.toString().includes("sk_test_private"), false);
});

test("Stripe signature verification rejects tampered and stale webhook bodies", () => {
  const body = JSON.stringify({ id: "evt_123" });
  const secret = "whsec_test_secret";
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
  const header = `t=${timestamp},v1=invalid,v1=${signature}`;

  assert.equal(verifyStripeSignature(body, header, secret), true);
  assert.equal(verifyStripeSignature(`${body} `, header, secret), false);
  assert.equal(
    verifyStripeSignature(body, header, secret, (timestamp + 301) * 1000),
    false
  );
});

test("Stripe checkout and subscription events normalize without canceling expired checkouts", () => {
  const metadata = { guildId: GUILD_ID, orderId: ORDER_ID, plan: "premium", userId: USER_ID };
  const completed = normalizeStripeEvent({
    data: {
      object: {
        customer: "cus_123",
        id: "cs_test_123",
        metadata,
        payment_status: "paid",
        subscription: "sub_123"
      }
    },
    id: "evt_completed123",
    type: "checkout.session.completed"
  });
  assert.equal(completed.shouldUpdatePlan, true);
  assert.equal(completed.orderStatus, "active");
  assert.equal(completed.billingSubscriptionId, "sub_123");

  const expired = normalizeStripeEvent({
    data: { object: { id: "cs_test_expired", metadata } },
    id: "evt_expired123",
    type: "checkout.session.expired"
  });
  assert.equal(expired.shouldUpdatePlan, false);
  assert.equal(expired.orderStatus, "expired");

  const subscription = normalizeStripeEvent({
    data: {
      object: {
        current_period_end: 1893456000,
        customer: "cus_123",
        id: "sub_123",
        metadata,
        status: "past_due"
      }
    },
    id: "evt_subscription123",
    type: "customer.subscription.updated"
  });
  assert.equal(subscription.planStatus, "past_due");
  assert.equal(subscription.planExpiresAt, "2030-01-01T00:00:00.000Z");
});

test("Stripe availability requires server secrets and a configured plan price", () => {
  assert.deepEqual(stripeCheckoutPlans({ stripePrices: { premium: "price_1" } }), []);
  assert.deepEqual(
    stripeCheckoutPlans({
      stripePrices: { enterprise: "price_custom", premium: "price_1" },
      stripeSecretKey: "sk_test_1",
      stripeWebhookSecret: "whsec_1"
    }),
    ["premium"]
  );
});
