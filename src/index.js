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
const pollEmojis = ["1ï¸âƒ£", "2ï¸âƒ£", "3ï¸âƒ£", "4ï¸âƒ£", "5ï¸âƒ£"];
const giveawayEmoji = "ðŸŽ";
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
      context.level >= automation.trigger.levÛ]·îÚ$z{-®éÜj×&W'6†—ö–çG4f÷$ÆWfVÂ†ÖVÖ&W'6†—ÆWfVÂ¢¢W†—7F–æuW6W"æÖVÖ&W'6†—ö–çG2À¢Æã¢F–W$æÖRÀ¢&WVW7FVEÆã¢çVÆÂÀ¢fW&–f–6F–öå7FGW0¢Ò“° ¢FDVF—DWfVçB‡°¢7F÷$–C¢–çFW&7F–öâçW6W"æ–BÀ¢wV–ÆD–C¢–çFW&7F–öâæwV–ÆCòæ–BÇÂ&vÆö&Â"À¢7VÖÖ'“¢6WBW6W"G·F&vWEW6W"æ–GÒFòG·F–W$æÖWÒ‚G·fW&–f–6F–öå7FGW7Ò–À¢G—S¢'W6W%÷Æå÷WFFVB ¢Ò“° ¢v—B&WÇ’€¢–çFW&7F–öâÀ¢6ögDÖW76vR€¢ÆæwVvRÀ¢'7V66W75F—FÆR"À¢B†ÆæwVvRÂ&FÖ–åÆåWFFVB"Â°¢W6W#¢F&vWEW6W"çFõ7G&–ær‚’À¢Æã¢ÆäæÖR†ÆæwVvRÂF–W$æÖR’À¢7FGW3¢7FGW4æÖR†ÆæwVvRÂfW&–f–6F–öå7FGW2¢Ò’À¢4ôÄõ%2æÖ–ç@¢¢“°§Ð ¦7–æ2gVæ7F–öâ†æFÆTFÖ–å6WE6W'fW%Æâ†–çFW&7F–öâÂÆæwVvR’°¢–b‚–çFW&7F–öâæwV–ÆB’°¢v—B&WÇ’€¢–çFW&7F–öâÀ¢6ögDÖW76vR†ÆæwVvRÂ&æ÷F–6UF—FÆR"ÂB†ÆæwVvRÂ&æôwV–ÆB"’Â4ôÄõ%2æ†öæW’¢“°¢&WGW&ã°¢Ð ¢–b‚—46öÖÖW&6–ÄFÖ–â†–çFW&7F–öâ’’°¢v—B&WÇ’€¢–çFW&7F–öâÀ¢6ögDÖW76vR€¢ÆæwVvRÀ¢&Æö6¶VEF—FÆR"À¢B†ÆæwVvRÂ&6öÖÖW&6–ÄFÖ–äöæÇ’"’À¢4ôÄõ%2ç6ögE&V@¢¢“°¢&WGW&ã°¢Ð ¢6öç7BF–W$æÖRÒæ÷&ÖÆ—¦UF–W"†–çFW&7F–öâæ÷F–öç2ævWE7G&–ær‚'F–W""’“°¢6öç7B7FGW2Ò–çFW&7F–öâæ÷F–öç2ævWE7G&–ær‚'7FGW2"’ÇÂ&7F—fR#°¢6öç7BF—2Ò–çFW&7F–öâæ÷F–öç2ævWD–çFVvW"‚&F—2"“°¢6öç7BÖVÖ&W'6†—ÆWfVÂÒ–çFW&7F–öâæ÷F–öç2ævWD–çFVvW"‚&ÖVÖ&W'6†—öÆWfVÂ"“°¢6öç7BÆäW‡—&W4BÒF—0¢òæWrFFR„FFRææ÷r‚’²F—2¢#B¢c¢c¢’çFô•4õ7G&–ær‚¢¢çVÆÃ° ¢6WDwV–ÆEÆâ†–çFW&7F–öâæwV–ÆBæ–BÂ°¢ÖVÖ&W'6†—ö–çG3¢ÖVÖ&W'6†—ÆWfVÀ¢òÖVÖ&W'6†—ö–çG4f÷$ÆWfVÂ†ÖVÖ&W'6†—ÆWfVÂ¢¢VæFVf–æVBÀ¢Æã¢F–W$æÖRÀ¢ÆäW‡—&W4BÀ¢Æå6÷W&6S¢&ÖçVÂ"À¢Æå7FGW3¢7FGW0¢Ò“° ¢FDVF—DWfVçB‡°¢7F÷$–C¢–çFW&7F–öâçW6W"æ–BÀ¢wV–ÆD–C¢–çFW&7F–öâæwV–ÆBæ–BÀ¢7VÖÖ'“¢6WB6W'fW"ÆâFòG·F–W$æÖWÒ‚G·7FGW7Ò’G¶F—2òf÷"G¶F—7ÒF’‡2–¢"'ÖÀ¢G—S¢'6W'fW%÷Æå÷WFFVB ¢Ò“° ¢v—B&WÇ’€¢–çFW&7F–öâÀ¢6ögDÖW76vR€¢ÆæwVvRÀ¢'7V'67&—F–öåF—FÆR"À¢B†ÆæwVvRÂ'6W'fW%ÆåWFFVB"Â°¢Æã¢ÆäæÖR†ÆæwVvRÂF–W$æÖR’À¢7FGW0¢Ò’À¢4ôÄõ%2æÖ–ç@¢¢“°§Ð ¦6Æ–VçBæöæ6R„WfVçG2ä6Æ–VçE&VG’Â7–æ2‚’Óâ°¢–b‡6‡WGF–ætF÷vâ’°¢6Æ–VçBæFW7G&÷’‚“°¢&WGW&ã°¢Ð ¢v—B6Æ–VçBæÆ–6F–öâæfWF6‚‚’æ6F6‚‚†W'&÷"’Óâ°¢ÆövvW"çv&â‚&Æ–6F–öåö÷væW%öfWF6…öf–ÆVB"Â²W'&÷#¢W'&÷"æÖW76vRÒ“°¢Ò“° ¢–b‡6‡WGF–ætF÷vâÇÂ6Æ–VçBæ—5&VG’‚’’°¢6Æ–VçBæFW7G&÷’‚“°¢&WGW&ã°¢Ð ¢–b†Æöv–å&WG'•F–ÖW"’°¢6ÆV%F–ÖV÷WB†Æöv–å&WG'•F–ÖW"“°¢Æöv–å&WG'•F–ÖW"ÒçVÆÃ°¢Ð ¢6Æ–VçBçW6W"ç6WE&W6Væ6R‡°¢7FGW3¢&öæÆ–æR"À¢7F—f—F–W3¢°¢°¢æÖS¢.Yº.Yº.xh®xÊ¾kŠžiùN™š®KËNZJ~ZëbÂö†VÇ"À¢G—S¢7F—f—G•G—RäÆ—7FVæ–æp¢Ð¢Ð¢Ò“°¢f÷"†6öç7B&VÖ–æFW"öbÆ—7DÆÅ&VÖ–æFW'2‚’’°¢66†VGVÆU&VÖ–æFW"‡&VÖ–æFW"“°¢Ð¢ÆövvW"æ–æfò‚&&÷E÷&VG’"Â°¢6öÖÖæG3¢6öÖÖæDFVf–æ—F–öç2æÆVæwF‚À¢Fs¢6Æ–VçBçW6W"çFp¢Ò“°§Ò“° ¦6Æ–VçBæöâ„WfVçG2äwV–ÆDÖVÖ&W$FBÂ7–æ2†ÖVÖ&W"’Óâ°¢G'’°¢6öç7BwV–ÆE6WGF–æw2ÒvWDwV–ÆB†ÖVÖ&W"æwV–ÆBæ–B“° ¢–b†v—B†æFÆTçF•&–DÖVÖ&W"†ÖVÖ&W"ÂwV–ÆE6WGF–æw2’’°¢&WGW&ã°¢Ð ¢v—B'VäwV–ÆDWFöÖF–öç2†ÖVÖ&W"æwV–ÆBÂ&ÖVÖ&W%ö¦ö–â"Â²ÖVÖ&W"Ò“° ¢–b†wV–ÆE6WGF–æw2æÖöGVÆW2çvVÆ6öÖRÓÓÒfÇ6R’°¢&WGW&ã°¢Ð ¢–b†wV–ÆE6WGF–æw2çvVÆ6öÖU&öÆT–B’°¢v—BÖVÖ&W"ç&öÆW2æFB†wV–ÆE6WGF–æw2çvVÆ6öÖU&öÆT–BÂ%GVçGVâæFvVÆ6öÖR&öÆR"¢æ6F6‚‚†W'&÷"’Óâ°¢ÆövvW"çv&â‚'vVÆ6öÖU÷&öÆUöf–ÆVB"Â°¢W'&÷#¢W'&÷"æÖW76vRÀ¢wV–ÆD–C¢ÖVÖ&W"æwV–ÆBæ–BÀ¢&öÆT–C¢wV–ÆE6WGF–æw2çvVÆ6öÖU&öÆT–@¢Ò“°¢Ò“°¢Ð ¢–b‚wV–ÆE6WGF–æw2çvVÆ6öÖT6†ææVÄ–B’°¢&WGW&ã°¢Ð ¢6öç7B6†ææVÂÒv—BÖVÖ&W"æwV–ÆBæ6†ææVÇ0¢æfWF6‚†wV–ÆE6WGF–æw2çvVÆ6öÖT6†ææVÄ–B¢æ6F6‚‚‚’ÓâçVÆÂ“° ¢–b‚6†ææVÃòæ—5FW‡D&6VB‚’’°¢&WGW&ã°¢Ð ¢6öç7BÆæwVvRÒæ÷&ÖÆ—¦TÆæwVvR†wV–ÆE6WGF–æw2æÆæwVvRÇÂFVfVÇDÆæwVvR“°¢6öç7BÖW76vRÒ&WÆ6UFV×ÆFR†wV–ÆE6WGF–æw2çvVÆ6öÖTÖW76vRÂÖVÖ&W"ÂÖVÖ&W"æwV–ÆB“° ¢v—B6†ææVÂç6VæB‡°¢VÖ&VG3¢·6ögDVÖ&VB†ÆæwVvRÂ'vVÆ6öÖUF—FÆR"ÂÖW76vRÂ4ôÄõ%2æ&ÇW6‚•Ð¢Ò“°¢Ò6F6‚†W'&÷"’°¢ÆövvW"çv&â‚'vVÆ6öÖUöÖW76vUöf–ÆVB"Â°¢W'&÷#¢W'&÷"æÖW76vRÀ¢wV–ÆD–C¢ÖVÖ&W"æwV–ÆBæ–@¢Ò“°¢Ð§Ò“° ¦6Æ–VçBæöâ‚&–çFW&7F–öä7&VFR"Â7–æ2†–çFW&7F–öâ’Óâ°¢–b†–çFW&7F–öâæ—4WFö6ö×ÆWFR‚’’°¢–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&fVGW&R"’°¢6öç7Bfö7W6VBÒ–çFW&7F–öâæ÷F–öç2ævWDfö7W6VB‚’çFôÆ÷vW$66R‚“°¢6öç7B6†ö–6W2Òö&¦V7Bæ¶W—2„dTEU$U2¢æf–ÇFW"‚†fVGW&R’ÓâfVGW&RçFôÆ÷vW$66R‚’æ–æ6ÇVFW2†fö7W6VB’¢ç6Æ–6RƒÂ#R¢æÖ‚†fVGW&R’Óâ‡²æÖS¢fVGW&RÂfÇVS¢fVGW&RÒ’“°¢v—B–çFW&7F–öâç&W7öæB†6†ö–6W2’æ6F6‚‚‚’ÓâçVÆÂ“°¢Ð¢&WGW&ã°¢Ð ¢–b‚–çFW&7F–öâæ—46†D–çWD6öÖÖæB‚’’°¢&WGW&ã°¢Ð ¢6öç7BW6W"ÒvWEW6W"†–çFW&7F–öâçW6W"æ–B“°¢6öç7BÆæwVvRÒ&W6öÇfTÆæwVvR†–çFW&7F–öâÂW6W"“° ¢G'’°¢–b†v—B—5&FTÆ–Ö—FVB†–çFW&7F–öâÂÆæwVvR’’°¢&WGW&ã°¢Ð ¢FEW6vTWfVçB‡°¢6öÖÖæDæÖS¢–çFW&7F–öâæ6öÖÖæDæÖRÀ¢wV–ÆD–C¢–çFW&7F–öâæwV–ÆCòæ–BÇÂçVÆÂÀ¢W6W$–C¢–çFW&7F–öâçW6W"æ–@¢Ò“° ¢ÆövvW"æ–æfò‚&6öÖÖæE÷W6VB"Â°¢6öÖÖæDæÖS¢–çFW&7F–öâæ6öÖÖæDæÖRÀ¢wV–ÆD–C¢–çFW&7F–öâæwV–ÆCòæ–BÇÂçVÆÂÀ¢W6W$–C¢–çFW&7F–öâçW6W"æ–@¢Ò“° ¢–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&†VÇ"’°¢v—B†æFÆT†VÇ†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&ÆæwVvR"’°¢v—B†æFÆTÆæwVvR†–çFW&7F–öâ“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'Æç2"’°¢v—B†æFÆUÆç2†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&×—Æâ"’°¢v—B†æFÆT×•Æâ†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'Ww&FR"’°¢v—B†æFÆUWw&FR†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'fW&–g’"’°¢v—B†æFÆUfW&–g’†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'fW&–f–6F–öâ"’°¢v—B†æFÆUfW&–f–6F–öâ†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&FF"’°¢v—B†æFÆTFF†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&fVGW&R"’°¢v—B†æFÆTfVGW&R†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'7V'67&—F–öâ"’°¢v—B†æFÆU7V'67&—F–öâ†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&ÖVÖ&W'6†—"’°¢v—B†æFÆTÖVÖ&W'6†—†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&F6†&ö&B"’°¢v—B†æFÆTF6†&ö&B†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'–ær"’°¢v—B†æFÆU–ær†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&&÷F–æfò"’°¢v—B†æFÆT&÷D–æfò†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'6W'fW&–æfò"’°¢v—B†æFÆU6W'fW$–æfò†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'W6W&–æfò"’°¢v—B†æFÆUW6W$–æfò†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&fF""’°¢v—B†æFÆTfF"†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&6†ö÷6R"’°¢v—B†æFÆT6†ö÷6R†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'öÆÂ"’°¢v—B†æFÆUöÆÂ†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&ææ÷Væ6R"’°¢v—B†æFÆTææ÷Væ6R†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&gVâ"’°¢v—B†æFÆTgVâ†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&vÖR"’°¢v—B†æFÆTvÖR†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'&æ²"’°¢v—B†æFÆU&æ²†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&ÆVFW&&ö&B"’°¢v—B†æFÆTÆVFW&&ö&B†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&F–Ç’"’°¢v—B†æFÆTF–Ç’†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'&öf–ÆR"’°¢v—B†æFÆU&öf–ÆR†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&×W6–2"’°¢v—B†æFÆT×W6–2†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&æ÷FR"’°¢v—B†æFÆTæ÷FR†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'&VÖ–æB"’°¢v—B†æFÆU&VÖ–æB†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&ÖöB"’°¢v—B†æFÆTÖöB†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'F–6¶WB"’°¢v—B†æFÆUF–6¶WB†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ'vVÆ6öÖR"’°¢v—B†æFÆUvVÆ6öÖR†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&v—fVv’"’°¢v—B†æFÆTv—fVv’†–çFW&7F–öâÂÆæwVvRÂW6W"“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&VF—B"’°¢v—B†æFÆTVF—B†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&FÖ–â×6WB×Æâ"’°¢v—B†æFÆTFÖ–å6WEÆâ†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R–b†–çFW&7F–öâæ6öÖÖæDæÖRÓÓÒ&FÖ–â×6WB×6W'fW"×Æâ"’°¢v—B†æFÆTFÖ–å6WE6W'fW%Æâ†–çFW&7F–öâÂÆæwVvR“°¢ÒVÇ6R°¢v—B&WÇ’€¢–çFW&7F–öâÀ¢6ögDÖW76vR†ÆæwVvRÂ&æ÷F–6UF—FÆR"ÂB†ÆæwVvRÂ'Væ¶æ÷vä6öÖÖæB"’Â4ôÄõ%2æ†öæW’¢“°¢Ð¢Ò6F6‚†W'&÷"’°¢6öç6öÆRæW'&÷"†W'&÷"“°¢v—B&WÇ’€¢–çFW&7F–öâÀ¢6ögDÖW76vR€¢ÆæwVvRÀ¢&æ÷F–6UF—FÆR"À¢%6öÖWF†–ærvVçBw&öærv†–ÆR†æFÆ–ærF†B6öÖÖæBâ"À¢4ôÄõ%2ç6ögE&V@¢¢“°¢Ð§Ò“° ¦6Æ–VçBæöâ‚&ÖW76vT7&VFR"Â7–æ2†ÖW76vR’Óâ°¢G'’°¢–b†ÖW76vRæWF†÷"æ&÷BÇÂ6Æ–VçBçW6W"’°¢&WGW&ã°¢Ð ¢6öç7BW6W"ÒvWEW6W"†ÖW76vRæWF†÷"æ–B“°¢6öç7BÆæwVvRÒæ÷&ÖÆ—¦TÆæwVvR‡W6W"æÆæwVvRÇÂFWFV7DÆæwVvR†ÖW76vRæ6öçFVçB’“°¢6öç7BwV–ÆE6WGF–æw2ÒÖW76vRæwV–ÆBòvWDwV–ÆB†ÖW76vRæwV–ÆBæ–B’¢çVÆÃ° ¢–b†wV–ÆE6WGF–æw2bbv—BÖöFW&FTÖW76vR†ÖW76vRÂwV–ÆE6WGF–æw2ÂÆæwVvR’’°¢&WGW&ã°¢Ð ¢–b€¢ÖW76vRæwV–ÆBb`¢†ÖW76vRæ6öçFVçBçG&–Ò‚’æÆVæwF‚ãÒ2ÇÂÖW76vRæGF6†ÖVçG2ç6—¦Râ¢’°¢–b†wV–ÆE6WGF–æw2æÖöGVÆW2æÆWfVÆ–ærÓÒfÇ6R’°¢6öç7B66W72ÒVffV7F—fT66W74f÷%W6W"‡W6W"ÂwV–ÆE6WGF–æw2“°¢6öç7BÆâÒ66W72çÆã°¢6öç7B&6U‡Ò‚²ÖF‚æfÆö÷"„ÖF‚ç&æFöÒ‚’¢‚“°¢6öç7B&W7VÇBÒFDW‡W&–Væ6R€¢ÖW76vRæwV–ÆBæ–BÀ¢ÖW76vRæWF†÷"æ–BÀ¢ÖF‚ç&÷VæB†&6U‡¢×VÇF—Æ–W$f÷%Æâ‡ÆâÂ66W72æÖVÖ&W'6†—ö–çG2’’À¢°¢6ööÆF÷vä×3¢wV–ÆE6WGF–æw2æÆWfVÆ–ærç‡6ööÆF÷vå6V6öæG2¢À¢ÖW76vS¢G'VP¢Ð¢“° ¢–b‡&W7VÇBæÆWfVÆVEW’°¢–b†wV–ÆE6WGF–æw2æÆWfVÆ–æræææ÷Væ6TÆWfVÅW2’°¢6öç7B6&BÒv—B&VæFW%&æ´6&B‡°¢fF%W&Ã¢ÖW76vRæWF†÷"æF—7Æ”fF%U$Â‡²W‡FVç6–öã¢'ær"Â6—¦S¢#SbÒ’À¢F—7Æ”æÖS ¢ÖW76vRæÖVÖ&W#òæF—7Æ”æÖRÇÀ¢ÖW76vRæWF†÷"ævÆö&ÄæÖRÇÀ¢ÖW76vRæWF†÷"çW6W&æÖRÀ¢ÖVÖ&W'6†—ÆWfVÃ¢ÖVÖ&W'6†—ÆWfVÄg&öÕö–çG2†66W72æÖVÖ&W'6†—ö–çG2’æÆWfVÂÀ¢ÆâÀ¢&öf–ÆS¢&W7VÇBç&öf–ÆRÀ¢&æ³¢vWEW6W%&æ²†ÖW76vRæwV–ÆBæ–BÂÖW76vRæWF†÷"æ–B¢Ò“°¢v—BÖW76vRæ6†ææVÂç6VæB‡°¢6öçFVçC¢B†ÆæwVvRÂ&ÆWfVÅWÖW76vR"Â°¢ÆWfVÃ¢&W7VÇBæÆWfVÂÀ¢W6W#¢ÖW76vRæWF†÷"çFõ7G&–ær‚¢Ò’À¢f–ÆW3¢°¢æWrGF6†ÖVçD'V–ÆFW"†6&BÂ°¢æÖS¢GVçGVâÖÆWfVÂÒG¶ÖW76vRæWF†÷"æ–GÒçæv ¢Ò¢ÒÀ¢ÆÆ÷vVDÖVçF–öç3¢²W6W'3¢¶ÖW76vRæWF†÷"æ–EÒÐ¢Ò“°¢Ð¢v—B'VäwV–ÆDWFöÖF–öç2†ÖW76vRæwV–ÆBÂ&ÆWfVÅ÷&V6†VB"Â°¢ÆWfVÃ¢&W7VÇBæÆWfVÂÀ¢ÖVÖ&W#¢ÖW76vRæÖVÖ&W"À¢&Wf–÷W4ÆWfVÃ¢&W7VÇBç&Wf–÷W4ÆWfVÀ¢Ò“°¢Ð¢Ð¢Ð ¢6öç7BÖVçF–öæVBÒÖW76vRæÖVçF–öç2çW6W'2æ†2†6Æ–VçBçW6W"æ–B“° ¢–b‚ÖVçF–öæVB’°¢&WGW&ã°¢Ð ¢v—BÖW76vRç&WÇ’‡°¢VÖ&VG3¢°¢6ögDVÖ&VB†ÆæwVvRÂ&†VÇF—FÆR"ÂB†ÆæwVvRÂ&ÖVçF–öå&WÇ’"’Â4ôÄõ%2æ&ÇW6‚¢Ð¢Ò“°¢Ò6F6‚†W'&÷"’°¢ÆövvW"çv&â‚&ÖW76vUöWfVçEöf–ÆVB"Â°¢6†ææVÄ–C¢ÖW76vRæ6†ææVÄ–BÀ¢W'&÷#¢W'&÷"æÖW76vRÀ¢wV–ÆD–C¢ÖW76vRæwV–ÆCòæ–BÇÂçVÆÀ¢Ò“°¢Ð§Ò“° ¦gVæ7F–öâ6Æ÷6U6W'fW"‡6W'fW"’°¢–b‚6W'fW#òæÆ—7FVæ–ær’°¢&WGW&â&öÖ—6Rç&W6öÇfR‚“°¢Ð ¢&WGW&âæWr&öÖ—6R‚‡&W6öÇfR’Óâ°¢6öç7BF–ÖV÷WBÒ6WEF–ÖV÷WB‚‚’Óâ°¢6W'fW"æ6Æ÷6TÆÄ6öææV7F–öç3òâ‚“°¢&W6öÇfR‚“°¢ÒÂS“° ¢6W'fW"æ6Æ÷6R‚‚’Óâ°¢6ÆV%F–ÖV÷WB‡F–ÖV÷WB“°¢&W6öÇfR‚“°¢Ò“°¢6W'fW"æ6Æ÷6T–FÆT6öææV7F–öç3òâ‚“°¢Ò“°§Ð ¦7–æ2gVæ7F–öâ6‡WFF÷vâ‡&V6öâÂW†—D6öFRÒ’°¢–b‡6‡WGF–ætF÷vâ’°¢&WGW&ã°¢Ð ¢6‡WGF–ætF÷vâÒG'VS°¢ÆövvW"æ–æfò‚'6‡WFF÷vå÷7F'FVB"Â²&V6öâÒ“° ¢f÷"†6öç7BF–ÖW"öb66†VGVÆVEF–ÖW'2’°¢6ÆV%F–ÖV÷WB‡F–ÖW"“°¢Ð¢66†VGVÆVEF–ÖW'2æ6ÆV"‚“°¢&VÖ–æFW%F–ÖW'2æ6ÆV"‚“° ¢–b†Æöv–å&WG'•F–ÖW"’°¢6ÆV%F–ÖV÷WB†Æöv–å&WG'•F–ÖW"“°¢Æöv–å&WG'•F–ÖW"ÒçVÆÃ°¢Ð ¢f÷"†6öç7BwV–ÆD–Böb²ââæ×W6–57FFW2æ¶W—2‚•Ò’°¢FW7G&÷”×W6–57FFR†wV–ÆD–B“°¢Ð ¢6Æ–VçBæFW7G&÷’‚“°¢v—B6Æ÷6U6W'fW"††VÇF…6W'fW"“°¢ÆövvW"æ–æfò‚'6‡WFF÷våö6ö×ÆWFR"Â²&V6öâÒ“°¢&ö6W72æW†—B†W†—D6öFR“°§Ð §&ö6W72æöæ6R‚%4”uDU$Ò"Â‚’Óâ°¢fö–B6‡WFF÷vâ‚%4”uDU$Ò"“°§Ò“° §&ö6W72æöæ6R‚%4”t”åB"Â‚’Óâ°¢fö–B6‡WFF÷vâ‚%4”t”åB"“°§Ò“° §&ö6W72æöâ‚'Væ†æFÆVE&V¦V7F–öâ"Â†W'&÷"’Óâ°¢ÆövvW"æW'&÷"‚'Væ†æFÆVE÷&V¦V7F–öâ"Â°¢W'&÷#¢W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"ç7F6²¢7G&–ær†W'&÷"¢Ò“°¢fö–B6‡WFF÷vâ‚'Væ†æFÆVE&V¦V7F–öâ"Â“°§Ò“° §&ö6W72æöâ‚'Væ6Vv‡DW†6WF–öâ"Â†W'&÷"’Óâ°¢ÆövvW"æW'&÷"‚'Væ6Vv‡EöW†6WF–öâ"Â²W'&÷#¢W'&÷"ç7F6²ÇÂW'&÷"æÖW76vRÒ“°¢fö–B6‡WFF÷vâ‚'Væ6Vv‡DW†6WF–öâ"Â“°§Ò“° ¦†VÇF…6W'fW"Ò7F'D†VÇF…6W'fW"‚“° ¦7–æ2gVæ7F–öâÆöv–åv—F…&WG'’†GFV×BÒ’°¢–b‡6‡WGF–ætF÷vâÇÂ6Æ–VçBæ—5&VG’‚’’°¢&WGW&ã°¢Ð ¢G'’°¢v—B6Æ–VçBæÆöv–â‡Fö¶Vâ“°¢Ò6F6‚†W'&÷"’°¢–b‡6‡WGF–ætF÷vâÇÂ6Æ–VçBæ—5&VG’‚’’°¢&WGW&ã°¢Ð ¢6öç7B–çfÆ–EFö¶VâÐ¢W'&÷"æ6öFRÓÓÒ%Fö¶Vä–çfÆ–B"ÇÂö–çfÆ–BFö¶VçÇFö¶Væ–çfÆ–Bö’çFW7B†W'&÷"æÖW76vR“° ¢–b†–çfÆ–EFö¶Vâ’°¢ÆövvW"æW'&÷"‚&F—66÷&EöÆöv–åöf–ÆVB"Â²W'&÷#¢W'&÷"æÖW76vRÂfFÃ¢G'VRÒ“°¢v—B6‡WFF÷vâ‚&F—66÷&EFö¶Vä–çfÆ–B"Â“°¢&WGW&ã°¢Ð ¢6Æ–VçBæFW7G&÷’‚“°¢6öç7B&WG'”–ä×2ÒÖF‚æÖ–âƒcÂS¢"¢¢ÖF‚æÖ–âƒBÂGFV×BÒ’“°¢ÆövvW"çv&â‚&F—66÷&EöÆöv–å÷&WG'•÷66†VGVÆVB"Â°¢GFV×BÀ¢W'&÷#¢W'&÷"æÖW76vRÀ¢&WG'”–ä×0¢Ò“°¢Æöv–å&WG'•F–ÖW"Ò6WEF–ÖV÷WB‚‚’Óâ°¢Æöv–å&WG'•F–ÖW"ÒçVÆÃ°¢fö–BÆöv–åv—F…&WG'’†GFV×B²“°¢ÒÂ&WG'”–ä×2“°¢Ð§Ð §fö–BÆöv–åv—F…&WG'’‚“°