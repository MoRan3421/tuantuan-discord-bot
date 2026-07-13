const assert = require("node:assert/strict");
const test = require("node:test");

const {
  listTiers,
  membershipLevelFromPoints,
  membershipPointsForLevel,
  membershipProgress
} = require("../src/plans");

test("commercial catalog exposes exactly eleven compatible plans", () => {
  const plans = listTiers();
  assert.equal(plans.length, 11);
  assert.deepEqual(
    plans.map((plan) => plan.name),
    [
      "free",
      "starter",
      "basic",
      "plus",
      "premium",
      "creator",
      "pro",
      "community",
      "student",
      "business",
      "enterprise"
    ]
  );
  assert.equal(plans.at(-1).features.includes("whiteLabel"), true);
  assert.deepEqual(
    Object.fromEntries(plans.map((plan) => [plan.name, plan.limits.automations])),
    {
      free: 0,
      starter: 0,
      basic: 0,
      plus: 0,
      premium: 0,
      creator: 0,
      pro: 5,
      community: 15,
      student: 0,
      business: 40,
      enterprise: 200
    }
  );
});

test("membership points produce stable levels and progress", () => {
  assert.equal(membershipLevelFromPoints(0).level, 1);
  assert.equal(membershipLevelFromPoints(299).level, 2);
  assert.equal(membershipLevelFromPoints(300).level, 3);
  assert.equal(membershipLevelFromPoints(5000).level, 5);
  assert.equal(membershipPointsForLevel(4), 700);

  const progress = membershipProgress(450);
  assert.equal(progress.current.level, 3);
  assert.equal(progress.next.level, 4);
  assert.equal(progress.earned, 150);
  assert.equal(progress.needed, 400);
});
