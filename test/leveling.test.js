const assert = require("node:assert/strict");
const test = require("node:test");

const {
  dailyMultiplierForPlan,
  levelFromXp,
  levelProgress,
  multiplierForPlan,
  normalizeHexColor,
  xpForLevel
} = require("../src/leveling");

test("level thresholds and progress remain stable", () => {
  assert.equal(xpForLevel(1), 0);
  assert.equal(xpForLevel(2), 100);
  assert.equal(xpForLevel(5), 1600);
  assert.equal(levelFromXp(0), 1);
  assert.equal(levelFromXp(99), 1);
  assert.equal(levelFromXp(100), 2);

  const progress = levelProgress(175);
  assert.equal(progress.level, 2);
  assert.equal(progress.current, 75);
  assert.equal(progress.needed, 300);
  assert.equal(progress.percent, 0.25);
});

test("paid plans have larger XP multipliers", () => {
  assert.equal(multiplierForPlan("free"), 1);
  assert.equal(multiplierForPlan("basic"), 1.1);
  assert.equal(multiplierForPlan("premium"), 1.35);
  assert.equal(multiplierForPlan("student"), 1.3);
  assert.equal(multiplierForPlan("enterprise"), 2);
  assert.equal(multiplierForPlan("premium", 300), 1.431);
  assert.equal(dailyMultiplierForPlan("premium", 300), 1.485);
});

test("profile colors only accept complete six-digit hex values", () => {
  assert.equal(normalizeHexColor("#F3A9B8"), "#f3a9b8");
  assert.equal(normalizeHexColor("f3a9b8"), null);
  assert.equal(normalizeHexColor("#fff"), null);
});
