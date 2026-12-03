import sharp from "sharp";

const SRC = "public/logo-source.png";
const OUT = "public/logo-ds.png";

const img = sharp(SRC);
const { data, info } = await img
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const out = Buffer.from(data);

for (let i = 0; i < out.length; i += channels) {
  const r = out[i];
  const g = out[i + 1];
  const b = out[i + 2];

  const brightness = (r + g + b) / 3;
  const chroma = Math.max(r, g, b) - Math.min(r, g, b);

  // outside background: near-white, no chroma
  if (brightness > 225 && chroma < 20) {
    out[i + 3] = 0;
  } else if (brightness > 205 && chroma < 12) {
    // soft anti-alias edge
    const t = 1 - (brightness - 205) / 20;
    out[i + 3] = Math.round(out[i + 3] * Math.max(0, Math.min(1, t)));
  }
}

await sharp(out, { raw: { width, height, channels } })
  .png()
  .trim({ threshold: 1 })
  .toFile(OUT);

console.log(`wrote ${OUT}`);
