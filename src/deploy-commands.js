require("dotenv").config();

const { REST, Routes } = require("discord.js");
const { commandDefinitions } = require("./commands");
const { readConfig } = require("./config");

const config = readConfig();

const rest = new REST({ version: "10" }).setToken(config.token);
const body = commandDefinitions.map((command) => command.toJSON());

async function deploy() {
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);

  await rest.put(route, { body });

  console.log(
    config.guildId
      ? `Registered ${body.length} guild commands.`
      : `Registered ${body.length} global commands.`
  );
}

deploy().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
