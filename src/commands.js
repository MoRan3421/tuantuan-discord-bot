const {
  ChannelType,
  PermissionFlagsBits,
  SlashCommandBuilder
} = require("discord.js");
const { SUPPORTED_LANGUAGES } = require("./i18n");
const { TIERS } = require("./plans");

const languageChoices = SUPPORTED_LANGUAGES.map((language) => ({
  name: language.name,
  value: language.code
}));

const tierChoices = Object.keys(TIERS).map((tier) => ({
  name: tier,
  value: tier
}));

const verifiableTierChoices = ["student", "enterprise"].map((tier) => ({
  name: tier,
  value: tier
}));

const verificationStatusChoices = ["none", "pending", "verified"].map((status) => ({
  name: status,
  value: status
}));

function addLanguageOption(command) {
  return command.addStringOption((option) =>
    option
      .setName("language")
      .setDescription("Reply language")
      .setRequired(false)
      .addChoices(...languageChoices)
  );
}

const commandDefinitions = [
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("help")
      .setDescription("Open Tuantuan Panda's gentle command menu")
  ),
  new SlashCommandBuilder()
    .setName("language")
    .setDescription("Choose the language Tuantuan Panda should use")
    .addStringOption((option) =>
      option
        .setName("language")
        .setDescription("Your preferred reply language")
        .setRequired(true)
        .addChoices(...languageChoices)
    ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("plans")
      .setDescription("View all cute access versions")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("myplan")
      .setDescription("Check your current version")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("upgrade")
      .setDescription("Request or change a Tuantuan Panda version")
      .addStringOption((option) =>
        option
          .setName("tier")
          .setDescription("The version you want")
          .setRequired(true)
          .addChoices(...tierChoices)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("verify")
      .setDescription("Redeem an owner-issued Student or Enterprise code")
      .addStringOption((option) =>
        option
          .setName("tier")
          .setDescription("Version to verify")
          .setRequired(true)
          .addChoices(...verifiableTierChoices)
      )
      .addStringOption((option) =>
        option
          .setName("code")
          .setDescription("Your verification code")
          .setRequired(true)
      )
  ),
  new SlashCommandBuilder()
    .setName("verification")
    .setDescription("Student and Enterprise verification requests")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("apply")
        .setDescription("Submit a Student or Enterprise application")
        .addStringOption((option) =>
          option
            .setName("tier")
            .setDescription("Access tier to request")
            .setRequired(true)
            .addChoices(...verifiableTierChoices)
        )
        .addStringOption((option) =>
          option
            .setName("reference")
            .setDescription("Institution, organization, or contact reference")
            .setMinLength(3)
            .setMaxLength(500)
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("status")
        .setDescription("Check your latest verification request")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("inspect")
        .setDescription("Commercial admin: inspect a request")
        .addStringOption((option) =>
          option
            .setName("request_id")
            .setDescription("Verification request ID")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("review")
        .setDescription("Commercial admin: approve or reject a request")
        .addStringOption((option) =>
          option
            .setName("request_id")
            .setDescription("Verification request ID")
            .setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName("decision")
            .setDescription("Review decision")
            .setRequired(true)
            .addChoices(
              { name: "approve", value: "approved" },
              { name: "reject", value: "rejected" }
            )
        )
        .addStringOption((option) =>
          option
            .setName("note")
            .setDescription("Optional review note")
            .setMaxLength(500)
            .setRequired(false)
        )
    ),
  new SlashCommandBuilder()
    .setName("data")
    .setDescription("Export or delete your Tuantuan Panda data")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("export")
        .setDescription("Download a private JSON export of your stored data")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("delete")
        .setDescription("Permanently delete your stored user data")
        .addStringOption((option) =>
          option
            .setName("confirmation")
            .setDescription("Type DELETE to confirm permanent deletion")
            .setRequired(true)
        )
    ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("feature")
      .setDescription("See whether your version unlocks a feature")
      .addStringOption((option) =>
        option
          .setName("name")
          .setDescription("Feature to check")
          .setRequired(true)
          .setAutocomplete(true)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("subscription")
      .setDescription("Show this server's Tuantuan Panda subscription")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("membership")
      .setDescription("View plan level, progress, bonuses, and the next reward")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("dashboard")
      .setDescription("Open the Tuantuan Panda server control center")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("ping")
      .setDescription("Check Tuantuan Panda's response speed")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("botinfo")
      .setDescription("Show Tuantuan Panda's uptime and details")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("serverinfo")
      .setDescription("Show a pretty server information card")
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("userinfo")
      .setDescription("Show a gentle user information card")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("User to view")
          .setRequired(false)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("avatar")
      .setDescription("Show a user's avatar in a clean card")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("User whose avatar should be shown")
          .setRequired(false)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("choose")
      .setDescription("Let Tuantuan Panda choose one option")
      .addStringOption((option) =>
        option
          .setName("options")
          .setDescription("Comma-separated options")
          .setRequired(true)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("poll")
      .setDescription("Create a soft and tidy poll")
      .addStringOption((option) =>
        option
          .setName("question")
          .setDescription("Poll question")
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName("option1")
          .setDescription("First option")
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName("option2")
          .setDescription("Second option")
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName("option3")
          .setDescription("Third option")
          .setRequired(false)
      )
      .addStringOption((option) =>
        option
          .setName("option4")
          .setDescription("Fourth option")
          .setRequired(false)
      )
      .addStringOption((option) =>
        option
          .setName("option5")
          .setDescription("Fifth option")
          .setRequired(false)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("announce")
      .setDescription("Admin: send a gentle announcement card")
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addStringOption((option) =>
        option
          .setName("message")
          .setDescription("Announcement text")
          .setRequired(true)
      )
  ),
  new SlashCommandBuilder()
    .setName("fun")
    .setDescription("Cute fun tools from Tuantuan Panda")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("coinflip")
        .setDescription("Flip a soft little coin")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("roll")
        .setDescription("Roll dice")
        .addIntegerOption((option) =>
          option
            .setName("sides")
            .setDescription("Number of sides")
            .setMinValue(2)
            .setMaxValue(1000)
            .setRequired(false)
        )
        .addIntegerOption((option) =>
          option
            .setName("count")
            .setDescription("Number of dice")
            .setMinValue(1)
            .setMaxValue(10)
            .setRequired(false)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("8ball")
        .setDescription("Ask Tuantuan Panda a tiny question")
        .addStringOption((option) =>
          option
            .setName("question")
            .setDescription("Your question")
            .setRequired(true)
        )
    ),
  new SlashCommandBuilder()
    .setName("game")
    .setDescription("Mini games for your server")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("rps")
        .setDescription("Play rock paper scissors")
        .addStringOption((option) =>
          option
            .setName("choice")
            .setDescription("Your choice")
            .setRequired(true)
            .addChoices(
              { name: "rock", value: "rock" },
              { name: "paper", value: "paper" },
              { name: "scissors", value: "scissors" }
            )
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("number")
        .setDescription("Guess a number from 1 to 10")
        .addIntegerOption((option) =>
          option
            .setName("guess")
            .setDescription("Your guess")
            .setMinValue(1)
            .setMaxValue(10)
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("card")
        .setDescription("Draw a random playing card")
    ),
  new SlashCommandBuilder()
    .setName("rank")
    .setDescription("Generate a beautiful level card")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Member whose rank card should be generated")
        .setRequired(false)
    ),
  new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Basic+: show the server level leaderboard")
    .addIntegerOption((option) =>
      option
        .setName("limit")
        .setDescription("Number of members to show")
        .setMinValue(5)
        .setMaxValue(20)
        .setRequired(false)
    ),
  new SlashCommandBuilder()
    .setName("daily")
    .setDescription("Claim daily XP and build a gentle streak"),
  new SlashCommandBuilder()
    .setName("profile")
    .setDescription("Premium profile card customization")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("view")
        .setDescription("Generate a member profile card")
        .addUserOption((option) =>
          option
            .setName("user")
            .setDescription("Member whose profile should be generated")
            .setRequired(false)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("bio")
        .setDescription("Premium: set the short text on your card")
        .addStringOption((option) =>
          option
            .setName("text")
            .setDescription("Up to 58 characters")
            .setMinLength(1)
            .setMaxLength(58)
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("color")
        .setDescription("Premium: set a custom card accent color")
        .addStringOption((option) =>
          option
            .setName("hex")
            .setDescription("Six-digit color such as #f3a9b8")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("theme")
        .setDescription("Premium: choose a card atmosphere")
        .addStringOption((option) =>
          option
            .setName("style")
            .setDescription("Profile card theme")
            .setRequired(true)
            .addChoices(
              { name: "Panda garden", value: "garden" },
              { name: "Mint morning", value: "mint" },
              { name: "Blush festival", value: "blush" },
              { name: "Midnight stars", value: "midnight" },
              { name: "Golden enterprise", value: "gold" }
            )
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("reset")
        .setDescription("Reset your profile card customization")
    ),
  new SlashCommandBuilder()
    .setName("music")
    .setDescription("Premium music player")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("play")
        .setDescription("Play or queue a song")
        .addStringOption((option) =>
          option
            .setName("query")
            .setDescription("YouTube or SoundCloud URL/search")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("queue")
        .setDescription("Show the music queue")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("nowplaying")
        .setDescription("Show the current song")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("skip")
        .setDescription("Skip the current song")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("pause")
        .setDescription("Pause playback")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("resume")
        .setDescription("Resume playback")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("stop")
        .setDescription("Stop playback and clear queue")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("leave")
        .setDescription("Leave the voice channel")
    ),
  new SlashCommandBuilder()
    .setName("note")
    .setDescription("Personal notes")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("add")
        .setDescription("Save a private note")
        .addStringOption((option) =>
          option
            .setName("text")
            .setDescription("Note text")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("list")
        .setDescription("List your private notes")
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("delete")
        .setDescription("Delete one note")
        .addIntegerOption((option) =>
          option
            .setName("number")
            .setDescription("Note number from /note list")
            .setMinValue(1)
            .setRequired(true)
        )
    ),
  new SlashCommandBuilder()
    .setName("remind")
    .setDescription("Gentle reminders")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("create")
        .setDescription("Create a reminder")
        .addIntegerOption((option) =>
          option
            .setName("minutes")
            .setDescription("Minutes from now")
            .setMinValue(1)
            .setMaxValue(10080)
            .setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName("message")
            .setDescription("Reminder message")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("list")
        .setDescription("List your active reminders")
    ),
  new SlashCommandBuilder()
    .setName("mod")
    .setDescription("Premium moderation tools")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("clear")
        .setDescription("Delete recent messages")
        .addIntegerOption((option) =>
          option
            .setName("amount")
            .setDescription("1 to 100 messages")
            .setMinValue(1)
            .setMaxValue(100)
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("warn")
        .setDescription("Warn a user")
        .addUserOption((option) =>
          option
            .setName("user")
            .setDescription("User to warn")
            .setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName("reason")
            .setDescription("Warning reason")
            .setRequired(false)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("warnings")
        .setDescription("Show user warnings")
        .addUserOption((option) =>
          option
            .setName("user")
            .setDescription("User to inspect")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("clearwarnings")
        .setDescription("Clear user warnings")
        .addUserOption((option) =>
          option
            .setName("user")
            .setDescription("User to clear")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("timeout")
        .setDescription("Timeout a user")
        .addUserOption((option) =>
          option
            .setName("user")
            .setDescription("User to timeout")
            .setRequired(true)
        )
        .addIntegerOption((option) =>
          option
            .setName("minutes")
            .setDescription("Timeout minutes")
            .setMinValue(1)
            .setMaxValue(10080)
            .setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName("reason")
            .setDescription("Timeout reason")
            .setRequired(false)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("slowmode")
        .setDescription("Set channel slowmode")
        .addIntegerOption((option) =>
          option
            .setName("seconds")
            .setDescription("0 to 21600 seconds")
            .setMinValue(0)
            .setMaxValue(21600)
            .setRequired(true)
        )
    ),
  new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Premium support tickets")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("create")
        .setDescription("Create a private support ticket")
        .addStringOption((option) =>
          option
            .setName("topic")
            .setDescription("Ticket topic")
            .setRequired(false)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("close")
        .setDescription("Close this ticket")
    ),
  new SlashCommandBuilder()
    .setName("welcome")
    .setDescription("Premium welcome message tools")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("set")
        .setDescription("Set the welcome channel and message")
        .addChannelOption((option) =>
          option
            .setName("channel")
            .setDescription("Welcome channel")
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)
        )
        .addStringOption((option) =>
          option
            .setName("message")
            .setDescription("Use {user} and {server}")
            .setRequired(true)
        )
    )
    .addSubcommand((subcommand) =>
      subcommand
        .setName("test")
        .setDescription("Preview the welcome message")
    ),
  new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("Premium giveaways")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("start")
        .setDescription("Start a reaction giveaway")
        .addStringOption((option) =>
          option
            .setName("prize")
            .setDescription("Prize")
            .setRequired(true)
        )
        .addIntegerOption((option) =>
          option
            .setName("minutes")
            .setDescription("Duration in minutes")
            .setMinValue(1)
            .setMaxValue(10080)
            .setRequired(true)
        )
        .addIntegerOption((option) =>
          option
            .setName("winners")
            .setDescription("Number of winners")
            .setMinValue(1)
            .setMaxValue(10)
            .setRequired(false)
        )
    ),
  new SlashCommandBuilder()
    .setName("audit")
    .setDescription("Admin: view recent audit events")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((subcommand) =>
      subcommand
        .setName("recent")
        .setDescription("Show recent server audit events")
        .addIntegerOption((option) =>
          option
            .setName("limit")
            .setDescription("Number of events")
            .setMinValue(1)
            .setMaxValue(20)
            .setRequired(false)
        )
    ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("admin-set-plan")
      .setDescription("Admin: set a user's Tuantuan Panda version")
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("User to update")
          .setRequired(true)
      )
      .addStringOption((option) =>
        option
          .setName("tier")
          .setDescription("Version to assign")
          .setRequired(true)
          .addChoices(...tierChoices)
      )
      .addStringOption((option) =>
        option
          .setName("verification")
          .setDescription("Verification status")
          .setRequired(false)
          .addChoices(...verificationStatusChoices)
      )
      .addIntegerOption((option) =>
        option
          .setName("membership_level")
          .setDescription("Paid membership level from 1 to 5")
          .setMinValue(1)
          .setMaxValue(5)
          .setRequired(false)
      )
  ),
  addLanguageOption(
    new SlashCommandBuilder()
      .setName("admin-set-server-plan")
      .setDescription("Admin: set this server's commercial subscription")
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addStringOption((option) =>
        option
          .setName("tier")
          .setDescription("Server version to assign")
          .setRequired(true)
          .addChoices(...tierChoices)
      )
      .addStringOption((option) =>
        option
          .setName("status")
          .setDescription("Subscription status")
          .setRequired(false)
          .addChoices(
            { name: "active", value: "active" },
            { name: "trialing", value: "trialing" },
            { name: "paused", value: "paused" },
            { name: "past due", value: "past_due" },
            { name: "canceled", value: "canceled" },
            { name: "expired", value: "expired" }
          )
      )
      .addIntegerOption((option) =>
        option
          .setName("days")
          .setDescription("Optional number of days before access expires")
          .setMinValue(1)
          .setMaxValue(3650)
          .setRequired(false)
      )
      .addIntegerOption((option) =>
        option
          .setName("membership_level")
          .setDescription("Subscription membership level from 1 to 5")
          .setMinValue(1)
          .setMaxValue(5)
          .setRequired(false)
      )
  )
];

module.exports = {
  commandDefinitions
};
