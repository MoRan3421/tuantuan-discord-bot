const crypto = require("crypto");
const {
  membershipPointsForLevel,
  normalizeMembershipPoints,
  TIERS
} = require("./plans");

const BILLING_STATUSES = new Set([
  "active",
  "trialing",
  "paused",
  "past_due",
  "canceled",
  "expired"
]);
const MAX_SIGNATURE_AGE_SECONDS = 300;

function signBody(body, secret, timestamp) {
  const payload = timestamp ? `${timestamp}.${body}` : body;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left || "", "utf8");
  const rightBuffer = Buffer.from(right || "", "utf8");

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function verifySignature(body, signature, secret, timestamp) {
  if (!secret) {
    return false;
  }

  const normalizedSignature = String(signature || "").replace(/^sha256=/i, "");

  if (!/^[a-f0-9]{64}$/i.test(normalizedSignature)) {
    return false;
  }

  if (timestamp) {
    const timestampSeconds = Number(timestamp);
    const ageSeconds = Math.abs(Date.now() / 1000 - timestampSeconds);

    if (!Number.isFinite(timestampSeconds) || ageSeconds > MAX_SIGNATURE_AGE_SECONDS) {
      return false;
    }
  }

  return safeEqual(signBody(body, secret, timestamp), normalizedSignature);
}

function normalizeExpiration(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const numericValue = Number(value);
  const date = Number.isFinite(numericValue)
    ? new Date(numericValue < 1e12 ? numericValue * 1000 : numericValue)
    : new Date(value);

  if (!Number.isFinite(date.getTime())) {
    throw new Error("Billing webhook contains an invalid expiration date.");
  }

  return date.toISOString();
}

function parseBillingEvent(body) {
  const event = JSON.parse(body);
  const guildId = String(event.guildId || "").trim();
  const plan = String(event.plan || "").trim().toLowerCase();
  const requestedStatus = String(event.status || "active").trim().toLowerCase();
  const status = requestedStatus === "cancelled" ? "canceled" : requestedStatus;
  const planExpiresAt = normalizeExpiration(event.expiresAt || event.currentPeriodEnd);
  let membershipPoints;

  if (event.membershipPoints !== undefined) {
    const numericPoints = Number(event.membershipPoints);
    if (!Number.isInteger(numericPoints) || numericPoints < 0 || numericPoints > 1000000) {
      throw new Error("Billing webhook contains invalid membership points.");
    }
    membershipPoints = normalizeMembershipPoints(numericPoints);
  } else if (event.membershipLevel !== undefined) {
    const numericLevel = Number(event.membershipLevel);
    if (!Number.isInteger(numericLevel) || numericLevel < 1 || numericLevel > 5) {
      throw new Error("Billing webhook contains an invalid membership level.");
    }
    membershipPoints = membershipPointsForLevel(numericLevel);
  }

  if (!/^\d{16,22}$/.test(guildId)) {
    throw new Error("Billing webhook requires a valid Discord guildId.");
  }

  if (!TIERS[plan]) {
    throw new Error("Billing webhook contains an unknown plan.");
  }

  if (!BILLING_STATUSES.has(status)) {
    throw new Error("Billing webhook contains an unknown subscription status.");
  }

  const eventId = String(event.id || event.eventId || "").trim() ||
    crypto.createHash("sha256").update(body).digest("hex");

  if (
    eventId.length > 200 ||
    !/^[A-Za-z0-9._:-]+$/.test(eventId) ||
    ["__proto__", "constructor", "prototype"].includes(eventId)
  ) {
    throw new Error("Billing webhook contains an invalid event ID.");
  }

  const effectiveStatus =
    planExpiresAt && Date.parse(planExpiresAt) <= Date.now() && ["active", "trialing"].includes(status)
      ? "expired"
      : status;

  return {
    billingCustomerId: event.customerId ? String(event.customerId).slice(0, 200) : null,
    eventId,
    guildId,
    membershipPoints,
    plan,
    planExpiresAt,
    planSource: event.provider ? String(event.provider).slice(0, 80) : "webhook",
    planStatus: effectiveStatus
  };
}

module.exports = {
  BILLING_STATUSES,
  parseBillingEvent,
  signBody,
  verifySignature
};
