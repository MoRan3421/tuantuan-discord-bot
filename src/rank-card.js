const path = require("path");
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const { levelProgress, normalizeHexColor, themeForPlan } = require("./leveling");

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 400;
const BACKGROUND_PATH = path.join(
  __dirname,
  "..",
  "public",
  "assets",
  "rank-card-garden-v1.png"
);

let backgroundPromise = null;
const BACKGROUND_TINTS = {
  blush: "rgba(244, 167, 185, 0.2)",
  garden: "rgba(143, 214, 184, 0.06)",
  gold: "rgba(244, 211, 94, 0.2)",
  midnight: "rgba(31, 39, 74, 0.48)",
  mint: "rgba(99, 211, 177, 0.18)"
};

function roundedRect(context, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.arcTo(x + width, y, x + width, y + height, safeRadius);
  context.arcTo(x + width, y + height, x, y + height, safeRadius);
  context.arcTo(x, y + height, x, y, safeRadius);
  context.arcTo(x, y, x + width, y, safeRadius);
  context.closePath();
}

function fitText(context, value, maxWidth, startSize, weight = 700) {
  let fontSize = startSize;
  const text = String(value || "Unknown");

  while (fontSize > 22) {
    context.font = `${weight} ${fontSize}px Arial`;
    if (context.measureText(text).width <= maxWidth) {
      break;
    }
    fontSize -= 2;
  }

  return text;
}

function truncateText(context, value, maxWidth) {
  const text = String(value || "");
  if (context.measureText(text).width <= maxWidth) {
    return text;
  }

  let shortened = text;
  while (shortened.length > 1 && context.measureText(`${shortened}...`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened.trim()}...`;
}

async function getBackground() {
  if (!backgroundPromise) {
    backgroundPromise = loadImage(BACKGROUND_PATH);
  }
  return backgroundPromise;
}

async function getAvatar(avatarUrl) {
  if (!avatarUrl) {
    return null;
  }

  try {
    const response = await fetch(avatarUrl, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) {
      return null;
    }
    return loadImage(Buffer.from(await response.arrayBuffer()));
  } catch {
    return null;
  }
}

function drawCover(context, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = Math.max(0, (image.width - sourceWidth) / 2);
  const sourceY = Math.max(0, (image.height - sourceHeight) / 2);
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
}

async function renderRankCard({
  avatarUrl,
  displayName,
  membershipLevel = 1,
  plan,
  profile,
  rank
}) {
  const canvas = createCanvas(CARD_WIDTH, CARD_HEIGHT);
  const context = canvas.getContext("2d");
  const [background, avatar] = await Promise.all([
    getBackground(),
    getAvatar(avatarUrl)
  ]);
  const planTheme = themeForPlan(plan);
  const accent = normalizeHexColor(profile.accent) || planTheme.accent;
  const progress = levelProgress(profile.xp);
  const safeMembershipLevel = Math.min(5, Math.max(1, Number(membershipLevel) || 1));

  drawCover(context, background, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  context.fillStyle = BACKGROUND_TINTS[profile.background] || BACKGROUND_TINTS.garden;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const shade = context.createLinearGradient(0, 0, 900, 0);
  shade.addColorStop(0, "rgba(19, 37, 41, 0.94)");
  shade.addColorStop(0.68, "rgba(19, 37, 41, 0.78)");
  shade.addColorStop(1, "rgba(19, 37, 41, 0.04)");
  context.fillStyle = shade;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  if (safeMembershipLevel >= 3) {
    context.save();
    context.fillStyle = safeMembershipLevel === 5
      ? "rgba(255, 220, 128, 0.72)"
      : "rgba(255, 255, 255, 0.45)";
    for (const [x, y, radius] of [[318, 52, 4], [562, 64, 3], [812, 94, 5], [778, 348, 3]]) {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.24)";
  context.shadowBlur = 18;
  context.fillStyle = "rgba(255, 255, 255, 0.1)";
  roundedRect(context, 34, 34, 820, 332, 24);
  context.fill();
  context.restore();

  context.save();
  context.beginPath();
  context.arc(176, 200, 116, 0, Math.PI * 2);
  context.clip();
  if (avatar) {
    drawCover(context, avatar, 60, 84, 232, 232);
  } else {
    context.fillStyle = accent;
    context.fillRect(60, 84, 232, 232);
    context.fillStyle = "#ffffff";
    context.font = "800 92px Arial";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(displayName || "P").slice(0, 1).toUpperCase(), 176, 202);
  }
  context.restore();

  context.strokeStyle = "rgba(255, 255, 255, 0.94)";
  context.lineWidth = 9;
  context.beginPath();
  context.arc(176, 200, 120, 0, Math.PI * 2);
  context.stroke();

  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "rgba(255, 255, 255, 0.72)";
  context.font = "700 24px Arial";
  context.fillText("TUANTUAN PANDA COMMUNITY PROFILE", 330, 84);

  context.fillStyle = "#ffffff";
  const name = fitText(context, displayName, 470, 54, 800);
  context.fillText(name, 330, 146);

  context.fillStyle = "rgba(255, 255, 255, 0.76)";
  context.font = "500 24px Arial";
  const bio = truncateText(
    context,
    String(profile.bio || "Growing gently with the community.").slice(0, 58),
    470
  );
  context.fillText(bio, 330, 184);

  const badgeWidth = safeMembershipLevel > 1 ? 200 : 162;
  context.fillStyle = accent;
  roundedRect(context, 330, 210, badgeWidth, 48, 10);
  context.fill();
  context.fillStyle = "#ffffff";
  context.font = safeMembershipLevel > 1 ? "800 19px Arial" : "800 21px Arial";
  context.fillText(
    safeMembershipLevel > 1
      ? `${planTheme.label}  ·  M${safeMembershipLevel}`
      : planTheme.label,
    350,
    242
  );

  context.fillStyle = "#ffffff";
  context.font = "800 30px Arial";
  context.fillText(`LEVEL ${progress.level}`, safeMembershipLevel > 1 ? 550 : 520, 246);
  context.fillStyle = "rgba(255, 255, 255, 0.78)";
  context.font = "700 24px Arial";
  context.fillText(`#${rank || "-"} SERVER RANK`, safeMembershipLevel > 1 ? 705 : 680, 244);

  context.fillStyle = "rgba(255, 255, 255, 0.18)";
  roundedRect(context, 330, 282, 470, 28, 14);
  context.fill();
  context.fillStyle = accent;
  roundedRect(context, 330, 282, Math.max(28, 470 * progress.percent), 28, 14);
  context.fill();

  context.fillStyle = "#ffffff";
  context.font = "700 22px Arial";
  context.fillText(
    `${progress.current.toLocaleString()} / ${progress.needed.toLocaleString()} XP`,
    330,
    344
  );
  context.fillStyle = "rgba(255, 255, 255, 0.7)";
  context.fillText(`${profile.xp.toLocaleString()} TOTAL XP`, 610, 344);

  return canvas.toBuffer("image/png");
}

module.exports = {
  renderRankCard
};
