require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const {
  healthCheck,
  isProcessRunning,
  managerPaths,
  readJson,
  startupCommand
} = require("../src/process-manager");

const ROOT = path.join(__dirname, "..");
const PATHS = managerPaths(ROOT);
const PORT = Number(process.env.PORT || 3000);
const STARTUP_FILE = path.join(
  process.env.APPDATA || "",
  "Microsoft",
  "Windows",
  "Start Menu",
  "Programs",
  "Startup",
  "Tuantuan Panda Bot.cmd"
);

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function currentState() {
  return readJson(PATHS.stateFile) || {
    childPid: null,
    status: "stopped",
    supervisorPid: null
  };
}

function liveState() {
  const state = currentState();
  return {
    ...state,
    childRunning: isProcessRunning(state.childPid),
    supervisorRunning: isProcessRunning(state.supervisorPid)
  };
}

async function status() {
  const state = liveState();
  const health = await healthCheck(PORT, 2000);
  const result = {
    ...state,
    health,
    startupInstalled: Boolean(STARTUP_FILE && fs.existsSync(STARTUP_FILE))
  };
  console.log(JSON.stringify(result, null, 2));
  return result;
}

async function start() {
  const state = liveState();
  if (state.supervisorRunning) {
    await status();
    return;
  }
  const existingHealth = await healthCheck(PORT, 1500);
  if (existingHealth) {
    throw new Error(`Port ${PORT} is already served by an unmanaged Tuantuan Panda process.`);
  }

  fs.mkdirSync(PATHS.logDir, { recursive: true });
  try {
    fs.unlinkSync(PATHS.stopFile);
  } catch {}
  const supervisor = spawn(process.execPath, [path.join("scripts", "supervisor.js")], {
    cwd: ROOT,
    detached: true,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: "ignore",
    windowsHide: true
  });
  supervisor.unref();

  for (let attempt = 0; attempt < 90; attempt += 1) {
    await delay(1000);
    const next = liveState();
    const health = await healthCheck(PORT, 1000);
    if (next.supervisorRunning && health?.ready) {
      await status();
      return;
    }
    if (!next.supervisorRunning && attempt > 5) {
      throw new Error("Tuantuan Panda supervisor exited during startup.");
    }
  }

  const next = liveState();
  if (next.supervisorRunning) {
    await status();
    return;
  }
  throw new Error("Tuantuan Panda supervisor did not start.");
}

async function stop() {
  const state = liveState();
  if (!state.supervisorRunning) {
    console.log(JSON.stringify({ ok: true, status: "already_stopped" }, null, 2));
    return;
  }
  fs.mkdirSync(PATHS.logDir, { recursive: true });
  fs.writeFileSync(PATHS.stopFile, `${new Date().toISOString()}\n`, "utf8");

  for (let attempt = 0; attempt < 25; attempt += 1) {
    await delay(1000);
    if (!isProcessRunning(state.supervisorPid)) {
      console.log(JSON.stringify({ ok: true, status: "stopped" }, null, 2));
      return;
    }
  }
  process.kill(state.supervisorPid, "SIGTERM");
  throw new Error("Supervisor needed a forced stop signal. Check managed status before restarting.");
}

function installStartup() {
  if (!process.env.APPDATA) {
    throw new Error("APPDATA is unavailable, so the Windows Startup folder could not be found.");
  }
  fs.mkdirSync(path.dirname(STARTUP_FILE), { recursive: true });
  fs.writeFileSync(STARTUP_FILE, startupCommand(process.execPath, ROOT), "utf8");
  console.log(JSON.stringify({ ok: true, startupFile: STARTUP_FILE }, null, 2));
}

function uninstallStartup() {
  if (fs.existsSync(STARTUP_FILE)) {
    fs.unlinkSync(STARTUP_FILE);
  }
  console.log(JSON.stringify({ ok: true, startupFile: STARTUP_FILE }, null, 2));
}

async function main() {
  const command = String(process.argv[2] || "status").toLowerCase();
  if (command === "start") await start();
  else if (command === "stop") await stop();
  else if (command === "restart") {
    await stop();
    await delay(1500);
    await start();
  } else if (command === "status") await status();
  else if (command === "install-startup") installStartup();
  else if (command === "uninstall-startup") uninstallStartup();
  else throw new Error("Use start, stop, restart, status, install-startup, or uninstall-startup.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
