const fs = require("fs");
const http = require("http");
const path = require("path");

function managerPaths(root = path.join(__dirname, "..")) {
  const logDir = path.resolve(process.env.LOG_DIR || path.join(root, "logs"));
  return {
    errorLog: path.join(logDir, "bot-runtime.err.log"),
    lockFile: path.join(logDir, "supervisor.lock"),
    logDir,
    outputLog: path.join(logDir, "bot-runtime.out.log"),
    stateFile: path.join(logDir, "supervisor-state.json"),
    stopFile: path.join(logDir, "supervisor.stop"),
    supervisorLog: path.join(logDir, "supervisor.log")
  };
}

function isProcessRunning(pid) {
  const normalized = Number(pid);
  if (!Number.isInteger(normalized) || normalized <= 0) {
    return false;
  }
  try {
    process.kill(normalized, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  fs.renameSync(temporary, file);
}

function rotateFile(file, maxBytes = 10 * 1024 * 1024, maxFiles = 5) {
  if (!fs.existsSync(file) || fs.statSync(file).size < maxBytes) {
    return false;
  }

  for (let index = maxFiles; index >= 1; index -= 1) {
    const source = index === 1 ? file : `${file}.${index - 1}`;
    const destination = `${file}.${index}`;
    if (!fs.existsSync(source)) {
      continue;
    }
    if (fs.existsSync(destination)) {
      fs.unlinkSync(destination);
    }
    fs.renameSync(source, destination);
  }
  return true;
}

function healthCheck(port, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const request = http.get(
      {
        headers: { accept: "application/json" },
        host: "127.0.0.1",
        path: "/health",
        port,
        timeout: timeoutMs
      },
      (response) => {
        const chunks = [];
        let size = 0;
        response.on("data", (chunk) => {
          size += chunk.length;
          if (size <= 64 * 1024) {
            chunks.push(chunk);
          }
        });
        response.on("end", () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
            resolve(response.statusCode === 200 && body?.ok === true ? body : null);
          } catch {
            resolve(null);
          }
        });
      }
    );
    request.once("error", () => resolve(null));
    request.once("timeout", () => {
      request.destroy();
      resolve(null);
    });
  });
}

function startupCommand(nodePath, root) {
  return [
    "@echo off",
    `cd /d "${root}"`,
    `"${nodePath}" "scripts\\manage.js" start >nul 2>&1`,
    ""
  ].join("\r\n");
}

module.exports = {
  healthCheck,
  isProcessRunning,
  managerPaths,
  readJson,
  rotateFile,
  startupCommand,
  writeJsonAtomic
};
