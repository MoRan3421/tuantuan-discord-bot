require("dotenv").config();

const {
  AudioPlayerStatus,
  createAudioPlayer,
  createAudioResource,
  entersState,
  getVoiceConnection,
  joinVoiceChannel,
  NoSubscriberBehavior,
  VoiceConnectionStatus
} = require("@discordjs/voice");
const play = require("play-dl");
const {
  ActivityType,
  AttachmentBuilder,
  ChannelType,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  MessageFlags,
  Partials,
  PermissionFlagsBits
} = require("discord.js");
const packageInfo = require("../package.json");
const { parseBillingEvent, verifySignature } = require("./billing");
const { automationEntitlement } = require("./automations");
const { commandDefinitions } = require("./commands");
const { readConfig } = require("./config");
const {
  detectLanguage,
  fromDiscordLocale,
  normalizeLanguage,
  t
} = require("./i18n");
const {
  canUseFeature,
  FEATURES,
  getTier,
  listTiers,
  membershipLevelFromPoints,
  membershipPointsForLevel,
  membershipProgress,
  normalizeTier
} = require("./plans");
const {
  dailyMultiplierForPlan,
  multiplierForPlan,
  normalizeHexColor
} = require("./leveling");
const { renderRankCard } = require("./rank-card");
const { createModerationEngine } = require("./moderation");
const { startSiteServer } = require("./site-server");
const {
  createStripeCheckoutSession,
  isStripeConfigured,
  normalizeStripeEvent,
  stripeCheckoutPlans,
  verifyStripeSignature
} = require("./stripe-billing");
const logger = require("./logger");
const {
  addAuditEvent,
  addExperience,
  addNote,
  addReminder,
  addUsageEvent,
  addWarning,
  claimBillingEvent,
  claimDailyExperience,
  clearWarnings,
  completeReminder,
  createVerificationRequest,
  deleteUserData,
  deleteNote,
  exportUserData,
  getGuild,
  getCheckoutOrder,
  getLeaderboard,
  getLevelProfile,
  getLatestVerificationRequest,
  getUser,
  getUserRank,
  getVerificationRequest,
  hasBillingEvent,
  isGuildSubscriptionActive,
  listAuditEvents,
  listAllReminders,
  listAutomations,
  listNotes,
  listReminders,
  listWarnings,
  reviewVerificationRequest,
  recordAutomationRun,
  setGuildPlan,
  updateGuild,
  updateCheckoutOrder,
  updateLevelProfile,
  updateUser
} = require("./store");

const config = readConfig();
const token = config.token;
const defaultLanguage = normalizeLanguage(config.defaultLanguage);
const availableStripePlans = stripeCheckoutPlans(config);
const pollEmojis = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"];
const giveawayEmoji = "🎁";
const eightBallAnswers = [
  "yes, gently yes",
  "not yet, but soon",
  "take a tiny pause first",
  "the soft answer is no",
  "ask again after a snack",
  "that looks promising",
  "Tuantuan Panda believes in this"
];
const cardRanks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const cardSuits = ["Spades", "Hearts", "Diamonds", "Clubs"];
const commandCooldowns = new Map();
const musicStates = new Map();
const reminderTimers = new Map();
const scheduledTimers = new Set();
const moderationEngine = createModerationEngine();
let healthServer = null;
let loginRetryTimer = null;
let shuttingDown = false;
const COLORS = {
  blush: 0xf4a7b9,
  mint: 0x8fd6b8,
  sky: 0x8ecae6,
  honey: 0xf4d35e,
  lavender: 0xb8a4d8,
  softRed: 0xe76f7a
};

if (!token) {
  throw new Error("DISCORD_TOKEN is required in .env");
}

if (config.botOwnerIds.length === 0) {
  logger.warn("commercial_admin_ids_not_configured", {
    fallback: "discord_application_owner"
  });
}

if (!config.billingWebhookSecret) {
  logger.warn("billing_webhook_secret_not_configured");
}

if (!isStripeConfigured(config) || availableStripePlans.length === 0) {
  logger.warn("stripe_checkout_not_configured", {
    configuredPlans: availableStripePlans.length
  });
}

play.getFreeClientID()
  .then((clientId) => {
    play.setToken({
      soundcloud: {
        client_id: clientId
      }
    });
  })
  .catch((error) => {
    logger.warn("soundcloud_client_id_failed", {
      error: error.message
    });
  });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction, Partials.User]
});

function startHealthServer() {
  const port = config.port;

  if (!port) {
    return null;
  }

  return startSiteServer({
    billingWebhook: async ({ body, headers }) => {
      const signature =
        headers["x-tuantuan-signature"] || headers["x-signature"] || "";
      const timestamp = headers["x-tuantuan-timestamp"] || "";

      if (!verifySignature(body, signature, config.billingWebhookSecret, timestamp)) {
        throw new Error("Invalid billing webhook signature.");
      }

      const event = parseBillingEvent(body);

      if (hasBillingEvent(event.eventId)) {
        logger.info("billing_event_duplicate", {
          eventId: event.eventId,
          guildId: event.guildId
        });
        return {
          duplicate: true,
          eventId: event.eventId,
          guildId: event.guildId
        };
      }

      setGuildPlan(event.guildId, event);
      addAuditEvent({
        actorId: "billing-webhook",
        guildId: event.guildId,
        summary: `Billing set server plan to ${event.plan} (${event.planStatus})`,
        type: "billing_plan_updated"
      });
      claimBillingEvent(event.eventId, {
        guildId: event.guildId,
        plan: event.plan,
        provider: event.planSource,
        status: event.planStatus
      });
      logger.info("billing_plan_updated", event);

      return {
        eventId: event.eventId,
        guildId: event.guildId,
        plan: event.plan,
        planExpiresAt: event.planExpiresAt,
        status: event.planStatus
      };
    },
    checkoutPlans: availableStripePlans,
    clientId: config.clientId,
    createBillingCheckout: isStripeConfigured(config)
      ? ({ guildId, orderId, plan, userId }) => createStripeCheckoutSession({
          guildId,
          orderId,
          plan,
          priceId: config.stripePrices[plan],
          publicBaseUrl: config.publicBaseUrl,
          secretKey: config.stripeSecretKey,
          userId
        })
      : null,
    discordClientSecret: config.discordClientSecret,
    getGuildRuntime: async (guildId) => {
      const guild = client.guilds.cache.get(guildId);
      if (!guild || !client.user) {
        return {
          botConnected: false,
          channels: [],
          memberCount: null,
          roles: []
        };
      }

      const channels = guild.channels.cache
        .filter(
          (channel) =>
            [ChannelType.GuildAnnouncement, ChannelType.GuildText].includes(channel.type) &&
            channel.permissionsFor(client.user)?.has(PermissionFlagsBits.SendMessages)
        )
        .sort((left, right) => left.rawPosition - right.rawPosition)
        .map((channel) => ({ id: channel.id, name: channel.name }))
        .slice(0, 200);
      const botMember = guild.members.me;
      const roles = guild.roles.cache
        .filter(
          (role) =>
            role.id !== guild.id &&
            !role.managed &&
            Boolean(botMember && botMember.roles.highest.position > role.position)
        )
        .sort((left, right) => right.position - left.position)
        .map((role) => ({ id: role.id, name: role.name }))
        .slice(0, 200);

      return {
        botConnected: true,
        channels,
        memberCount: guild.memberCount,
        name: guild.name,
        roles
      };
    },
    port,
    publicBaseUrl: config.publicBaseUrl,
    getStatus: () => ({
      checkoutConfigured: availableStripePlans.length > 0,
      ok: !shuttingDown,
      managed: process.env.TUANTUAN_MANAGED === "1",
      ready: !shuttingDown && client.isReady(),
      shuttingDown,
      uptime: Math.round(process.uptime()),
      commands: commandDefinitions.length
    }),
    stripeWebhook: config.stripeWebhookSecret
      ? async ({ body, headers }) => {
          if (!verifyStripeSignature(
            body,
            headers["stripe-signature"],
            config.stripeWebhookSecret
          )) {
            throw new Error("Invalid Stripe webhook signature.");
          }

          const event = normalizeStripeEvent(JSON.parse(body));
          if (!event) {
            return { ignored: true };
          }
          if (hasBillingEvent(event.eventId)) {
            return { duplicate: true, eventId: event.eventId };
          }

          const order = event.checkoutOrderId
            ? getCheckoutOrder(event.checkoutOrderId)
            : null;
          if (
            order &&
            (order.guildId !== event.guildId || order.plan !== event.plan)
          ) {
            throw new Error("Stripe webhook metadata does not match the checkout order.");
          }

          if (event.shouldUpdatePlan) {
            setGuildPlan(event.guildId, event);
            addAuditEvent({
              actorId: "stripe-webhook",
              guildId: event.guildId,
              summary: `Stripe set server plan to ${event.plan} (${event.planStatus})`,
              type: "billing_plan_updated"
            });
          }
          if (order) {
            updateCheckoutOrder(order.id, {
              checkoutSessionId: event.checkoutSessionId || order.checkoutSessionId,
              status: event.orderStatus || order.status,
              subscriptionId: event.billingSubscriptionId || order.subscriptionId
            });
          }
          claimBillingEvent(event.eventId, {
            guildId: event.guildId,
            orderId: event.checkoutOrderId,
            plan: event.plan,
            provider: "stripe",
            status: event.orderStatus || event.planStatus
          });
          logger.info("stripe_billing_event_processed", {
            eventId: event.eventId,
            guildId: event.guildId,
            plan: event.plan,
            status: event.orderStatus || event.planStatus
          });

          return {
            eventId: event.eventId,
            guildId: event.guildId,
            plan: event.plan,
            status: event.orderStatus || event.planStatus,
            updatedPlan: event.shouldUpdatePlan
          };
        }
      : null
  });
}

function resolveLanguage(interaction, user) {
  const optionLanguage = interaction.options.getString("language");

  if (optionLanguage) {
    return normalizeLanguage(optionLanguage);
  }

  return normalizeLanguage(
    user.language || fromDiscordLocale(interaction.locale) || defaultLanguage
  );
}

function planName(language, tier) {
  return t(language, `planNames.${normalizeTier(tier)}`);
}

function statusName(language, status) {
  return t(language, `statuses.${status || "none"}`);
}

function featureName(language, feature) {
  return t(language, `features.${feature}`);
}

function limitsText(language, tier) {
  return t(language, "limits", {
    messages: tier.limits.dailyMessages,
    servers: tier.limits.servers
  });
}

function effectivePlanForUser(user, guildSettings) {
  return effectiveAccessForUser(user, guildSettings).plan;
}

function effectiveAccessForUser(user, guildSettings) {
  const userPlan = canUseFeature(user, "leveling") ? user.plan : "free";
  const userAccess = {
    membershipPoints: getTier(userPlan).paid ? user.membershipPoints || 0 : 0,
    plan: userPlan,
    source: "user"
  };

  if (!isGuildSubscriptionActive(guildSettings)) {
    return userAccess;
  }

  const guildAccess = {
    membershipPoints: getTier(guildSettings.plan).paid
      ? guildSettings.membershipPoints || 0
      : 0,
    plan: guildSettings.plan,
    source: "server"
  };
  const guildRank = getTier(guildAccess.plan).rank;
  const userRank = getTier(userAccess.plan).rank;

  if (guildRank > userRank) {
    return guildAccess;
  }

  if (guildRank === userRank && guildAccess.membershipPoints > userAccess.membershipPoints) {
    return guildAccess;
  }

  return userAccess;
}

function guildHasFeature(guildSettings, feature) {
  return isGuildSubscriptionActive(guildSettings) &&
    getTier(guildSettings.plan).features.includes(feature);
}

function softEmbed(language, titleKey, description, color = COLORS.blush) {
  return new EmbedBuilder()
    .setAuthor({ name: t(language, "brandName") })
    .setTitle(t(language, titleKey))
    .setDescription(description)
    .setColor(color)
    .setFooter({ text: t(language, "brandFooter") })
    .setTimestamp();
}

function softMessage(language, titleKey, description, color = COLORS.blush) {
  return {
    embeds: [softEmbed(language, titleKey, description, color)],
    ephemeral: true
  };
}

async function requireFeature(interaction, language, user, feature) {
  const guildSettings = interaction.guild ? getGuild(interaction.guild.id) : null;
  const featureModule = {
    leaderboards: "leveling",
    profileCustomization: "leveling",
    roleRewards: "leveling",
    scheduledMessages: "automations",
    voiceTools: "music"
  }[feature] || feature;
  if (guildSettings?.modules?.[featureModule] === false) {
    await reply(
      interaction,
      softMessage(
        language,
        "lockedTitle",
        t(language, "moduleDisabled", { feature: featureName(language, feature) }),
        COLORS.honey
      )
    );
    return false;
  }
  const guildTier = guildSettings ? getTier(guildSettings.plan) : null;
  const guildHasFeature =
    isGuildSubscriptionActive(guildSettings) &&
    guildTier?.features.includes(feature);

  if (canUseFeature(user, feature) || guildHasFeature) {
    return true;
  }

  const displayedPlan = guildSettings
    ? `${planName(language, guildSettings.plan)} / ${planName(language, user.plan)}`
    : planName(language, user.plan);

  await reply(
    interaction,
    softMessage(
      language,
      "lockedTitle",
      t(language, "commandLocked", {
        feature: featureName(language, feature),
        plan: displayedPlan
      }),
      COLORS.honey
    )
  );

  return false;
}

function replaceTemplate(template, memberOrUser, guild) {
  const userText = memberOrUser?.toString ? memberOrUser.toString() : "{user}";
  const serverName = guild?.name || "this server";

  return template
    .replaceAll("{user}", userText)
      .replaceAll("{server}", serverName);
  }

async function runGuildAutomations(guild, triggerType, context) {
  const guildSettings = getGuild(guild.id);
  if (
    guildSettings.modules.automations === false ||
    !automationEntitlement(guildSettings).entitled
  ) {
    return;
  }

  const automations = listAutomations(guild.id).filter((automation) => {
    if (!automation.enabled || automation.trigger.type !== triggerType) {
      return false;
    }
    if (triggerType !== "level_reached") {
      return true;
    }
    return context.previousLevel < automation.trigger.level &&
      context.level >= automation.trigger.level;
  });

  for (const automation of automations) {
    try {
      if (automation.action.type === "add_role") {
        if (!context.member) {
          throw new Error("Automation member is unavailable.");
        }
        await context.member.roles.add(
          automation.action.roleId,
          `Tuantuan Panda automation: ${automation.name}`
        );
      } else {
        const channel = await guild.channels.fetch(automation.action.channelId);
        if (!channel?.isTextBased()) {
          throw new Error("Automation channel is not text based.");
        }
        const content = replaceTemplate(
          automation.action.message,
          context.member,
          guild
        ).replaceAll("{level}", String(context.level || ""));
        await channel.send({
          allowedMentions: context.member ? { users: [context.member.id] } : { parse: [] },
          content
        });
      }

      recordAutomationRun(guild.id, automation.id);
      if (guildSettings.moderation.auditTrail) {
        addAuditEvent({
          actorId: client.user?.id || "automation",
          guildId: guild.id,
          summary: `Ran automation ${automation.name}`,
          type: "automation_run"
        });
      }
    } catch (error) {
      recordAutomationRun(guild.id, automation.id, error.message);
      logger.warn("automation_run_failed", {
        automationId: automation.id,
        error: error.message,
        guildId: guild.id
      });
    }
  }
}

async function moderateMessage(message, guildSettings, language) {
  if (
    guildSettings.modules.moderation === false ||
    !guildHasFeature(guildSettings, "moderation") ||
    message.member?.permissions.has(PermissionFlagsBits.ManageMessages)
  ) {
    return false;
  }

  const violation = moderationEngine.inspectMessage(
    {
      content: message.content,
      guildId: message.guild.id,
      mentionCount:
        message.mentions.users.size +
        message.mentions.roles.size +
        (message.mentions.everyone ? 5 : 0),
      userId: message.author.id
    },
    guildSettings.moderation
  );
  if (!violation) {
    return false;
  }

  if (message.deletable) {
    await message.delete().catch((error) => {
      logger.warn("auto_moderation_delete_failed", {
        error: error.message,
        guildId: message.guild.id
      });
    });
  }
  addWarning(message.guild.id, message.author.id, {
    actorId: client.user?.id || "auto-moderation",
    reason: violation.reason,
    source: "auto"
  });
  if (guildSettings.moderation.auditTrail) {
    addAuditEvent({
      actorId: client.user?.id || "auto-moderation",
      guildId: message.guild.id,
      summary: `Auto moderation removed a message (${violation.reason})`,
      type: "auto_moderation_action"
    });
  }
  if (guildSettings.moderation.gentleWarnings) {
    const notice = await message.channel.send({
      allowedMentions: { users: [message.author.id] },
      content: t(language, "autoModerationNotice", {
        reason: violation.reason,
        user: message.author.toString()
      })
    }).catch(() => null);
    if (notice) {
      scheduleTask(() => notice.delete().catch(() => null), 8000);
    }
  }
  return true;
}

async function handleAntiRaidMember(member, guildSettings) {
  if (
    member.user.bot ||
    guildSettings.modules.antiRaid === false ||
    !guildSettings.moderation.antiRaid ||
    !guildHasFeature(guildSettings, "antiRaid")
  ) {
    return false;
  }

  const status = moderationEngine.inspectJoin(member.guild.id);
  if (!status.active) {
    return false;
  }

  if (member.moderatable) {
    await member.timeout(10 * 60 * 1000, "Tuantuan Panda anti-raid protection")
      .catch((error) => logger.warn("anti_raid_timeout_failed", {
        error: error.message,
        guildId: member.guild.id,
        userId: member.id
      }));
  }
  if (guildSettings.moderation.auditTrail) {
    addAuditEvent({
      actorId: client.user?.id || "anti-raid",
      guildId: member.guild.id,
      summary: `Anti-raid protected against ${status.count} joins in 20 seconds`,
      type: "anti_raid_activated"
    });
  }
  const language = normalizeLanguage(guildSettings.language || defaultLanguage);
  const alertChannel = member.guild.systemChannel;
  if (alertChannel?.isTextBased()) {
    await alertChannel.send({
      allowedMentions: { parse: [] },
      content: t(language, "antiRaidActivated", { count: status.count })
    }).catch(() => null);
  }
  return true;
}

function scheduleTask(task, delay) {
  const timer = setTimeout(() => {
    scheduledTimers.delete(timer);
    Promise.resolve(task()).catch((error) => {
      logger.error("scheduled_task_failed", { error: error.message });
    });
  }, delay);

  scheduledTimers.add(timer);
  return timer;
}

function scheduleReminder(reminder) {
  const dueAt = new Date(reminder.dueAt).getTime();
  const delay = Math.max(0, dueAt - Date.now());

  const timer = scheduleTask(async () => {
    reminderTimers.delete(reminder.id);
    const channel = await client.channels.fetch(reminder.channelId).catch(() => null);

    if (channel?.isTextBased()) {
      const language = normalizeLanguage(reminder.language || defaultLanguage);
      await channel.send(
        t(language, "reminderDue", {
          user: `<@${reminder.userId}>`,
          message: reminder.message
        })
      );
    }

    completeReminder(reminder.userId, reminder.id);
  }, delay);

  reminderTimers.set(reminder.id, timer);
}

function sampleItems(items, count) {
  const copy = [...items];
  const selected = [];

  while (copy.length && selected.length < count) {
    const index = Math.floor(Math.random() * copy.length);
    selected.push(copy.splice(index, 1)[0]);
  }

  return selected;
}

function formatSeconds(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "live";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getMusicState(guildId) {
  const existing = musicStates.get(guildId);

  if (existing) {
    return existing;
  }

  const player = createAudioPlayer({
    behaviors: {
      noSubscriber: NoSubscriberBehavior.Pause
    }
  });
  const state = {
    connection: null,
    current: null,
    guildId,
    language: defaultLanguage,
    player,
    queue: [],
    textChannelId: null
  };

  player.on(AudioPlayerStatus.Idle, () => {
    state.current = null;
    playNextTrack(state).catch((error) => {
      logger.error("music_next_failed", {
        error: error.message,
        guildId: state.guildId
      });
    });
  });

  player.on("error", (error) => {
    logger.error("music_player_error", {
      error: error.message,
      guildId: state.guildId,
      track: state.current?.title || null
    });
    state.current = null;
    playNextTrack(state).catch((nextError) => {
      logger.error("music_recovery_failed", {
        error: nextError.message,
        guildId: state.guildId
      });
    });
  });

  musicStates.set(guildId, state);
  return state;
}

async function connectMusic(state, voiceChannel) {
  if (state.connection && state.connection.joinConfig.channelId !== voiceChannel.id) {
    state.connection.destroy();
    state.connection = null;
  }

  if (!state.connection) {
    state.connection = joinVoiceChannel({
      adapterCreator: voiceChannel.guild.voiceAdapterCreator,
      channelId: voiceChannel.id,
      guildId: voiceChannel.guild.id,
      selfDeaf: true
    });

    state.connection.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(state.connection, VoiceConnectionStatus.Signalling, 5000),
          entersState(state.connection, VoiceConnectionStatus.Connecting, 5000)
        ]);
      } catch (error) {
        state.connection?.destroy();
        musicStates.delete(state.guildId);
      }
    });
  }

  state.connection.subscribe(state.player);
  await entersState(state.connection, VoiceConnectionStatus.Ready, 30000);
}

async function resolveMusicTrack(query, requester) {
  const validation = await play.validate(query).catch(() => false);

  if (validation === "yt_video") {
    const info = await play.video_basic_info(query).catch(() => null);
    const details = info?.video_details;

    return {
      duration: details?.durationRaw || "",
      requestedBy: requester.id,
      title: details?.title || query,
      url: details?.url || query
    };
  }

  if (validation === "so_track") {
    const track = await play.soundcloud(query).catch(() => null);

    return {
      duration: formatSeconds(track?.durationInSec),
      requestedBy: requester.id,
      title: track?.name || query,
      url: track?.url || track?.permalink || query
    };
  }

  if (validation && validation !== "search") {
    throw new Error("Only individual YouTube or SoundCloud tracks are supported.");
  }

  const results = await play.search(query, {
    limit: 1,
    source: { youtube: "video" }
  });
  const video = results[0];

  if (!video) {
    return null;
  }

  return {
    duration: video.durationRaw || "",
    requestedBy: requester.id,
    title: video.title || query,
    url: video.url
  };
}

async function playNextTrack(state) {
  if (!state.connection || state.current) {
    return;
  }

  const next = state.queue.shift();

  if (!next) {
    return;
  }

  state.current = next;

  try {
    const stream = await play.stream(next.url);
    const resource = createAudioResource(stream.stream, {
      inputType: stream.type
    });

    state.player.play(resource);
    state.connection.subscribe(state.player);

    const channel = state.textChannelId
      ? await client.channels.fetch(state.textChannelId).catch(() => null)
      : null;

    if (channel?.isTextBased()) {
      await channel.send({
        embeds: [
          softEmbed(
            state.language,
            "musicTitle",
            `Now playing: **${next.title}**${next.duration ? ` (${next.duration})` : ""}`,
            COLORS.lavender
          )
        ],
        allowedMentions: { parse: [] }
      });
    }
  } catch (error) {
    logger.error("music_stream_failed", {
      error: error.message,
      guildId: state.guildId,
      track: next.title
    });
    state.current = null;
    await playNextTrack(state);
  }
}

function destroyMusicState(guildId) {
  const state = musicStates.get(guildId);

  if (!state) {
    const connection = getVoiceConnection(guildId);
    connection?.destroy();
    return;
  }

  state.queue = [];
  state.current = null;
  state.player.stop(true);
  state.connection?.destroy();
  musicStates.delete(guildId);
}

async function isRateLimited(interaction, language) {
  const key = `${interaction.user.id}:${interaction.commandName}`;
  const now = Date.now();
  const lastUsedAt = commandCooldowns.get(key) || 0;

  if (now - lastUsedAt < 2000) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "rateLimited"), COLORS.honey)
    );
    return true;
  }

  commandCooldowns.set(key, now);
  return false;
}

function formatDate(date) {
  if (!date) {
    return "N/A";
  }

  return `<t:${Math.floor(date.getTime() / 1000)}:F>`;
}

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const parts = [];

  if (days) {
    parts.push(`${days}d`);
  }

  if (hours) {
    parts.push(`${hours}h`);
  }

  parts.push(`${minutes}m`);

  return parts.join(" ");
}

function buildPlansEmbed(language) {
  return softEmbed(
    language,
    "plansTitle",
    t(language, "brandTagline"),
    COLORS.sky
  )
    .addFields(
      listTiers().map((tier) => ({
        name: `${planName(language, tier.name)} - ${tier.monthlyPrice}`,
        value: `${t(language, `plans.${tier.name}`)}\n${limitsText(language, tier)}`
      }))
    );
}

function buildMyPlanEmbed(language, user, guildSettings = null) {
  const plan = normalizeTier(user.plan);
  const tier = getTier(plan);
  const rows = [
    t(language, "currentPlan", { plan: planName(language, plan) }),
    t(language, "verificationStatus", {
      status: statusName(language, user.verificationStatus)
    }),
    limitsText(language, tier)
  ];

  if (guildSettings) {
    rows.splice(
      1,
      0,
      t(language, "currentServerPlan", {
        plan: planName(language, guildSettings.plan)
      })
    );
  }

  return softEmbed(
    language,
    "myPlanTitle",
    rows.join("\n"),
    COLORS.mint
  );
}

async function reply(interaction, payload) {
  const normalizedPayload = { ...payload };

  if (normalizedPayload.ephemeral) {
    delete normalizedPayload.ephemeral;
    normalizedPayload.flags = MessageFlags.Ephemeral;
  }

  if (interaction.replied || interaction.deferred) {
    return interaction.followUp(normalizedPayload);
  }

  return interaction.reply(normalizedPayload);
}

async function handleHelp(interaction, language) {
  const embed = softEmbed(
    language,
    "helpTitle",
    t(language, "helpIntro"),
    COLORS.blush
  ).addFields(
    {
      name: t(language, "helpPlansField"),
      value: "`/plans` `/myplan` `/membership` `/subscription` `/upgrade` `/verify` `/verification` `/feature` `/dashboard`",
      inline: false
    },
    {
      name: t(language, "helpToolsField"),
      value:
        "`/ping` `/botinfo` `/serverinfo` `/userinfo` `/avatar` `/choose` `/poll` `/fun` `/game` `/rank` `/leaderboard` `/daily` `/profile` `/music` `/note` `/remind` `/data`",
      inline: false
    },
    {
      name: t(language, "helpAdminField"),
      value: "`/announce` `/mod` `/ticket` `/welcome` `/giveaway` `/audit` `/admin-set-plan` `/admin-set-server-plan`",
      inline: false
    }
  );

  await reply(interaction, { embeds: [embed], ephemeral: true });
}

async function handleLanguage(interaction) {
  const language = normalizeLanguage(interaction.options.getString("language"));

  updateUser(interaction.user.id, { language });

  await reply(
    interaction,
    softMessage(language, "languageTitle", t(language, "languageUpdated"), COLORS.mint)
  );
}

async function handlePlans(interaction, language) {
  await reply(interaction, {
    embeds: [buildPlansEmbed(language)],
    ephemeral: true
  });
}

async function handleMyPlan(interaction, language, user) {
  const guildSettings = interaction.guild ? getGuild(interaction.guild.id) : null;

  await reply(interaction, {
    embeds: [buildMyPlanEmbed(language, user, guildSettings)],
    ephemeral: true
  });
}

async function handleMembership(interaction, language, user) {
  const guildSettings = interaction.guild ? getGuild(interaction.guild.id) : null;
  const access = effectiveAccessForUser(user, guildSettings);
  const progress = membershipProgress(access.membershipPoints);
  const multiplier = multiplierForPlan(access.plan, access.membershipPoints);
  const summary = t(language, "membershipSummary", {
    level: progress.current.level,
    multiplier: multiplier.toFixed(3).replace(/0+$/, "").replace(/\.$/, ""),
    name: progress.current.name,
    plan: planName(language, access.plan),
    points: progress.points
  });
  const next = progress.next
    ? t(language, "membershipNext", {
        level: progress.next.level,
        name: progress.next.name,
        remaining: progress.next.minPoints - progress.points,
        reward: progress.next.reward,
        target: progress.next.minPoints
      })
    : t(language, "membershipMax", { reward: progress.current.reward });

  await reply(interaction, {
    embeds: [softEmbed(language, "membershipTitle", `${summary}\n\n${next}`, COLORS.honey)],
    ephemeral: true
  });
}

async function handleDashboard(interaction, language) {
  const dashboardUrl = new URL("/dashboard", config.publicBaseUrl).toString();
  await reply(
    interaction,
    softMessage(
      language,
      "dashboardTitle",
      t(language, "dashboardLink", { url: dashboardUrl }),
      COLORS.sky
    )
  );
}

async function handleUpgrade(interaction, language) {
  const tierName = normalizeTier(interaction.options.getString("tier"));
  const tier = getTier(tierName);

  if (tier.requiresVerification) {
    const currentUser = getUser(interaction.user.id);
    const keepsExistingVerification =
      getTier(currentUser.plan).requiresVerification &&
      currentUser.verificationStatus === "verified";

    updateUser(interaction.user.id, {
      requestedPlan: tierName,
      verificationStatus: keepsExistingVerification ? "verified" : "pending"
    });

    await reply(
      interaction,
      softMessage(
        language,
        "verifyTitle",
        t(language, "verificationQueued", {
          plan: planName(language, tierName)
        }),
        COLORS.honey
      )
    );
    return;
  }

  if (tier.paid) {
    updateUser(interaction.user.id, {
      requestedPlan: tierName
    });
    await reply(
      interaction,
      softMessage(
        language,
        "upgradeTitle",
        t(language, "paymentRequired", {
          plan: planName(language, tierName)
        }),
        COLORS.honey
      )
    );
    return;
  }

  updateUser(interaction.user.id, {
    plan: tierName,
    requestedPlan: null,
    verificationStatus: "none"
  });

  await reply(
    interaction,
    softMessage(
      language,
      "upgradeTitle",
      t(language, "upgraded", {
        plan: planName(language, tierName)
      }),
      COLORS.mint
    )
  );
}

function expectedVerificationCode(tierName) {
  if (tierName === "student") {
    return config.studentVerifyCode;
  }

  if (tierName === "enterprise") {
    return config.enterpriseVerifyCode;
  }

  return null;
}

async function handleVerify(interaction, language) {
  const tierName = normalizeTier(interaction.options.getString("tier"));
  const code = interaction.options.getString("code");
  const tier = getTier(tierName);
  const expectedCode = expectedVerificationCode(tierName);

  if (!tier.requiresVerification) {
    await reply(
      interaction,
      softMessage(
        language,
        "noticeTitle",
        t(language, "noVerificationRequired", {
          plan: planName(language, tierName)
        }),
        COLORS.sky
      )
    );
    return;
  }

  if (!expectedCode || code !== expectedCode) {
    await reply(
      interaction,
      softMessage(
        language,
        "lockedTitle",
        t(language, "invalidVerification", {
          plan: planName(language, tierName)
        }),
        COLORS.softRed
      )
    );
    return;
  }

  updateUser(interaction.user.id, {
    plan: tierName,
    requestedPlan: null,
    verificationStatus: "verified"
  });

  await reply(
    interaction,
    softMessage(
      language,
      "verifyTitle",
      t(language, "verified", {
        plan: planName(language, tierName)
      }),
      COLORS.mint
    )
  );
}

function isCommercialAdmin(interaction) {
  if (config.botOwnerIds.includes(interaction.user.id)) {
    return true;
  }

  const applicationOwner = client.application?.owner;
  if (
    applicationOwner?.id === interaction.user.id ||
    applicationOwner?.members?.has?.(interaction.user.id)
  ) {
    return true;
  }

  return (
    process.env.NODE_ENV !== "production" &&
    config.botOwnerIds.length === 0 &&
    Boolean(
      interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)
    )
  );
}

function safeDisplayText(value) {
  return String(value || "-")
    .replaceAll("@", "@\u200b")
    .replaceAll("`", "'");
}

function discordTime(isoDate) {
  const timestamp = Math.floor(Date.parse(isoDate) / 1000);
  return Number.isFinite(timestamp) ? `<t:${timestamp}:F>` : "-";
}

function verificationStatusLabel(language, status) {
  return t(language, `requestStatuses.${status}`);
}

async function handleVerification(interaction, language) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "apply") {
    const tierName = normalizeTier(interaction.options.getString("tier"));
    const reference = interaction.options.getString("reference").trim();
    const request = createVerificationRequest(
      interaction.user.id,
      tierName,
      reference
    );

    if (!request.alreadyPending) {
      const currentUser = getUser(interaction.user.id);
      const keepsExistingVerification =
        getTier(currentUser.plan).requiresVerification &&
        currentUser.verificationStatus === "verified";

      updateUser(interaction.user.id, {
        requestedPlan: tierName,
        verificationStatus: keepsExistingVerification ? "verified" : "pending"
      });
      addAuditEvent({
        actorId: interaction.user.id,
        guildId: interaction.guild?.id || "global",
        summary: `Submitted verification request ${request.id} for ${tierName}`,
        type: "verification_submitted"
      });
    }

    const key = request.alreadyPending
      ? "verificationAlreadyPending"
      : "verificationRequestCreated";
    await reply(
      interaction,
      softMessage(
        language,
        "verificationApplicationTitle",
        t(language, key, {
          id: request.id,
          plan: planName(language, request.tier)
        }),
        request.alreadyPending ? COLORS.honey : COLORS.mint
      )
    );
    return;
  }

  if (subcommand === "status") {
    const request = getLatestVerificationRequest(interaction.user.id);

    if (!request) {
      await reply(
        interaction,
        softMessage(
          language,
          "verificationApplicationTitle",
          t(language, "verificationNoRequest"),
          COLORS.honey
        )
      );
      return;
    }

    await reply(
      interaction,
      softMessage(
        language,
        "verificationApplicationTitle",
        t(language, "verificationStatusMessage", {
          id: request.id,
          note: safeDisplayText(request.reviewNote),
          plan: planName(language, request.tier),
          status: verificationStatusLabel(language, request.status),
          submitted: discordTime(request.createdAt)
        }),
        request.status === "approved" ? COLORS.mint : COLORS.lavender
      )
    );
    return;
  }

  if (!isCommercialAdmin(interaction)) {
    await reply(
      interaction,
      softMessage(
        language,
        "lockedTitle",
        t(language, "commercialAdminOnly"),
        COLORS.softRed
      )
    );
    return;
  }

  const requestId = interaction.options.getString("request_id");
  const request = getVerificationRequest(requestId);

  if (!request) {
    await reply(
      interaction,
      softMessage(
        language,
        "verificationApplicationTitle",
        t(language, "verificationRequestMissing"),
        COLORS.honey
      )
    );
    return;
  }

  if (subcommand === "inspect") {
    await reply(
      interaction,
      softMessage(
        language,
        "verificationApplicationTitle",
        t(language, "verificationInspectMessage", {
          id: request.id,
          plan: planName(language, request.tier),
          reference: safeDisplayText(request.reference),
          status: verificationStatusLabel(language, request.status),
          submitted: discordTime(request.createdAt),
          userId: request.userId
        }),
        COLORS.lavender
      )
    );
    return;
  }

  const decision = interaction.options.getString("decision");
  const reviewNote = interaction.options.getString("note") || null;
  const reviewed = reviewVerificationRequest(
    requestId,
    interaction.user.id,
    decision,
    reviewNote
  );

  if (!reviewed) {
    await reply(
      interaction,
      softMessage(
        language,
        "verificationApplicationTitle",
        t(language, "verificationRequestMissing"),
        COLORS.honey
      )
    );
    return;
  }

  const applicant = getUser(reviewed.userId);
  if (decision === "approved") {
    updateUser(reviewed.userId, {
      plan: reviewed.tier,
      requestedPlan: null,
      verificationStatus: "verified"
    });
  } else {
    const retainsVerifiedPlan =
      getTier(applicant.plan).requiresVerification &&
      applicant.verificationStatus === "verified";
    updateUser(reviewed.userId, {
      requestedPlan: null,
      verificationStatus: retainsVerifiedPlan ? "verified" : "none"
    });
  }

  addAuditEvent({
    actorId: interaction.user.id,
    guildId: interaction.guild?.id || "global",
    summary: `${decision} verification request ${reviewed.id} for user ${reviewed.userId}`,
    type: "verification_reviewed"
  });

  await reply(
    interaction,
    softMessage(
      language,
      "verificationApplicationTitle",
      t(language, "verificationReviewed", {
        id: reviewed.id,
        status: verificationStatusLabel(language, decision)
      }),
      decision === "approved" ? COLORS.mint : COLORS.honey
    )
  );

  const target = await client.users.fetch(reviewed.userId).catch(() => null);
  if (target) {
    await target
      .send({
        embeds: [
          softEmbed(
          language,
          "verificationApplicationTitle",
          t(language, "verificationReviewed", {
            id: reviewed.id,
            status: verificationStatusLabel(language, decision)
          }),
          decision === "approved" ? COLORS.mint : COLORS.honey
          )
        ]
      })
      .catch(() => null);
  }
}

async function handleData(interaction, language) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "export") {
    const exported = exportUserData(interaction.user.id);
    const buffer = Buffer.from(`${JSON.stringify(exported, null, 2)}\n`, "utf8");

    if (buffer.length > 7.5 * 1024 * 1024) {
      await reply(
        interaction,
        softMessage(
          language,
          "dataTitle",
          t(language, "dataExportTooLarge"),
          COLORS.honey
        )
      );
      return;
    }

    const attachment = new AttachmentBuilder(buffer, {
      name: `tuantuan-data-${interaction.user.id}.json`
    });
    await reply(interaction, {
      content: t(language, "dataExportReady"),
      ephemeral: true,
      files: [attachment]
    });
    return;
  }

  const confirmation = interaction.options.getString("confirmation");
  if (confirmation !== "DELETE") {
    await reply(
      interaction,
      softMessage(
        language,
        "dataTitle",
        t(language, "dataDeleteConfirmation"),
        COLORS.honey
      )
    );
    return;
  }

  const result = deleteUserData(interaction.user.id);
  for (const reminderId of result.reminderIds) {
    const timer = reminderTimers.get(reminderId);
    if (timer) {
      clearTimeout(timer);
      scheduledTimers.delete(timer);
      reminderTimers.delete(reminderId);
    }
  }

  await reply(
    interaction,
    softMessage(language, "dataTitle", t(language, "dataDeleted"), COLORS.mint)
  );
}

async function handleFeature(interaction, language, user) {
  const feature = interaction.options.getString("name");
  const guildSettings = interaction.guild ? getGuild(interaction.guild.id) : null;
  const guildAllowsFeature =
    isGuildSubscriptionActive(guildSettings) &&
    getTier(guildSettings.plan).features.includes(feature);
  const allowed =
    Boolean(FEATURES[feature]) &&
    (canUseFeature(user, feature) || guildAllowsFeature);
  const key = allowed ? "featureAllowed" : "featureDenied";

  await reply(
    interaction,
    softMessage(
      language,
      allowed ? "featureTitle" : "lockedTitle",
      t(language, key, {
        plan: planName(language, user.plan),
        feature: featureName(language, feature)
      }),
      allowed ? COLORS.mint : COLORS.honey
    )
  );
}

async function handleSubscription(interaction, language) {
  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  const guildSettings = getGuild(interaction.guild.id);
  const tier = getTier(guildSettings.plan);
  const hasActiveAccess = isGuildSubscriptionActive(guildSettings);
  const membership = membershipProgress(guildSettings.membershipPoints);
  const expiration = guildSettings.planExpiresAt
    ? Math.floor(Date.parse(guildSettings.planExpiresAt) / 1000)
    : null;
  const details = [
    t(language, "currentServerPlan", {
      plan: planName(language, guildSettings.plan)
    }),
    `Status: ${guildSettings.planStatus}`,
    `Access: ${hasActiveAccess ? "active" : "inactive"}`,
    `Membership: Level ${membership.current.level} · ${membership.current.name} (${membership.points} points)`,
    limitsText(language, tier)
  ];

  if (Number.isFinite(expiration)) {
    details.splice(4, 0, `Expires: <t:${expiration}:F>`);
  }

  const embed = softEmbed(
    language,
    "subscriptionTitle",
    details.join("\n"),
    COLORS.lavender
  ).addFields({
    name: hasActiveAccess ? "Unlocked" : "Plan features (inactive)",
    value: tier.features.map((feature) => featureName(language, feature)).join(", ")
  });

  await reply(interaction, { embeds: [embed], ephemeral: true });
}

async function handleAudit(interaction, language) {
  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  const canManage =
    interaction.memberPermissions &&
    interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild);

  if (!canManage) {
    await reply(
      interaction,
      softMessage(language, "lockedTitle", t(language, "adminOnly"), COLORS.softRed)
    );
    return;
  }

  const limit = interaction.options.getInteger("limit") || 10;
  const events = listAuditEvents(interaction.guild.id, limit);
  const description = events.length
    ? events
        .map((event) => {
          return `**${event.type}** by <@${event.actorId}> - ${event.summary}`;
        })
        .join("\n")
    : t(language, "auditEmpty");

  await reply(
    interaction,
    softMessage(language, "auditTitle", description, COLORS.lavender)
  );
}

async function handlePing(interaction, language) {
  await reply(
    interaction,
    softMessage(
      language,
      "botInfoTitle",
      t(language, "pingReply", {
        latency: client.ws.ping
      }),
      COLORS.mint
    )
  );
}

async function handleBotInfo(interaction, language) {
  const embed = softEmbed(
    language,
    "botInfoTitle",
    t(language, "brandTagline"),
    COLORS.lavender
  )
    .addFields(
      {
        name: "Discord.js",
        value: packageInfo.dependencies["discord.js"],
        inline: true
      },
      {
        name: t(language, "uptime"),
        value: formatUptime(Math.floor(process.uptime())),
        inline: true
      },
      {
        name: "Commands",
        value: String(commandDefinitions.length),
        inline: true
      }
    );

  await reply(interaction, { embeds: [embed], ephemeral: true });
}

async function handleServerInfo(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "serverTools"))) {
    return;
  }

  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  const owner = await interaction.guild.fetchOwner().catch(() => null);
  const embed = softEmbed(
    language,
    "serverInfoTitle",
    interaction.guild.name,
    COLORS.sky
  )
    .setThumbnail(interaction.guild.iconURL({ size: 256 }))
    .addFields(
      {
        name: "Name",
        value: interaction.guild.name,
        inline: true
      },
      {
        name: t(language, "owner"),
        value: owner ? owner.user.toString() : "N/A",
        inline: true
      },
      {
        name: t(language, "members"),
        value: String(interaction.guild.memberCount),
        inline: true
      },
      {
        name: t(language, "channels"),
        value: String(interaction.guild.channels.cache.size),
        inline: true
      },
      {
        name: t(language, "roles"),
        value: String(interaction.guild.roles.cache.size),
        inline: true
      },
      {
        name: t(language, "createdAt"),
        value: formatDate(interaction.guild.createdAt),
        inline: false
      }
    );

  await reply(interaction, { embeds: [embed], ephemeral: true });
}

async function handleUserInfo(interaction, language) {
  const targetUser = interaction.options.getUser("user") || interaction.user;
  const member = interaction.guild
    ? await interaction.guild.members.fetch(targetUser.id).catch(() => null)
    : null;

  const embed = softEmbed(
    language,
    "userInfoTitle",
    targetUser.toString(),
    COLORS.mint
  )
    .setThumbnail(targetUser.displayAvatarURL({ size: 256 }))
    .addFields(
      {
        name: "User",
        value: targetUser.toString(),
        inline: true
      },
      {
        name: "ID",
        value: targetUser.id,
        inline: true
      },
      {
        name: t(language, "createdAt"),
        value: formatDate(targetUser.createdAt),
        inline: false
      },
      {
        name: t(language, "joinedAt"),
        value: member ? formatDate(member.joinedAt) : "N/A",
        inline: false
      }
    );

  await reply(interaction, { embeds: [embed], ephemeral: true });
}

async function handleAvatar(interaction, language) {
  const targetUser = interaction.options.getUser("user") || interaction.user;
  const avatarUrl = targetUser.displayAvatarURL({ size: 1024 });
  const embed = softEmbed(
    language,
    "userInfoTitle",
    t(language, "avatarTitle", { user: targetUser.username }),
    COLORS.lavender
  )
    .setImage(avatarUrl)
    .setURL(avatarUrl);

  await reply(interaction, { embeds: [embed], ephemeral: true });
}

async function handleChoose(interaction, language) {
  const rawOptions = interaction.options.getString("options");
  const options = rawOptions
    .split(",")
    .map((option) => option.trim())
    .filter(Boolean);

  const choice = options[Math.floor(Math.random() * options.length)] || rawOptions;

  await reply(interaction, {
    embeds: [
      softEmbed(
        language,
        "choiceTitle",
        t(language, "choiceReply", { choice }),
        COLORS.honey
      )
    ]
  });
}

async function handlePoll(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "polls"))) {
    return;
  }

  const question = interaction.options.getString("question");
  const options = [1, 2, 3, 4, 5]
    .map((index) => interaction.options.getString(`option${index}`))
    .filter(Boolean);

  const embed = softEmbed(
    language,
    "pollTitle",
    [`**${question}**`, "", ...options.map((option, index) => `${pollEmojis[index]} ${option}`)].join(
      "\n"
    ),
    COLORS.honey
  )
    .setFooter({ text: `${t(language, "pollFooter")} | ${t(language, "brandName")}` });

  await interaction.reply({ embeds: [embed] });
  const pollMessage = await interaction.fetchReply();

  for (const emoji of pollEmojis.slice(0, options.length)) {
    await pollMessage.react(emoji);
  }
}

async function handleAnnounce(interaction, language) {
  const user = getUser(interaction.user.id);

  if (!(await requireFeature(interaction, language, user, "customAnnouncements"))) {
    return;
  }

  const canManage =
    interaction.memberPermissions &&
    interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages);

  if (!canManage) {
    await reply(
      interaction,
      softMessage(language, "lockedTitle", t(language, "adminOnly"), COLORS.softRed)
    );
    return;
  }

  const message = interaction.options.getString("message");
  await interaction.channel.send({
    embeds: [
      softEmbed(language, "announceTitle", message, COLORS.blush)
        .setFooter({ text: t(language, "brandFooter") })
    ],
    allowedMentions: { parse: [] }
  });

  addAuditEvent({
    actorId: interaction.user.id,
    guildId: interaction.guild?.id || "dm",
    summary: "Sent announcement",
    type: "announcement_sent"
  });

  await reply(
    interaction,
    softMessage(language, "announceTitle", t(language, "announceSent"), COLORS.mint)
  );
}

async function handleFun(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "funTools"))) {
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "coinflip") {
    const side = Math.random() > 0.5 ? "Heads" : "Tails";

    await reply(interaction, {
      embeds: [
        softEmbed(
          language,
          "funTitle",
          t(language, "coinFlipReply", { side }),
          COLORS.honey
        )
      ]
    });
    return;
  }

  if (subcommand === "roll") {
    const sides = interaction.options.getInteger("sides") || 6;
    const count = interaction.options.getInteger("count") || 1;
    const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
    const total = rolls.reduce((sum, roll) => sum + roll, 0);

    await reply(interaction, {
      embeds: [
        softEmbed(
          language,
          "funTitle",
          t(language, "diceReply", {
            count,
            sides,
            rolls: rolls.join(", "),
            total
          }),
          COLORS.honey
        )
      ]
    });
    return;
  }

  if (subcommand === "8ball") {
    const answer =
      eightBallAnswers[Math.floor(Math.random() * eightBallAnswers.length)];

    await reply(interaction, {
      embeds: [
        softEmbed(
          language,
          "funTitle",
          t(language, "eightBallReply", { answer }),
          COLORS.lavender
        )
      ]
    });
  }
}

async function handleGame(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "miniGames"))) {
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "rps") {
    const choices = ["rock", "paper", "scissors"];
    const userChoice = interaction.options.getString("choice");
    const botChoice = choices[Math.floor(Math.random() * choices.length)];
    const wins =
      (userChoice === "rock" && botChoice === "scissors") ||
      (userChoice === "paper" && botChoice === "rock") ||
      (userChoice === "scissors" && botChoice === "paper");
    const result =
      userChoice === botChoice ? "Draw." : wins ? "You win." : "Tuantuan Panda wins.";

    await reply(interaction, {
      embeds: [
        softEmbed(
          language,
          "gameTitle",
          `You chose **${userChoice}**. I chose **${botChoice}**. ${result}`,
          COLORS.honey
        )
      ]
    });
    return;
  }

  if (subcommand === "number") {
    const guess = interaction.options.getInteger("guess");
    const answer = Math.floor(Math.random() * 10) + 1;
    const result =
      guess === answer
        ? "Correct. That was a very lucky little guess."
        : `Not this time. The number was **${answer}**.`;

    await reply(interaction, {
      embeds: [
        softEmbed(
          language,
          "gameTitle",
          `Your guess: **${guess}**. ${result}`,
          COLORS.mint
        )
      ]
    });
    return;
  }

  if (subcommand === "card") {
    const rank = cardRanks[Math.floor(Math.random() * cardRanks.length)];
    const suit = cardSuits[Math.floor(Math.random() * cardSuits.length)];

    await reply(interaction, {
      embeds: [
        softEmbed(
          language,
          "gameTitle",
          `You drew **${rank} of ${suit}**.`,
          COLORS.lavender
        )
      ]
    });
  }
}

async function renderRankForInteraction(interaction, language, caller) {
  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  if (!(await requireFeature(interaction, language, caller, "leveling"))) {
    return;
  }

  const target = interaction.options.getUser("user") || interaction.user;
  await interaction.deferReply();
  const targetSettings = getUser(target.id);
  const guildSettings = getGuild(interaction.guild.id);
  const profile = getLevelProfile(interaction.guild.id, target.id);
  const access = effectiveAccessForUser(targetSettings, guildSettings);
  const plan = access.plan;
  const rank = getUserRank(interaction.guild.id, target.id);
  const member = await interaction.guild.members.fetch(target.id).catch(() => null);

  const card = await renderRankCard({
    avatarUrl: target.displayAvatarURL({ extension: "png", size: 256 }),
    displayName: member?.displayName || target.globalName || target.username,
    membershipLevel: membershipLevelFromPoints(access.membershipPoints).level,
    plan,
    profile,
    rank
  });
  const attachment = new AttachmentBuilder(card, {
    name: `tuantuan-rank-${target.id}.png`
  });

  await interaction.editReply({
    content: `**${t(language, "rankTitle")}**`,
    files: [attachment],
    allowedMentions: { parse: [] }
  });
}

async function handleRank(interaction, language, user) {
  await renderRankForInteraction(interaction, language, user);
}

async function handleLeaderboard(interaction, language, user) {
  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  if (!(await requireFeature(interaction, language, user, "leaderboards"))) {
    return;
  }

  const entries = getLeaderboard(
    interaction.guild.id,
    interaction.options.getInteger("limit") || 10
  );

  if (!entries.length) {
    await reply(
      interaction,
      softMessage(
        language,
        "leaderboardTitle",
        t(language, "leaderboardEmpty"),
        COLORS.honey
      )
    );
    return;
  }

  const rows = await Promise.all(
    entries.map(async (entry, index) => {
      const member = await interaction.guild.members.fetch(entry.userId).catch(() => null);
      const name = member?.displayName || `User ${entry.userId.slice(-6)}`;
      const marker = ["🥇", "🥈", "🥉"][index] || `**${index + 1}.**`;
      return `${marker} ${safeDisplayText(name)}  •  Level **${entry.level}**  •  ${entry.xp.toLocaleString()} XP`;
    })
  );

  await reply(interaction, {
    embeds: [
      softEmbed(
        language,
        "leaderboardTitle",
        rows.join("\n"),
        COLORS.honey
      ).setThumbnail(interaction.guild.iconURL({ extension: "png", size: 256 }))
    ]
  });
}

async function handleDaily(interaction, language, user) {
  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  if (!(await requireFeature(interaction, language, user, "leveling"))) {
    return;
  }

  const guildSettings = getGuild(interaction.guild.id);
  const access = effectiveAccessForUser(user, guildSettings);
  const plan = access.plan;
  const multiplier = dailyMultiplierForPlan(plan, access.membershipPoints);
  const result = claimDailyExperience(
    interaction.guild.id,
    interaction.user.id,
    multiplier
  );
  const description = result.claimed
    ? t(language, "dailyClaimed", {
        multiplier: multiplier.toFixed(2).replace(/0+$/, "").replace(/\.$/, ""),
        streak: result.streak,
        xp: result.reward
      })
    : t(language, "dailyAlreadyClaimed");

  await reply(
    interaction,
    softMessage(
      language,
      "dailyTitle",
      description,
      result.claimed ? COLORS.mint : COLORS.honey
    )
  );
}

async function handleProfile(interaction, language, user) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "view") {
    await renderRankForInteraction(interaction, language, user);
    return;
  }

  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  if (!(await requireFeature(interaction, language, user, "profileCustomization"))) {
    return;
  }

  const guildSettings = getGuild(interaction.guild.id);
  const plan = effectivePlanForUser(user, guildSettings);
  let patch;

  if (subcommand === "bio") {
    patch = { bio: interaction.options.getString("text").trim() };
  } else if (subcommand === "color") {
    const accent = normalizeHexColor(interaction.options.getString("hex"));
    if (!accent) {
      await reply(
        interaction,
        softMessage(
          language,
          "profileTitle",
          t(language, "profileInvalidColor"),
          COLORS.honey
        )
      );
      return;
    }
    patch = { accent };
  } else if (subcommand === "theme") {
    const background = interaction.options.getString("style");
    if (background === "gold" && plan !== "enterprise") {
      await reply(
        interaction,
        softMessage(
          language,
          "lockedTitle",
          t(language, "profileEnterpriseTheme"),
          COLORS.honey
        )
      );
      return;
    }
    patch = { background };
  } else {
    patch = { accent: null, background: "garden", bio: null };
  }

  updateLevelProfile(interaction.guild.id, interaction.user.id, patch);
  await reply(
    interaction,
    softMessage(
      language,
      "profileTitle",
      t(language, "profileUpdated"),
      COLORS.mint
    )
  );
}

function buildQueueDescription(state) {
  const rows = [];

  if (state.current) {
    rows.push(`Now: **${state.current.title}**`);
  }

  if (state.queue.length) {
    rows.push(
      "",
      ...state.queue.slice(0, 10).map((track, index) => {
        return `${index + 1}. ${track.title}${track.duration ? ` (${track.duration})` : ""}`;
      })
    );
  }

  if (!rows.length) {
    return "The queue is empty.";
  }

  if (state.queue.length > 10) {
    rows.push(`...and ${state.queue.length - 10} more.`);
  }

  return rows.join("\n");
}

async function handleMusic(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "music"))) {
    return;
  }

  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  const subcommand = interaction.options.getSubcommand();
  const state = getMusicState(interaction.guild.id);
  state.language = language;
  state.textChannelId = interaction.channelId;

  if (subcommand === "play") {
    const voiceChannel = interaction.member?.voice?.channel;

    if (!voiceChannel) {
      await reply(
        interaction,
        softMessage(
          language,
          "musicTitle",
          "Join a voice channel first, then ask me to play music.",
          COLORS.honey
        )
      );
      return;
    }

    await interaction.deferReply();

    try {
      await connectMusic(state, voiceChannel);

      const query = interaction.options.getString("query");
      const track = await resolveMusicTrack(query, interaction.user);

      if (!track) {
        await interaction.editReply({
          embeds: [
            softEmbed(
              language,
              "musicTitle",
              "I could not find a playable track for that search.",
              COLORS.honey
            )
          ]
        });
        return;
      }

      state.queue.push(track);
      const queuePosition = state.queue.length;
      await playNextTrack(state);

      await interaction.editReply({
        embeds: [
          softEmbed(
            language,
            "musicTitle",
            `Queued **${track.title}**${queuePosition > 1 ? ` at position ${queuePosition}.` : "."}`,
            COLORS.mint
          )
        ],
        allowedMentions: { parse: [] }
      });
    } catch (error) {
      logger.error("music_play_failed", {
        error: error.message,
        guildId: interaction.guild.id
      });
      await interaction.editReply({
        embeds: [
          softEmbed(
            language,
            "musicTitle",
            "I could not start that track. Please check my voice permissions and try another song.",
            COLORS.softRed
          )
        ]
      });
    }
    return;
  }

  if (subcommand === "queue") {
    await reply(interaction, {
      embeds: [
        softEmbed(language, "musicTitle", buildQueueDescription(state), COLORS.lavender)
      ],
      ephemeral: true
    });
    return;
  }

  if (subcommand === "nowplaying") {
    const description = state.current
      ? `Now playing: **${state.current.title}**${state.current.duration ? ` (${state.current.duration})` : ""}`
      : "Nothing is playing right now.";

    await reply(interaction, {
      embeds: [softEmbed(language, "musicTitle", description, COLORS.lavender)],
      ephemeral: true
    });
    return;
  }

  if (subcommand === "skip") {
    state.player.stop(true);
    await reply(
      interaction,
      softMessage(language, "musicTitle", "Skipped the current track.", COLORS.mint)
    );
    return;
  }

  if (subcommand === "pause") {
    state.player.pause();
    await reply(
      interaction,
      softMessage(language, "musicTitle", "Paused the music.", COLORS.honey)
    );
    return;
  }

  if (subcommand === "resume") {
    state.player.unpause();
    await reply(
      interaction,
      softMessage(language, "musicTitle", "Resumed the music.", COLORS.mint)
    );
    return;
  }

  if (subcommand === "stop") {
    state.queue = [];
    state.current = null;
    state.player.stop(true);
    await reply(
      interaction,
      softMessage(language, "musicTitle", "Stopped the music and cleared the queue.", COLORS.honey)
    );
    return;
  }

  if (subcommand === "leave") {
    destroyMusicState(interaction.guild.id);
    await reply(
      interaction,
      softMessage(language, "musicTitle", "I left the voice channel.", COLORS.honey)
    );
  }
}

async function handleNote(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "notes"))) {
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "add") {
    addNote(interaction.user.id, interaction.options.getString("text"));

    await reply(
      interaction,
      softMessage(language, "noteTitle", t(language, "noteAdded"), COLORS.mint)
    );
    return;
  }

  if (subcommand === "list") {
    const notes = listNotes(interaction.user.id);
    const description = notes.length
      ? notes.map((note, index) => `**${index + 1}.** ${note.text}`).join("\n")
      : t(language, "noteListEmpty");

    await reply(
      interaction,
      softMessage(language, "noteTitle", description, COLORS.lavender)
    );
    return;
  }

  if (subcommand === "delete") {
    const number = interaction.options.getInteger("number");
    const deleted = deleteNote(interaction.user.id, number);

    await reply(
      interaction,
      softMessage(
        language,
        "noteTitle",
        deleted
          ? t(language, "noteDeleted", { number })
          : t(language, "noteMissing", { number }),
        deleted ? COLORS.mint : COLORS.honey
      )
    );
  }
}

async function handleRemind(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "reminders"))) {
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "create") {
    const minutes = interaction.options.getInteger("minutes");
    const message = interaction.options.getString("message");
    const reminder = addReminder(interaction.user.id, {
      channelId: interaction.channelId,
      dueAt: new Date(Date.now() + minutes * 60 * 1000).toISOString(),
      language,
      message
    });

    scheduleReminder({
      userId: interaction.user.id,
      ...reminder
    });

    await reply(
      interaction,
      softMessage(
        language,
        "remindTitle",
        t(language, "reminderCreated", { minutes, message }),
        COLORS.mint
      )
    );
    return;
  }

  if (subcommand === "list") {
    const reminders = listReminders(interaction.user.id);
    const description = reminders.length
      ? reminders
          .map((reminder, index) => {
            return `**${index + 1}.** <t:${Math.floor(
              new Date(reminder.dueAt).getTime() / 1000
            )}:R> - ${reminder.message}`;
          })
          .join("\n")
      : t(language, "reminderListEmpty");

    await reply(
      interaction,
      softMessage(language, "remindTitle", description, COLORS.sky)
    );
  }
}

async function handleMod(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "moderation"))) {
    return;
  }

  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  const canManage =
    interaction.memberPermissions &&
    interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages);

  if (!canManage) {
    await reply(
      interaction,
      softMessage(language, "lockedTitle", t(language, "adminOnly"), COLORS.softRed)
    );
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  try {
    if (subcommand === "clear") {
      const amount = interaction.options.getInteger("amount");
      const deleted = await interaction.channel.bulkDelete(amount, true);

      await reply(
        interaction,
        softMessage(
          language,
          "modTitle",
          t(language, "clearedMessages", { count: deleted.size }),
          COLORS.mint
        )
      );
      addAuditEvent({
        actorId: interaction.user.id,
        guildId: interaction.guild.id,
        summary: `Cleared ${deleted.size} messages`,
        type: "messages_cleared"
      });
      return;
    }

    if (subcommand === "warn") {
      const targetUser = interaction.options.getUser("user");
      const reason = interaction.options.getString("reason") || "No reason";

      addWarning(interaction.guild.id, targetUser.id, {
        moderatorId: interaction.user.id,
        reason
      });

      await reply(
        interaction,
        softMessage(
          language,
          "modTitle",
          t(language, "warnedUser", {
            user: targetUser.toString(),
            reason
          }),
          COLORS.honey
        )
      );
      addAuditEvent({
        actorId: interaction.user.id,
        guildId: interaction.guild.id,
        summary: `Warned ${targetUser.id}: ${reason}`,
        type: "user_warned"
      });
      return;
    }

    if (subcommand === "warnings") {
      const targetUser = interaction.options.getUser("user");
      const warnings = listWarnings(interaction.guild.id, targetUser.id);
      const description = warnings.length
        ? warnings
            .map((warning, index) => {
              return `**${index + 1}.** ${warning.reason} - <@${warning.moderatorId}>`;
            })
            .join("\n")
        : t(language, "warningsEmpty", { user: targetUser.toString() });

      await reply(
        interaction,
        softMessage(language, "modTitle", description, COLORS.lavender)
      );
      addAuditEvent({
        actorId: interaction.user.id,
        guildId: interaction.guild.id,
        summary: `Cleared warnings for ${targetUser.id}`,
        type: "warnings_cleared"
      });
      return;
    }

    if (subcommand === "clearwarnings") {
      const targetUser = interaction.options.getUser("user");
      clearWarnings(interaction.guild.id, targetUser.id);

      await reply(
        interaction,
        softMessage(
          language,
          "modTitle",
          t(language, "warningsCleared", { user: targetUser.toString() }),
          COLORS.mint
        )
      );
      addAuditEvent({
        actorId: interaction.user.id,
        guildId: interaction.guild.id,
        summary: `Timed out ${targetUser.id} for ${minutes} minutes`,
        type: "user_timed_out"
      });
      return;
    }

    if (subcommand === "timeout") {
      const targetUser = interaction.options.getUser("user");
      const minutes = interaction.options.getInteger("minutes");
      const reason = interaction.options.getString("reason") || "No reason";
      const member = await interaction.guild.members.fetch(targetUser.id);

      await member.timeout(minutes * 60 * 1000, reason);
      await reply(
        interaction,
        softMessage(
          language,
          "modTitle",
          t(language, "timeoutUser", {
            user: targetUser.toString(),
            minutes
          }),
          COLORS.mint
        )
      );
      return;
    }

    if (subcommand === "slowmode") {
      const seconds = interaction.options.getInteger("seconds");
      await interaction.channel.setRateLimitPerUser(seconds);

      await reply(
        interaction,
        softMessage(
          language,
          "modTitle",
          t(language, "slowmodeSet", { seconds }),
          COLORS.mint
        )
      );
      addAuditEvent({
        actorId: interaction.user.id,
        guildId: interaction.guild.id,
        summary: `Set slowmode to ${seconds} seconds`,
        type: "slowmode_set"
      });
    }
  } catch (error) {
    console.error(error);
    await reply(
      interaction,
      softMessage(
        language,
        "modTitle",
        t(language, "missingPermission"),
        COLORS.softRed
      )
    );
  }
}

async function handleTicket(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "tickets"))) {
    return;
  }

  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    addAuditEvent({
      actorId: interaction.user.id,
      guildId: interaction.guild.id,
      summary: `Created ticket ${channel.id}`,
      type: "ticket_created"
    });
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "create") {
    const topic = interaction.options.getString("topic") || "support";
    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
      type: ChannelType.GuildText,
      topic,
      permissionOverwrites: [
        {
          id: interaction.guild.roles.everyone.id,
          deny: ["ViewChannel"]
        },
        {
          id: interaction.user.id,
          allow: ["ViewChannel", "SendMessages", "ReadMessageHistory"]
        },
        {
          id: client.user.id,
          allow: ["ViewChannel", "SendMessages", "ManageChannels", "ReadMessageHistory"]
        }
      ]
    });

    await channel.send({
      embeds: [
        softEmbed(
          language,
          "ticketTitle",
          `${interaction.user} - ${topic}`,
          COLORS.sky
        )
      ]
    });

    await reply(
      interaction,
      softMessage(
        language,
        "ticketTitle",
        t(language, "ticketCreated", { channel: channel.toString() }),
        COLORS.mint
      )
    );
    return;
  }

  if (subcommand === "close") {
    await reply(
      interaction,
      softMessage(language, "ticketTitle", t(language, "ticketClosed"), COLORS.honey)
    );

    scheduleTask(() => {
      interaction.channel.delete("Ticket closed").catch(() => null);
    }, 3000);
    addAuditEvent({
      actorId: interaction.user.id,
      guildId: interaction.guild.id,
      summary: `Closed ticket ${interaction.channelId}`,
      type: "ticket_closed"
    });
  }
}

async function handleWelcome(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "welcome"))) {
    return;
  }

  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    addAuditEvent({
      actorId: interaction.user.id,
      guildId: interaction.guild.id,
      summary: `Updated welcome channel to ${channel.id}`,
      type: "welcome_updated"
    });
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "set") {
    const channel = interaction.options.getChannel("channel");
    const message = interaction.options.getString("message");

    updateGuild(interaction.guild.id, {
      language,
      welcomeChannelId: channel.id,
      welcomeMessage: message
    });

    await reply(
      interaction,
      softMessage(
        language,
        "welcomeTitle",
        t(language, "welcomeSaved", { channel: channel.toString() }),
        COLORS.mint
      )
    );
    return;
  }

  if (subcommand === "test") {
    const guildSettings = getGuild(interaction.guild.id);
    const message = replaceTemplate(
      guildSettings.welcomeMessage,
      interaction.user,
      interaction.guild
    );

    await reply(
      interaction,
      softMessage(
        language,
        "welcomeTitle",
        t(language, "welcomePreview", {
          user: interaction.user.toString(),
          message
        }),
        COLORS.blush
      )
    );
  }
}

async function handleGiveaway(interaction, language, user) {
  if (!(await requireFeature(interaction, language, user, "giveaways"))) {
    return;
  }

  const prize = interaction.options.getString("prize");
  const minutes = interaction.options.getInteger("minutes");
  const winnerCount = interaction.options.getInteger("winners") || 1;
  const embed = softEmbed(
    language,
    "giveawayTitle",
    t(language, "giveawayStarted", { prize, minutes }),
    COLORS.honey
  );

  await interaction.reply({ embeds: [embed] });
  const message = await interaction.fetchReply();
  await message.react(giveawayEmoji);
  addAuditEvent({
    actorId: interaction.user.id,
    guildId: interaction.guild?.id || "dm",
    summary: `Started giveaway: ${prize}`,
    type: "giveaway_started"
  });

  scheduleTask(async () => {
    const fetched = await interaction.channel.messages.fetch(message.id).catch(() => null);
    const reaction = fetched?.reactions.cache.get(giveawayEmoji);
    const users = reaction
      ? (await reaction.users.fetch()).filter((entry) => !entry.bot).map((entry) => entry)
      : [];
    const winners = sampleItems(users, winnerCount);
    const description = winners.length
      ? t(language, "giveawayEnded", {
          winners: winners.map((winner) => winner.toString()).join(", ")
        })
      : t(language, "giveawayNoEntries");

    await interaction.channel.send({
      embeds: [softEmbed(language, "giveawayTitle", description, COLORS.honey)]
    });
  }, minutes * 60 * 1000);
}

async function handleAdminSetPlan(interaction, language) {
  if (!isCommercialAdmin(interaction)) {
    await reply(
      interaction,
      softMessage(
        language,
        "lockedTitle",
        t(language, "commercialAdminOnly"),
        COLORS.softRed
      )
    );
    return;
  }

  const targetUser = interaction.options.getUser("user");
  const tierName = normalizeTier(interaction.options.getString("tier"));
  const tier = getTier(tierName);
  const defaultStatus = tier.requiresVerification ? "verified" : "none";
  const verificationStatus =
    interaction.options.getString("verification") || defaultStatus;
  const membershipLevel = interaction.options.getInteger("membership_level");
  const existingUser = getUser(targetUser.id);

  updateUser(targetUser.id, {
    membershipPoints: membershipLevel
      ? membershipPointsForLevel(membershipLevel)
      : existingUser.membershipPoints,
    plan: tierName,
    requestedPlan: null,
    verificationStatus
  });

  addAuditEvent({
    actorId: interaction.user.id,
    guildId: interaction.guild?.id || "global",
    summary: `Set user ${targetUser.id} to ${tierName} (${verificationStatus})`,
    type: "user_plan_updated"
  });

  await reply(
    interaction,
    softMessage(
      language,
      "successTitle",
      t(language, "adminPlanUpdated", {
        user: targetUser.toString(),
        plan: planName(language, tierName),
        status: statusName(language, verificationStatus)
      }),
      COLORS.mint
    )
  );
}

async function handleAdminSetServerPlan(interaction, language) {
  if (!interaction.guild) {
    await reply(
      interaction,
      softMessage(language, "noticeTitle", t(language, "noGuild"), COLORS.honey)
    );
    return;
  }

  if (!isCommercialAdmin(interaction)) {
    await reply(
      interaction,
      softMessage(
        language,
        "lockedTitle",
        t(language, "commercialAdminOnly"),
        COLORS.softRed
      )
    );
    return;
  }

  const tierName = normalizeTier(interaction.options.getString("tier"));
  const status = interaction.options.getString("status") || "active";
  const days = interaction.options.getInteger("days");
  const membershipLevel = interaction.options.getInteger("membership_level");
  const planExpiresAt = days
    ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
    : null;

  setGuildPlan(interaction.guild.id, {
    membershipPoints: membershipLevel
      ? membershipPointsForLevel(membershipLevel)
      : undefined,
    plan: tierName,
    planExpiresAt,
    planSource: "manual",
    planStatus: status
  });

  addAuditEvent({
    actorId: interaction.user.id,
    guildId: interaction.guild.id,
    summary: `Set server plan to ${tierName} (${status})${days ? ` for ${days} day(s)` : ""}`,
    type: "server_plan_updated"
  });

  await reply(
    interaction,
    softMessage(
      language,
      "subscriptionTitle",
      t(language, "serverPlanUpdated", {
        plan: planName(language, tierName),
        status
      }),
      COLORS.mint
    )
  );
}

client.once(Events.ClientReady, async () => {
  if (shuttingDown) {
    client.destroy();
    return;
  }

  await client.application.fetch().catch((error) => {
    logger.warn("application_owner_fetch_failed", { error: error.message });
  });

  if (shuttingDown || !client.isReady()) {
    client.destroy();
    return;
  }

  if (loginRetryTimer) {
    clearTimeout(loginRetryTimer);
    loginRetryTimer = null;
  }

  client.user.setPresence({
    status: "online",
    activities: [
      {
        name: "团团熊猫温柔陪伴大家 | /help",
        type: ActivityType.Listening
      }
    ]
  });
  for (const reminder of listAllReminders()) {
    scheduleReminder(reminder);
  }
  logger.info("bot_ready", {
    commands: commandDefinitions.length,
    tag: client.user.tag
  });
});

client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const guildSettings = getGuild(member.guild.id);

    if (await handleAntiRaidMember(member, guildSettings)) {
      return;
    }

    await runGuildAutomations(member.guild, "member_join", { member });

    if (guildSettings.modules.welcome === false) {
      return;
    }

    if (guildSettings.welcomeRoleId) {
      await member.roles.add(guildSettings.welcomeRoleId, "Tuantuan Panda welcome role")
        .catch((error) => {
          logger.warn("welcome_role_failed", {
            error: error.message,
            guildId: member.guild.id,
            roleId: guildSettings.welcomeRoleId
          });
        });
    }

    if (!guildSettings.welcomeChannelId) {
      return;
    }

    const channel = await member.guild.channels
      .fetch(guildSettings.welcomeChannelId)
      .catch(() => null);

    if (!channel?.isTextBased()) {
      return;
    }

    const language = normalizeLanguage(guildSettings.language || defaultLanguage);
    const message = replaceTemplate(guildSettings.welcomeMessage, member, member.guild);

    await channel.send({
      embeds: [softEmbed(language, "welcomeTitle", message, COLORS.blush)]
    });
  } catch (error) {
    logger.warn("welcome_message_failed", {
      error: error.message,
      guildId: member.guild.id
    });
  }
});

client.on("interactionCreate", async (interaction) => {
  if (interaction.isAutocomplete()) {
    if (interaction.commandName === "feature") {
      const focused = interaction.options.getFocused().toLowerCase();
      const choices = Object.keys(FEATURES)
        .filter((feature) => feature.toLowerCase().includes(focused))
        .slice(0, 25)
        .map((feature) => ({ name: feature, value: feature }));
      await interaction.respond(choices).catch(() => null);
    }
    return;
  }

  if (!interaction.isChatInputCommand()) {
    return;
  }

  const user = getUser(interaction.user.id);
  const language = resolveLanguage(interaction, user);

  try {
    if (await isRateLimited(interaction, language)) {
      return;
    }

    addUsageEvent({
      commandName: interaction.commandName,
      guildId: interaction.guild?.id || null,
      userId: interaction.user.id
    });

    logger.info("command_used", {
      commandName: interaction.commandName,
      guildId: interaction.guild?.id || null,
      userId: interaction.user.id
    });

    if (interaction.commandName === "help") {
      await handleHelp(interaction, language);
    } else if (interaction.commandName === "language") {
      await handleLanguage(interaction);
    } else if (interaction.commandName === "plans") {
      await handlePlans(interaction, language);
    } else if (interaction.commandName === "myplan") {
      await handleMyPlan(interaction, language, user);
    } else if (interaction.commandName === "upgrade") {
      await handleUpgrade(interaction, language);
    } else if (interaction.commandName === "verify") {
      await handleVerify(interaction, language);
    } else if (interaction.commandName === "verification") {
      await handleVerification(interaction, language);
    } else if (interaction.commandName === "data") {
      await handleData(interaction, language);
    } else if (interaction.commandName === "feature") {
      await handleFeature(interaction, language, user);
    } else if (interaction.commandName === "subscription") {
      await handleSubscription(interaction, language);
    } else if (interaction.commandName === "membership") {
      await handleMembership(interaction, language, user);
    } else if (interaction.commandName === "dashboard") {
      await handleDashboard(interaction, language);
    } else if (interaction.commandName === "ping") {
      await handlePing(interaction, language);
    } else if (interaction.commandName === "botinfo") {
      await handleBotInfo(interaction, language);
    } else if (interaction.commandName === "serverinfo") {
      await handleServerInfo(interaction, language, user);
    } else if (interaction.commandName === "userinfo") {
      await handleUserInfo(interaction, language);
    } else if (interaction.commandName === "avatar") {
      await handleAvatar(interaction, language);
    } else if (interaction.commandName === "choose") {
      await handleChoose(interaction, language);
    } else if (interaction.commandName === "poll") {
      await handlePoll(interaction, language, user);
    } else if (interaction.commandName === "announce") {
      await handleAnnounce(interaction, language);
    } else if (interaction.commandName === "fun") {
      await handleFun(interaction, language, user);
    } else if (interaction.commandName === "game") {
      await handleGame(interaction, language, user);
    } else if (interaction.commandName === "rank") {
      await handleRank(interaction, language, user);
    } else if (interaction.commandName === "leaderboard") {
      await handleLeaderboard(interaction, language, user);
    } else if (interaction.commandName === "daily") {
      await handleDaily(interaction, language, user);
    } else if (interaction.commandName === "profile") {
      await handleProfile(interaction, language, user);
    } else if (interaction.commandName === "music") {
      await handleMusic(interaction, language, user);
    } else if (interaction.commandName === "note") {
      await handleNote(interaction, language, user);
    } else if (interaction.commandName === "remind") {
      await handleRemind(interaction, language, user);
    } else if (interaction.commandName === "mod") {
      await handleMod(interaction, language, user);
    } else if (interaction.commandName === "ticket") {
      await handleTicket(interaction, language, user);
    } else if (interaction.commandName === "welcome") {
      await handleWelcome(interaction, language, user);
    } else if (interaction.commandName === "giveaway") {
      await handleGiveaway(interaction, language, user);
    } else if (interaction.commandName === "audit") {
      await handleAudit(interaction, language);
    } else if (interaction.commandName === "admin-set-plan") {
      await handleAdminSetPlan(interaction, language);
    } else if (interaction.commandName === "admin-set-server-plan") {
      await handleAdminSetServerPlan(interaction, language);
    } else {
      await reply(
        interaction,
        softMessage(language, "noticeTitle", t(language, "unknownCommand"), COLORS.honey)
      );
    }
  } catch (error) {
    console.error(error);
    await reply(
      interaction,
      softMessage(
        language,
        "noticeTitle",
        "Something went wrong while handling that command.",
        COLORS.softRed
      )
    );
  }
});

client.on("messageCreate", async (message) => {
  try {
    if (message.author.bot || !client.user) {
      return;
    }

    const user = getUser(message.author.id);
    const language = normalizeLanguage(user.language || detectLanguage(message.content));
    const guildSettings = message.guild ? getGuild(message.guild.id) : null;

    if (guildSettings && await moderateMessage(message, guildSettings, language)) {
      return;
    }

    if (
      message.guild &&
      (message.content.trim().length >= 3 || message.attachments.size > 0)
    ) {
      if (guildSettings.modules.leveling !== false) {
        const access = effectiveAccessForUser(user, guildSettings);
        const plan = access.plan;
        const baseXp = 8 + Math.floor(Math.random() * 8);
        const result = addExperience(
          message.guild.id,
          message.author.id,
          Math.round(baseXp * multiplierForPlan(plan, access.membershipPoints)),
          {
            cooldownMs: guildSettings.leveling.xpCooldownSeconds * 1000,
            message: true
          }
        );

        if (result.leveledUp) {
          if (guildSettings.leveling.announceLevelUps) {
            const card = await renderRankCard({
              avatarUrl: message.author.displayAvatarURL({ extension: "png", size: 256 }),
              displayName:
                message.member?.displayName ||
                message.author.globalName ||
                message.author.username,
              membershipLevel: membershipLevelFromPoints(access.membershipPoints).level,
              plan,
              profile: result.profile,
              rank: getUserRank(message.guild.id, message.author.id)
            });
            await message.channel.send({
              content: t(language, "levelUpMessage", {
                level: result.level,
                user: message.author.toString()
              }),
              files: [
                new AttachmentBuilder(card, {
                  name: `tuantuan-level-${message.author.id}.png`
                })
              ],
              allowedMentions: { users: [message.author.id] }
            });
          }
          await runGuildAutomations(message.guild, "level_reached", {
            level: result.level,
            member: message.member,
            previousLevel: result.previousLevel
          });
        }
      }
    }

    const mentioned = message.mentions.users.has(client.user.id);

    if (!mentioned) {
      return;
    }

    await message.reply({
      embeds: [
        softEmbed(language, "helpTitle", t(language, "mentionReply"), COLORS.blush)
      ]
    });
  } catch (error) {
    logger.warn("message_event_failed", {
      channelId: message.channelId,
      error: error.message,
      guildId: message.guild?.id || null
    });
  }
});

function closeServer(server) {
  if (!server?.listening) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      server.closeAllConnections?.();
      resolve();
    }, 5000);

    server.close(() => {
      clearTimeout(timeout);
      resolve();
    });
    server.closeIdleConnections?.();
  });
}

async function shutdown(reason, exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  logger.info("shutdown_started", { reason });

  for (const timer of scheduledTimers) {
    clearTimeout(timer);
  }
  scheduledTimers.clear();
  reminderTimers.clear();

  if (loginRetryTimer) {
    clearTimeout(loginRetryTimer);
    loginRetryTimer = null;
  }

  for (const guildId of [...musicStates.keys()]) {
    destroyMusicState(guildId);
  }

  client.destroy();
  await closeServer(healthServer);
  logger.info("shutdown_complete", { reason });
  process.exit(exitCode);
}

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("unhandledRejection", (error) => {
  logger.error("unhandled_rejection", {
    error: error instanceof Error ? error.stack : String(error)
  });
  void shutdown("unhandledRejection", 1);
});

process.on("uncaughtException", (error) => {
  logger.error("uncaught_exception", { error: error.stack || error.message });
  void shutdown("uncaughtException", 1);
});

healthServer = startHealthServer();

async function loginWithRetry(attempt = 1) {
  if (shuttingDown || client.isReady()) {
    return;
  }

  try {
    await client.login(token);
  } catch (error) {
    if (shuttingDown || client.isReady()) {
      return;
    }

    const invalidToken =
      error.code === "TokenInvalid" || /invalid token|tokeninvalid/i.test(error.message);

      if (invalidToken) {
        logger.error("discord_login_failed", { error: error.message, fatal: true });
        await shutdown("discordTokenInvalid", 1);
        return;
      }

      client.destroy();
      const retryInMs = Math.min(60000, 5000 * 2 ** Math.min(4, attempt - 1));
    logger.warn("discord_login_retry_scheduled", {
      attempt,
      error: error.message,
      retryInMs
    });
    loginRetryTimer = setTimeout(() => {
      loginRetryTimer = null;
      void loginWithRetry(attempt + 1);
    }, retryInMs);
  }
}

void loginWithRetry();
