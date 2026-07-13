require("dotenv").config();

const fs = require("fs");
const net = require("net");
const path = require("path");
const { commandDefinitions } = require("../src/commands");
const { isPlaceholderToken, readConfig } = require("../src/config");
const { stripeCheckoutPlans } = require("../src/stripe-billing");
const {
  isProcessRunning,
  managerPaths,
  readJson
} = require("../src/process-manager");

const root = path.join(__dirname, "..");
const requiredFiles = [
  "package.json",
  "src/index.js",
  "src/web.js",
  "src/site-server.js",
  "src/dashboard-auth.js",
  "src/dashboard-settings.js",
  "src/automations.js",
  "src/moderation.js",
  "src/process-manager.js",
  "src/stripe-billing.js",
  "src/commands.js",
  "src/config.js",
  "public/index.html",
  "public/portal.html",
  "public/assets/tuantuan-panda-hero.png",
  "scripts/supervisor.js",
  "scripts/manage.js"
];

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(port, "0.0.0.0");
  });
}

async function getRunningHealth(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/health`, {
      signal: AbortSignal.timeout(2000)
    });
    if (!response.ok) {
      return null;
    }

    const health = await response.json();
    return health?.ok === true && Number.isInteger(health.commands) ? health : null;
  } catch {
    return null;
  }
}

function print(status, message) {
  const icon = status === "ok" ? "[OK]" : status === "warn" ? "[WARN]" : "[FAIL]";
  console.log(`${icon} ${message}`);
}

async function main() {
  let hasFailure = false;
  const nodeMajor = Number(process.versions.node.split(".")[0]);

  if (nodeMajor >= 20) {
    print("ok", `Node.js ${process.versions.node}`);
  } else {
    hasFailure = true;
    print("fail", `Node.js 20+ is recommended. Current: ${process.versions.node}`);
  }

  for (const file of requiredFiles) {
    const exists = fs.existsSync(path.join(root, file));
    print(exists ? "ok" : "fail", file);
    hasFailure = hasFailure || !exists;
  }

  const webConfig = readConfig({ requireToken: false });
  print("ok", `CLIENT_ID=${webConfig.clientId}`);
  print("ok", `PORT=${webConfig.port}`);

  if (isPlaceholderToken(process.env.DISCORD_TOKEN)) {
    print("warn", "DISCORD_TOKEN is not ready. Website can start, Discord bot cannot.");
  } else {
    print("ok", "DISCORD_TOKEN is present.");
  }

  if (!process.env.BILLING_WEBHOOK_SECRET) {
    print("warn", "BILLING_WEBHOOK_SECRET is missing. Payment webhook will reject requests.");
  } else {
    print("ok", "BILLING_WEBHOOK_SECRET is present.");
  }

  const stripePlans = stripeCheckoutPlans(webConfig);
  if (stripePlans.length === 0) {
    print("warn", "Stripe Checkout is disabled until server secrets and recurring Price IDs are set.");
  } else {
    print("ok", `Stripe Checkout is configured for ${stripePlans.length} plan(s).`);
  }

  if (!webConfig.discordClientSecret || /your_|replace_|paste_/i.test(webConfig.discordClientSecret)) {
    print("warn", "DISCORD_CLIENT_SECRET is missing. Dashboard stays in safe preview mode.");
  } else {
    print("ok", "DISCORD_CLIENT_SECRET is present for OAuth dashboard login.");
  }

  const portFree = await checkPort(webConfig.port);
  const runningHealth = portFree ? null : await getRunningHealth(webConfig.port);
  if (portFree) {
    print("ok", `Port ${webConfig.port} is available.`);
  } else if (runningHealth) {
    print(
      "ok",
      `Port ${webConfig.port} is serving Tuantuan Panda (${runningHealth.ready ? "bot ready" : "bot connecting"}).`
    );
  } else {
    print("fail", `Port ${webConfig.port} is in use by another process.`);
    hasFailure = true;
  }

  const paths = managerPaths(root);
  const managedState = readJson(paths.stateFile);
  const supervisorRunning = isProcessRunning(managedState?.supervisorPid);
  const childRunning = isProcessRunning(managedState?.childPid);
  if (supervisorRunning && childRunning) {
    print(
      "ok",
      `Managed supervisor is running (PID ${managedState.supervisorPid}, child ${managedState.childPid}).`
    );
  } else {
    print("warn", "Managed supervisor is not running; use npm run managed:start.");
  }

  const startupFile = process.env.APPDATA
    ? path.join(
        process.env.APPDATA,
        "Microsoft",
        "Windows",
        "Start Menu",
        "Programs",
        "Startup",
        "Tuantuan Panda Bot.cmd"
      )
    : null;
  print(
    startupFile && fs.existsSync(startupFile) ? "ok" : "warn",
    startupFile && fs.existsSync(startupFile)
      ? "Windows login startup is installed."
      : "Windows login startup is not installed; use npm run managed:install."
  );

  const commands = commandDefinitions.map((command) => command.toJSON());
  print("ok", `${commands.length} slash commands can be generated.`);

  if (hasFailure) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
