import sharp from "sharp";

const SRC = "public/logo-ds.png";
const BG = { r: 14, g: 10, b: 24, alpha: 1 }; // --color-bg #0e0a18

// Square app icon (dark bg, logo centered with padding)
async function makeSquare(size, outPath, padRatio = 0.18) {
  const pad = Math.round(size * padRatio);
  const inner = size - pad * 2;
  const logo = await sharp(SRC)
    .resize({ width: inner, height: inner, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background: BG },
  })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toFile(outPath);
  console.log(`wrote ${outPath} ${size}x${size}`);
}

// OG image 1200x630 — logo + English wordmark (Latin only, sharp has no CJK font)
async function makeOG(outPath) {
  const w = 1200, h = 630;
  const logoH = 300;
  const logo = await sharp(SRC)
    .resize({ height: logoH, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  const label = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
       <style>
         .sub { font: 400 22px 'Helvetica', 'Arial', sans-serif; fill: #b5a0ec; letter-spacing: 4px; }
         .brand { font: 300 92px 'Helvetica', 'Arial', sans-serif; fill: #f0ebfa; letter-spacing: -2px; }
         .tag { font: 300 32px 'Helvetica', 'Arial', sans-serif; fill: #b8afd0; letter-spacing: -0.5px; }
         .foot { font: 400 18px 'Helvetica', 'Arial', sans-serif; fill: #6e648a; letter-spacing: 2px; }
       </style>
       <text x="560" y="270" class="sub">DURI STUDIO · SEOUL</text>
       <text x="560" y="365" class="brand">Duri Studio</text>
       <text x="560" y="420" class="tag">Apps &amp; Web, end to end.</text>
       <text x="80" y="580" class="foot">EST. 2024 · zadal.official@gmail.com</text>
     </svg>`
  );

  await sharp({
    create: { width: w, height: h, channels: 4, background: BG },
  })
    .composite([
      { input: logo, left: 80, top: Math.round((h - logoH) / 2) },
      { input: label, top: 0, left: 0 },
    ])
    .png()
    .toFile(outPath);
  console.log(`wrote ${outPath} ${w}x${h}`);
}

await makeSquare(512, "src/app/icon.png", 0.18);
await makeSquare(180, "src/app/apple-icon.png", 0.14);
await makeOG("src/app/opengraph-image.png");
