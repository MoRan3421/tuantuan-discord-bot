require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const {
  healthCheck,
  isProcessRunning,
  managerPaths,
  rotateFile,
  writeJsonAtomic
} = require("../src/process-manager");

const ROOT = path.join(__dirname, "..");
const PATHS = managerPaths(ROOT);
const PORT = Number(process.env.SUPERVISOR_PORT || process.env.PORT || 3000);
const CHILD_SCRIPT = process.env.SUPERVISOR_CHILD_SCRIPT || "src/index.js";
const HEALTH_INTERVAL_MS = Number(process.env.SUPERVISOR_HEALTH_INTERVAL_MS || 15000);
const STARTUP_GRACE_MS = Number(process.env.SUPERVISOR_STARTUP_GRACE_MS || 45000);
const STABLE_WINDOW_MS = Number(process.env.SUPERVISOR_STABLE_WINDOW_MS || 5 * 60 * 1000);
const FAILURE_THRESHOLD = Number(process.env.SUPERVISOR_FAILURE_THRESHOLD || 4);
const NOT_READY_THRESHOLD = Number(process.env.SUPERVISOR_NOT_READY_THRESHOLD || 40);

let child = null;
let childStartedAt = 0;
let consecutiveFailures = 0;
let healthTimer = null;
let stopTimer = null;
let restartTimer = null;
let forceStopTimer = null;
let restartAttempt = 0;
let restartCount = 0;
let stopping = false;
let finalized = false;
let state = {
  childPid: null,
  consecutiveHealthFailures: 0,
  lastError: null,
  lastHealthAt: null,
  restartCount: 0,
  startedAt: new Date().toISOString(),
  status: "starting",
  supervisorPid: process.pid
};

function writeLog(level, message, meta = {}) {
  fs.mkdirSync(PATHS.logDir, { recursive: true });
  rotateFile(PATHS.supervisorLog);
  fs.appendFileSync(
    PATHS.supervisorLog,
    `${JSON.stringify({ level, message, meta, time: new Date().toISOString() })}\n`,
    "utf8"
  );
}

function saveState(patch = {}) {
  state = { ...state, ...patch, supervisorPid: process.pid };
  try {
    writeJsonAtomic(PATHS.stateFile, state);
  } catch (error) {
    writeLog("error", "state_write_failed", { error: error.message });
  }
}

function acquireLock() {
  fs.mkdirSync(PATHS.logDir, { recursive: true });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const descriptor = fs.openSync(PATHS.lockFile, "wx");
      fs.writeFileSync(descriptor, `${process.pid}\n`, "utf8");
      fs.closeSync(descriptor);
      return true;
    } catch (error) {
      if (error.code !== "EEXIST") {
        throw error;
      }
      const existingPid = Number(fs.readFileSync(PATHS.lockFile, "utf8").trim());
      if (isProcessRunning(existingPid)) {
        return false;
      }
      fs.unlinkSync(PATHS.lockFile);
    }
  }
  return false;
}

function removeOwnedLock() {
  try {
    const owner = Number(fs.readFileSync(PATHS.lockFile, "utf8").trim());
    if (owner === process.pid) {
      fs.unlinkSync(PATHS.lockFile);
    }
  } catch {
    // The lock may already be gone during a forced shutdown.
  }
}

function restartDelay() {
  return Math.min(60000, 2000 * 2 ** Math.min(5, Math.max(0, restartAttempt - 1)));
}

function scheduleRestart(reason) {
  if (stopping || restartTimer) {
    return;
  }
  restartAttempt += 1;
  restartCount += 1;
  const delay = restartDelay();
  saveState({
    childPid: null,
    lastError: reason,
    restartCount,
    status: "restarting"
  });
  writeLog("warn", "child_restart_scheduled", { delay, reason, restartAttempt, restartCount });
  restartTimer = setTimeout(() => {
    restartTimer = null;
    startChild();
  }, delay);
}

function startChild() {
  if (stopping || child) {
    return;
  }
  rotateFile(PATHS.outputLog);
  rotateFile(PATHS.errorLog);
  const output = fs.openSync(PATHS.outputLog, "a");
  const errorOutput = fs.openSync(PATHS.errorLog, "a");
  const launched = spawn(process.execPath, [CHILD_SCRIPT], {
    cwd: ROOT,
    env: {
      ...process.env,
      NODE_ENV: "production",
      TUANTUAN_MANAGED: "1"
    },
    stdio: ["ignore", output, errorOutput],
    windowsHide: true
  });
  fs.closeSync(output);
  fs.closeSync(errorOutput);
  child = launched;
  childStartedAt = Date.now();
  consecutiveFailures = 0;
  saveState({
    childPid: launched.pid,
    consecutiveHealthFailures: 0,
    lastError: null,
    status: "starting"
  });
  writeLog("info", "child_started", { childPid: launched.pid, restartCount });

  launched.once("error", (error) => {
    writeLog("error", "child_spawn_error", { error: error.message });
  });
  launched.once("exit", (code, signal) => {
    if (child === launched) {
      child = null;
    }
    writeLog("warn", "child_exited", { code, signal });
    if (stopping) {
      finalizeStop("requested");
      return;
    }
    scheduleRestart(`child_exit:${code ?? "null"}:${signal || "none"}`);
  });
}

function terminateUnhealthyChild(reason) {
  if (!child || !isProcessRunning(child.pid)) {
    child = null;
    scheduleRestart(reason);
    return;
  }
  const unhealthyChild = child;
  writeLog("warn", "child_termination_requested", { childPid: unhealthyChild.pid, reason });
  saveState({ lastError: reason, status: "unhealthy" });
  unhealthyChild.kill("SIGTERM");
  setTimeout(() => {
    if (isProcessRunning(unhealthyChild.pid)) {
      unhealthyChild.kill("SIGKILL");
    }
  }, 8000).unref();
}

async function pollHealth() {
  if (stopping || !child) {
    return;
  }
  const health = await healthCheck(PORT);
  const now = Date.now();

  if (health?.ready) {
    consecutiveFailures = 0;
    if (now - childStartedAt >= STABLE_WINDOW_MS) {
      restartAttempt = 0;
    }
    saveState({
      consecutiveHealthFailures: 0,
      lastError: null,
      lastHealthAt: new Date().toISOString(),
      status: "ready"
    });
    return;
  }

  const insideGracePeriod = now - childStartedAt < STARTUP_GRACE_MS;
  if (insideGracePeriod) {
    saveState({ status: health ? "connecting" : "starting" });
    return;
  }

  consecutiveFailures += 1;
  const failureThreshold = health ? NOT_READY_THRESHOLD : FAILURE_THRESHOLD;
  saveState({
    consecutiveHealthFailures: consecutiveFailures,
    lastError: health ? "bot_not_ready" : "health_unreachable",
    lastHealthAt: new Date().toISOString(),
    status: health ? "connecting" : "unhealthy"
  });
  if (consecutiveFailures >= failureThreshold) {
    consecutiveFailures = 0;
    terminateUnhealthyChild(health ? "bot_not_ready" : "health_unreachable");
  }
}

function finalizeStop(reason) {
  if (finalized) {
    return;
  }
  finalized = true;
  clearInterval(healthTimer);
  clearInterval(stopTimer);
  clearTimeout(restartTimer);
  clearTimeout(forceStopTimer);
  saveState({
    childPid: null,
    lastError: null,
    status: "stopped",
    stoppedAt: new Date().toISOString(),
    stopReason: reason
  });
  removeOwnedLock();
  writeLog("info", "supervisor_stopped", { reason });
  process.exit(0);
}

function stopSupervisor(reason) {
  if (stopping) {
    return;
  }
  stopping = true;
  clearInterval(healthTimer);
  clearInterval(stopTimer);
  clearTimeout(restartTimer);
  try {
    fs.unlinkSync(PATHS.stopFile);
  } catch {}
  saveState({ status: "stopping", stopReason: reason });
  writeLog("info", "supervisor_stop_requested", { reason });

  if (!child || !isProcessRunning(child.pid)) {
    finalizeStop(reason);
    return;
  }
  child.kill("SIGTERM");
  forceStopTimer = setTimeout(() => {
    if (child && isProcessRunning(child.pid)) {
      child.kill("SIGKILL");
    }
    finalizeStop(reason);
  }, 10000);
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("SUPERVISOR_PORT or PORT must be a valid TCP port.");
}

if (!acquireLock()) {
  process.exit(0);
}
try {
  fs.unlinkSync(PATHS.stopFile);
} catch {}
process.once("SIGINT", () => stopSupervisor("SIGINT"));
process.once("SIGTERM", () => stopSupervisor("SIGTERM"));
process.once("exit", removeOwnedLock);
process.on("uncaughtException", (error) => {
  writeLog("error", "supervisor_uncaught_exception", { error: error.stack || error.message });
  stopSupervisor("uncaughtException");
});
process.on("unhandledRejection", (error) => {
  writeLog("error", "supervisor_unhandled_rejection", { error: String(error) });
  stopSupervisor("unhandledRejection");
});

saveState();
writeLog("info", "supervisor_started", { port: PORT, supervisorPid: process.pid });
startChild();
healthTimer = setInterval(() => void pollHealth(), HEALTH_INTERVAL_MS);
stopTimer = setInterval(() => {
  if (fs.existsSync(PATHS.stopFile)) {
    stopSupervisor("control_file");
  }
}, 1000);
void pollHealth();
