const fs = require("fs");
const path = require("path");
const { createCanvas } = require("@napi-rs/canvas");
const { renderRankCard } = require("../src/rank-card");

function renderFavicon() {
  const canvas = createCanvas(64, 64);
  const context = canvas.getContext("2d");

  context.fillStyle = "#f3a9b8";
  context.beginPath();
  context.roundRect(0, 0, 64, 64, 16);
  context.fill();

  context.fillStyle = "#24222a";
  context.beginPath();
  context.arc(18, 18, 10, 0, Math.PI * 2);
  context.arc(46, 18, 10, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#fffdfb";
  context.beginPath();
  context.ellipse(32, 35, 24, 23, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#24222a";
  context.beginPath();
  context.ellipse(23, 33, 6, 8, -0.25, 0, Math.PI * 2);
  context.ellipse(41, 33, 6, 8, 0.25, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#fffdfb";
  context.beginPath();
  context.arc(24, 31, 2, 0, Math.PI * 2);
  context.arc(40, 31, 2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#24222a";
  context.beginPath();
  context.ellipse(32, 43, 4, 3, 0, 0, Math.PI * 2);
  context.fill();

  return canvas.toBuffer("image/png");
}

async function renderSample() {
  const buffer = await renderRankCard({
    avatarUrl: null,
    displayName: "Tuantuan Friend",
    membershipLevel: 3,
    plan: "premium",
    profile: {
      accent: "#f3a9b8",
      background: "blush",
      bio: "Building a kinder community, one level at a time.",
      xp: 2480
    },
    rank: 3
  });
  const output = path.join(
    __dirname,
    "..",
    "public",
    "assets",
    "rank-card-sample-v1.png"
  );

  fs.writeFileSync(output, buffer);
  fs.writeFileSync(
    path.join(__dirname, "..", "public", "assets", "favicon.png"),
    renderFavicon()
  );
  console.log(`Rank card sample written to ${output}`);
}

renderSample().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
