const fs = require("fs");
const http = require("http");

const port = Number(process.env.PORT);
const crashMarker = process.env.TEST_CRASH_ONCE_FILE;
const server = http.createServer((request, response) => {
  if (request.url !== "/health") {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": "application/json" });
  response.end(JSON.stringify({ commands: 1, ok: true, ready: true }));
});

server.listen(port, "127.0.0.1", () => {
  if (crashMarker && !fs.existsSync(crashMarker)) {
    fs.writeFileSync(crashMarker, "crashed\n", "utf8");
    setTimeout(() => process.exit(23), 500);
  }
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
