import sharp from "sharp";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const CONCEPTS = path.join(ROOT, "design-concepts");
const ARTIFACTS = "/Users/kimsenghouy/.gemini/antigravity/brain/fbaf3062-423f-4b4e-be15-58e1b804cf76";
const OUT = path.join(ROOT, "public", "assets");

const dirs = ["monuments", "reveal"];
for (const d of dirs) {
  fs.mkdirSync(path.join(OUT, d), { recursive: true });
}

/**
 * 1. Extract the exact photorealistic carved dark-stone & bronze lotus-petal pedestal
 * from 05-particle-monuments.jpg (with clean alpha around its base and soft shadow)
 */
async function extractCarvedLotusPedestal(monumentSrc) {
  const w = 820;
  const h = 230;
  const raw = await sharp(monumentSrc)
    .extract({ left: 372, top: 472, width: 600, height: 168 })
    .resize(w, h, { fit: "fill", kernel: "lanczos3" })
    .sharpen({ sigma: 0.85 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const out = Buffer.from(raw);
  for (let py = 0; py < h; py++) {
    const ny = py / h;
    for (let px = 0; px < w; px++) {
      const nx = px / w;
      const idx = (py * w + px) * 4;
      const dx = (nx - 0.5) * 2;
      const dy = (ny - 0.52) * 2;
      const oval = Math.hypot(dx * 1.02, dy * 1.08);
      let alpha = 1.0;
      if (oval > 0.72) {
        const t = Math.min(1, (oval - 0.72) / 0.28);
        alpha = 1 - t * t * (3 - 2 * t);
      }
      // Clean top fade just above the flat stone disc
      if (ny < 0.14) alpha *= Math.max(0, ny / 0.14);
      out[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 7 })
    .toFile(path.join(OUT, "monuments/carved-pedestal.png"));
  console.log("Extracted photorealistic carved lotus pedestal");
}

/**
 * 2. Extract SKY-FREE photorealistic Bayon Temple smiling stone face-towers sculpture
 * from 03-bayon-crystal.jpg (removing bright sky/mist cleanly by sky-chroma/luminance keying
 * + museum sandstone lighting grade so it hovers dramatically above the dark stone lotus pedestal!)
 */
async function extractSkyFreeBayon(bayonSrc) {
  const w = 720;
  const h = 760;
  const raw = await sharp(bayonSrc)
    .extract({ left: 594, top: 262, width: 164, height: 220 })
    .resize(w, h, { fit: "fill", kernel: "lanczos3" })
    .sharpen({ sigma: 1.0 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const out = Buffer.from(raw);

  // First pass: identify bright misty sky pixels vs warm carved sandstone towers
  const mask = new Float32Array(w * h);
  for (let py = 0; py < h; py++) {
    const ny = py / h;
    for (let px = 0; px < w; px++) {
      const nx = px / w;
      const idx = (py * w + px) * 4;
      const r = raw[idx] / 255;
      const g = raw[idx + 1] / 255;
      const b = raw[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Sky in Bayon image is bright cool/desaturated grey-green-white (high B & G relative to R, high lum)
      const warmth = r - b;
      const isSky =
        (ny < 0.72 && lum > 0.52 && warmth < 0.12) ||
        (ny < 0.48 && lum > 0.42 && warmth < 0.09) ||
        (ny < 0.24 && nx > 0.54) || // remove stray upper-right tree twig
        (ny < 0.28 && Math.abs(nx - 0.5) > 0.28 && lum > 0.3);

      // Sculpted silhouette envelope keeping central smiling Bayon tower + flanking towers + carved base
      const cx = (nx - 0.5) * 2;
      const baseSpread = 0.55 + Math.pow(ny, 0.7) * 0.42;
      const edgeR = Math.abs(cx) / baseSpread;

      let a = isSky ? 0 : 1;
      if (edgeR > 0.78) {
        a *= Math.max(0, 1 - (edgeR - 0.78) / 0.24);
      }
      if (ny < 0.06) a *= ny / 0.06;
      if (ny > 0.86) a *= Math.max(0, 1 - (ny - 0.86) / 0.14);

      mask[py * w + px] = Math.max(0, Math.min(1, a));
    }
  }

  // Smooth 5x5 edge feather on the sky mask for silky museum cutout edges
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      let sum = 0;
      let cnt = 0;
      for (let oy = -3; oy <= 3; oy++) {
        const sy = Math.max(0, Math.min(h - 1, py + oy));
        for (let ox = -3; ox <= 3; ox++) {
          const sx = Math.max(0, Math.min(w - 1, px + ox));
          sum += mask[sy * w + sx];
          cnt++;
        }
      }
      const smoothA = sum / cnt;
      const idx = (py * w + px) * 4;
      // Grade into cohesive warm Angkor museum lighting (matching Angkor Wat's warm sandstone chiaroscuro!)
      const r = raw[idx];
      const g = raw[idx + 1];
      const b = raw[idx + 2];
      // Subtle rim darkening at very bottom so it floats naturally with underside shadow over the pedestal
      const bottomShade = py > h * 0.78 ? 1 - ((py - h * 0.78) / (h * 0.22)) * 0.45 : 1.0;

      out[idx] = Math.min(255, Math.round(r * 1.06 * bottomShade));
      out[idx + 1] = Math.min(255, Math.round(g * 1.01 * bottomShade));
      out[idx + 2] = Math.min(255, Math.round(b * 0.86 * bottomShade));
      out[idx + 3] = Math.round(smoothA * 255);
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 7 })
    .toFile(path.join(OUT, "monuments/bayon-monument.png"));
  console.log("Extracted sky-free photorealistic Bayon Temple sculpture");
}

/**
 * 3. Extract SKY-FREE photorealistic rose-sandstone Banteay Srei sanctuary sculpture
 * from our sunlit golden sandstone temple towers in 06-dust-reveal.jpg (completely removing sky,
 * grading into signature pink-terracotta Banteay Srei sandstone with warm museum shading!)
 */
async function extractSkyFreeBanteaySrei(awSrc) {
  const w = 880;
  const h = 520;
  const raw = await sharp(awSrc)
    .extract({ left: 576, top: 282, width: 194, height: 118 })
    .resize(w, h, { fit: "fill", kernel: "lanczos3" })
    .sharpen({ sigma: 1.0 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const out = Buffer.from(raw);
  const mask = new Float32Array(w * h);

  for (let py = 0; py < h; py++) {
    const ny = py / h;
    for (let px = 0; px < w; px++) {
      const nx = px / w;
      const idx = (py * w + px) * 4;
      const r = raw[idx] / 255;
      const g = raw[idx + 1] / 255;
      const b = raw[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Remove bright sunset sky, bright yellow horizon gap, and top-left/top-right crystal bevel slivers
      const isSky =
        (ny < 0.76 && lum > 0.44) ||
        (ny < 0.46 && (nx < 0.16 || nx > 0.84)) ||
        (ny < 0.8 && lum > 0.62);

      const cx = (nx - 0.5) * 2;
      const sideFade = Math.abs(cx) > 0.76 ? Math.max(0, 1 - (Math.abs(cx) - 0.76) / 0.24) : 1.0;
      const botFade = ny > 0.84 ? Math.max(0, 1 - (ny - 0.84) / 0.16) : 1.0;
      const topFade = ny < 0.06 ? ny / 0.06 : 1.0;

      mask[py * w + px] = (isSky ? 0 : 1) * sideFade * botFade * topFade;
    }
  }

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      let sum = 0;
      let cnt = 0;
      for (let oy = -3; oy <= 3; oy++) {
        const sy = Math.max(0, Math.min(h - 1, py + oy));
        for (let ox = -3; ox <= 3; ox++) {
          const sx = Math.max(0, Math.min(w - 1, px + ox));
          sum += mask[sy * w + sx];
          cnt++;
        }
      }
      const smoothA = sum / cnt;
      const idx = (py * w + px) * 4;
      // Lift stone detail & grade into signature warm rose-terracotta Banteay Srei pink sandstone!
      const lift = 1.42;
      const bottomShade = py > h * 0.78 ? 1 - ((py - h * 0.78) / (h * 0.22)) * 0.4 : 1.0;
      out[idx] = Math.min(255, Math.round(raw[idx] * 1.18 * lift * bottomShade));
      out[idx + 1] = Math.min(255, Math.round(raw[idx + 1] * 0.92 * lift * bottomShade));
      out[idx + 2] = Math.min(255, Math.round(raw[idx + 2] * 0.84 * lift * bottomShade));
      out[idx + 3] = Math.round(smoothA * 255);
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 7 })
    .toFile(path.join(OUT, "monuments/banteay-monument.png"));
  console.log("Extracted sky-free photorealistic rose-sandstone Banteay Srei sculpture");
}

/**
 * 4. Build two cohesive full-bleed 16:9 historical reveal collages (Angkor Wat & Bayon)
 * used strictly underneath our GPU GLSL silky sandstone-dust brush-reveal shader (matching 06-dust-reveal.jpg!)
 */
async function buildDustRevealCollages() {
  const awPlates = [
    { file: path.join(OUT, "reveal/apsara-carving.jpg"), left: 0, top: 0, w: 460, h: 460 },
    { file: path.join(OUT, "reveal/angkor-colonnade.jpg"), left: 430, top: 0, w: 560, h: 440 },
    { file: path.join(OUT, "reveal/angkor-gallery.jpg"), left: 950, top: 0, w: 490, h: 460 },
    { file: path.join(OUT, "paintings/ocean-of-milk.jpg"), left: 0, top: 430, w: 540, h: 470 },
    { file: path.join(OUT, "reveal/angkor-towers-sunlit.jpg"), left: 500, top: 420, w: 500, h: 480 },
    { file: path.join(OUT, "reveal/sanctuary-corridor.jpg"), left: 960, top: 430, w: 480, h: 470 },
  ];

  const awComposites = [];
  for (const p of awPlates) {
    if (!fs.existsSync(p.file)) continue;
    const buf = await sharp(p.file)
      .resize(p.w, p.h, { fit: "cover", kernel: "lanczos3" })
      .modulate({ brightness: 0.92, saturation: 0.9 })
      .toBuffer();
    awComposites.push({ input: buf, left: p.left, top: p.top });
  }

  await sharp({
    create: { width: 1440, height: 900, channels: 4, background: { r: 18, g: 15, b: 12, alpha: 1 } },
  })
    .composite(awComposites)
    .jpeg({ quality: 92 })
    .toFile(path.join(OUT, "reveal/angkor-collage.jpg"));

  const bayonPlates = [
    { file: path.join(OUT, "crystals/bayon-diorama.jpg"), left: 0, top: 0, w: 480, h: 470 },
    { file: path.join(OUT, "reveal/sanctuary-corridor.jpg"), left: 460, top: 0, w: 520, h: 450 },
    { file: path.join(OUT, "paintings/tonle-sap-barges.jpg"), left: 960, top: 0, w: 480, h: 470 },
    { file: path.join(OUT, "paintings/war-elephants.jpg"), left: 0, top: 440, w: 520, h: 460 },
    { file: path.join(OUT, "reveal/angkor-gallery.jpg"), left: 500, top: 430, w: 500, h: 470 },
    { file: path.join(OUT, "paintings/apsara-dancers.jpg"), left: 960, top: 440, w: 480, h: 460 },
  ];

  const bayonComposites = [];
  for (const p of bayonPlates) {
    if (!fs.existsSync(p.file)) continue;
    const buf = await sharp(p.file)
      .resize(p.w, p.h, { fit: "cover", kernel: "lanczos3" })
      .modulate({ brightness: 0.88, saturation: 0.82 })
      .toBuffer();
    bayonComposites.push({ input: buf, left: p.left, top: p.top });
  }

  await sharp({
    create: { width: 1440, height: 900, channels: 4, background: { r: 15, g: 18, b: 15, alpha: 1 } },
  })
    .composite(bayonComposites)
    .jpeg({ quality: 92 })
    .toFile(path.join(OUT, "reveal/bayon-collage.jpg"));

  console.log("Built full-bleed Angkor Wat & Bayon dust-reveal collages");
}

async function main() {
  const monumentSrc = path.join(CONCEPTS, "05-particle-monuments.jpg");
  const bayonSrc = path.join(CONCEPTS, "03-bayon-crystal.jpg");
  const awV1 = path.join(ARTIFACTS, "khmer_02_angkor_wat_crystal_1798164443034.jpg");
  const awSrc = fs.existsSync(awV1) ? awV1 : path.join(CONCEPTS, "02-angkor-wat-crystal.jpg");

  await extractCarvedLotusPedestal(monumentSrc);
  await extractSkyFreeBayon(bayonSrc);
  await extractSkyFreeBanteaySrei(awSrc);
  await buildDustRevealCollages();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
