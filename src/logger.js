const fs = require("fs");
const path = require("path");
const { rotateFile } = require("./process-manager");

const LOG_DIR = path.resolve(process.env.LOG_DIR || path.join(__dirname, "..", "logs"));
const LOG_FILE = path.join(LOG_DIR, "app.log");

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function write(level, message, meta = {}) {
  const entry = {
    level,
    message,
    meta,
    time: new Date().toISOString()
  };

  const line = JSON.stringify(entry);

  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }

  ensureLogDir();
  rotateFile(LOG_FILE);
  fs.appendFileSync(LOG_FILE, `${line}\n`, "utf8");
}

module.exports = {
  debug: (message, meta) => write("debug", message, meta),
  error: (message, meta) => write("error", message, meta),
  info: (message, meta) => write("info", message, meta),
  warn: (message, meta) => write("warn", message, meta)
};
