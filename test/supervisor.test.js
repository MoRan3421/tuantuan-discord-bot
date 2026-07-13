const assert = require("node:assert/strict");
const fs = require("fs");
const net = require("net");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const { once } = require("events");
const test = require("node:test");
const { isProcessRunning, readJson } = require("../src/process-manager");

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function freePort() {
  const server = net.createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitFor(check, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await check();
    if (value) return value;
    await delay(150);
  }
  throw new Error("Timed out waiting for supervisor state.");
}

test("supervisor restarts a crashed child and stops through its control file", async () => {
  const root = path.join(__dirname, "..");
  const logDir = fs.mkdtempSync(path.join(os.tmpdir(), "tuantuan-supervisor-"));
  const port = await freePort();
  const marker = path.join(logDir, "crash-once.marker");
  const stateFile = path.join(logDir, "supervisor-state.json");
  const stopFile = path.join(logDir, "supervisor.stop");
  const supervisor = spawn(process.execPath, ["scripts/supervisor.js"], {
    cwd: root,
    env: {
      ...process.env,
      LOG_DIR: logDir,
      PORT: String(port),
      SUPERVISOR_CHILD_SCRIPT: "scripts/test-fixtures/managed-health-child.js",
      SUPERVISOR_HEALTH_INTERVAL_MS: "200",
      SUPERVISOR_STARTUP_GRACE_MS: "300",
      SUPERVISOR_STABLE_WINDOW_MS: "1000",
      TEST_CRASH_ONCE_FILE: marker
    },
    stdio: "ignore",
    windowsHide: true
  });

  try {
    const restarted = await waitFor(() => {
      const state = readJson(stateFile);
      return state?.status === "ready" && state.restartCount >= 1 ? state : null;
    });
    assert.equal(restarted.restartCount, 1);
    assert.equal(isProcessRunning(restarted.childPid), true);

    fs.writeFileSync(stopFile, "stop\n", "utf8");
    await once(supervisor, "exit");
    const stopped = readJson(stateFile);
    assert.equal(stopped.status, "stopped");
    assert.equal(fs.existsSync(path.join(logDir, "supervisor.lock")), false);
  } finally {
    if (isProcessRunning(supervisor.pid)) {
      supervisor.kill("SIGKILL");
    }
    fs.rmSync(logDir, { force: true, recursive: true });
  }
});
