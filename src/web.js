require("dotenv").config();

const { readConfig } = require("./config");
const { startSiteServer } = require("./site-server");

const config = readConfig({ requireToken: false });

startSiteServer({
  clientId: config.clientId,
  discordClientSecret: config.discordClientSecret,
  exitOnListenError: true,
  port: config.port,
  publicBaseUrl: config.publicBaseUrl,
  getStatus: () => ({
    ok: true,
    mode: "website-only",
    uptime: Math.round(process.uptime())
  })
});
