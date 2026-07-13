const DISCORD_INVITE_PATTERN = /(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/[a-z0-9-]+/i;

function createModerationEngine({ now = () => Date.now() } = {}) {
  const messageHistory = new Map();
  const joinHistory = new Map();

  function inspectMessage(message, settings) {
    const content = String(message.content || "").trim();

    if (settings.linkSafety && DISCORD_INVITE_PATTERN.test(content)) {
      return { reason: "discord_invite", rule: "linkSafety" };
    }

    if (!settings.antiSpam) {
      return null;
    }

    const timestamp = now();
    const key = `${message.guildId}:${message.userId}`;
    const normalized = content.toLowerCase().replace(/\s+/g, " ");
    const recent = (messageHistory.get(key) || []).filter(
      (entry) => timestamp - entry.timestamp <= 12000
    );
    recent.push({ content: normalized, timestamp });
    messageHistory.set(key, recent.slice(-12));

    if (Number(message.mentionCount || 0) >= 5) {
      return { reason: "mention_flood", rule: "antiSpam" };
    }

    const repeated = normalized && recent.filter((entry) => entry.content === normalized).length >= 3;
    if (repeated) {
      return { reason: "repeated_message", rule: "antiSpam" };
    }

    const burst = recent.filter((entry) => timestamp - entry.timestamp <= 8000).length >= 6;
    if (burst) {
      return { reason: "message_burst", rule: "antiSpam" };
    }

    return null;
  }

  function inspectJoin(guildId) {
    const timestamp = now();
    const recent = (joinHistory.get(guildId) || []).filter(
      (joinedAt) => timestamp - joinedAt <= 20000
    );
    recent.push(timestamp);
    joinHistory.set(guildId, recent.slice(-30));

    return {
      active: recent.length >= 8,
      count: recent.length,
      windowMs: 20000
    };
  }

  return {
    inspectJoin,
    inspectMessage
  };
}

module.exports = {
  DISCORD_INVITE_PATTERN,
  createModerationEngine
};
