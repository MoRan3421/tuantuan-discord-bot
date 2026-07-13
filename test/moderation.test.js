const assert = require("node:assert/strict");
const test = require("node:test");
const { createModerationEngine } = require("../src/moderation");

test("moderation detects invite links, repeated messages, and mention floods", () => {
  let timestamp = 1000;
  const engine = createModerationEngine({ now: () => timestamp });
  const settings = { antiSpam: true, linkSafety: true };

  assert.equal(
    engine.inspectMessage({
      content: "join https://discord.gg/example",
      guildId: "guild",
      mentionCount: 0,
      userId: "user"
    }, settings).rule,
    "linkSafety"
  );

  const message = { content: "same", guildId: "guild", mentionCount: 0, userId: "user" };
  assert.equal(engine.inspectMessage(message, settings), null);
  timestamp += 1000;
  assert.equal(engine.inspectMessage(message, settings), null);
  timestamp += 1000;
  assert.equal(engine.inspectMessage(message, settings).reason, "repeated_message");
  assert.equal(
    engine.inspectMessage({ ...message, content: "hello", mentionCount: 5 }, settings).reason,
    "mention_flood"
  );
});

test("anti-raid activates after eight joins inside twenty seconds", () => {
  let timestamp = 5000;
  const engine = createModerationEngine({ now: () => timestamp });

  for (let index = 0; index < 7; index += 1) {
    assert.equal(engine.inspectJoin("guild").active, false);
    timestamp += 1000;
  }
  assert.equal(engine.inspectJoin("guild").active, true);
  timestamp += 21000;
  assert.equal(engine.inspectJoin("guild").active, false);
});
