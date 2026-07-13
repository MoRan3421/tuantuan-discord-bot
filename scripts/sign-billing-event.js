require("dotenv").config();

const { signBody } = require("../src/billing");

const secret = process.env.BILLING_WEBHOOK_SECRET || "change_this_to_a_long_random_secret";
const timestamp = Math.floor(Date.now() / 1000).toString();
const days = Number(process.argv[4] || 30);
const event = {
  customerId: "cus_demo",
  expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
  guildId: process.argv[2] || "your_discord_server_id",
  id: `test_${Date.now()}`,
  plan: process.argv[3] || "premium",
  provider: "manual-test",
  status: "active"
};
const body = JSON.stringify(event);

console.log("Body:");
console.log(body);
console.log("\nHeaders:");
console.log(`x-tuantuan-timestamp: ${timestamp}`);
console.log(`x-tuantuan-signature: ${signBody(body, secret, timestamp)}`);
