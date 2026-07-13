const assert = require("node:assert/strict");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const test = require("node:test");
const { once } = require("events");
const {
  healthCheck,
  rotateFile,
  startupCommand,
  writeJsonAtomic,
  readJson
} = require("../src/process-manager");

test("process manager writes state atomically and rotates bounded logs", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tuantuan-manager-"));
  try {
    const stateFile = path.join(directory, "state.json");
    writeJsonAtomic(stateFile, { childPid: 123, status: "ready" });
    assert.equal(readJson(stateFile).status, "ready");

    const logFile = path.join(directory, "runtime.log");
    fs.writeFileSync(logFile, "1234567890", "utf8");
    assert.equal(rotateFile(logFile, 10, 2), true);
    assert.equal(fs.readFileSync(`${logFile}.1`, "utf8"), "1234567890");
  } finally {
    fs.rmSync(directory, { force: true, recursive: true });
  }
});

test("health checks accept only a successful Tuantuan health response", async () => {
  const server = http.createServer((request, response) => {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ commands: 36, ok: true, ready: true }));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const health = await healthCheck(server.address().port, 1000);
    assert.equal(health.ready, true);
    assert.equal(health.commands, 36);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("startup command quotes node and workspace paths without embedding secrets", () => {
  const command = startupCommand("D:\\node.exe", "D:\\User\\discord bot");
  assert.match(command, /cd \/d "D:\\User\\discord bot"/);
  assert.match(command, /"D:\\node\.exe" "scripts\\manage\.js" start/);
  assert.doesNotMatch(command, /DISCORD_TOKEN|CLIENT_SECRET/);
});
