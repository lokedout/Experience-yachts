// Regenerates the app icons from public/icons/logo.svg.
// Run: node scripts/generate-icons.mjs
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile(new URL("../public/icons/logo.svg", import.meta.url));
const BG = "#0b3d6b";

async function plain(size, out) {
  await sharp(svg).resize(size, size).png().toFile(out);
}

// Maskable icons get cropped to a circle/squircle by Android: keep the mark
// inside the central 80% safe zone.
async function maskable(size, out) {
  const inner = Math.round(size * 0.8);
  const mark = await sharp(svg).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: mark, gravity: "center" }])
    .png()
    .toFile(out);
}

await plain(192, "public/icons/icon-192.png");
await plain(512, "public/icons/icon-512.png");
await maskable(512, "public/icons/icon-maskable-512.png");
await plain(180, "src/app/apple-icon.png");
await plain(32, "src/app/icon.png");
console.log("icons written");
