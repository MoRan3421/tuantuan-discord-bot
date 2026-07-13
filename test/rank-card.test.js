const assert = require("node:assert/strict");
const test = require("node:test");
const { loadImage } = require("@napi-rs/canvas");
const { renderRankCard } = require("../src/rank-card");

test("rank card renderer produces a non-empty 1200 by 400 PNG", async () => {
  const buffer = await renderRankCard({
    avatarUrl: null,
    displayName: "Test Member",
    membershipLevel: 5,
    plan: "enterprise",
    profile: {
      accent: "#f3d66b",
      background: "gold",
      bio: "A verified test profile",
      xp: 1600
    },
    rank: 1
  });
  const image = await loadImage(buffer);

  assert.equal(image.width, 1200);
  assert.equal(image.height, 400);
  assert.equal(buffer.subarray(1, 4).toString("ascii"), "PNG");
  assert.ok(buffer.length > 50000);
});
