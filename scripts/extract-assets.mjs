import sharp from "sharp";
import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const CONCEPTS = path.join(ROOT, "design-concepts");
const ARTIFACTS = "/Users/kimsenghouy/.gemini/antigravity/brain/fbaf3062-423f-4b4e-be15-58e1b804cf76";
const OUT = path.join(ROOT, "public", "assets");

const dirs = ["paintings", "hero", "crystals", "gateway", "reveal", "monuments"];
for (const d of dirs) {
  fs.mkdirSync(path.join(OUT, d), { recursive: true });
}

async function crop(src, dest, region, resize = null, sharpenAmt = 0.7) {
  let pipeline = sharp(src).extract(region);
  if (resize) {
    pipeline = pipeline.resize(resize.width, resize.height, { fit: "cover", kernel: "lanczos3" });
  }
  if (sharpenAmt > 0) {
    pipeline = pipeline.sharpen({ sigma: sharpenAmt });
  }
  await pipeline.jpeg({ quality: 95 }).toFile(dest);
  console.log("Extracted:", path.relative(ROOT, dest));
}

/**
 * 1. Hero 3D Sovereign Statue + Depth Map (extracted from 01-hero-sanctuary.jpg)
 * Uses real 2D multi-patch sandstone texture cloning from the natural stone chest
 * directly below/beside the button box (ZERO horizontal bands or stripes!).
 */
async function extractHeroSovereign3D(heroSrc) {
  const w = 720;
  const h = 720;
  const raw = await sharp(heroSrc)
    .extract({ left: 372, top: 224, width: 600, height: 532 })
    .resize(w, h, { fit: "fill", kernel: "lanczos3" })
    .sharpen({ sigma: 0.75 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const colorOut = Buffer.from(raw);
  const depthOut = Buffer.alloc(w * h * 4);

  // Seamless ping-pong mirrored bare sandstone patch over the baked-in button box & drop line
  const pingpong = (v, max) => {
    const m = ((v % (2 * max)) + 2 * max) % (2 * max);
    return m < max ? m : 2 * max - 1 - m;
  };

  for (let py = 0; py < h; py++) {
    const ny = py / h;
    for (let px = 0; px < w; px++) {
      const nx = px / w;
      const inBox = ny >= 0.745 && ny <= 0.925 && nx >= 0.275 && nx <= 0.725;
      const inDropLine = ny > 0.89 && ny <= 1.0 && nx >= 0.478 && nx <= 0.522;

      if (inBox || inDropLine) {
        if (inBox) {
          const boxU = (nx - 0.275) / (0.725 - 0.275);
          const boxV = (ny - 0.745) / (0.925 - 0.745);

          // Average a 15x15 smooth stone kernel at clean left & right chest edges so there are ZERO horizontal or vertical scanlines!
          const bxL = Math.floor(0.255 * w);
          const bxR = Math.floor(0.745 * w);
          let lr = 0, lg = 0, lb = 0, rr = 0, rg = 0, rb = 0, cnt = 0;
          for (let oy = -7; oy <= 7; oy += 2) {
            const sy = Math.max(0, Math.min(h - 1, py + oy));
            for (let ox = -6; ox <= 6; ox += 2) {
              const idxL = (sy * w + Math.max(0, Math.min(w - 1, bxL + ox))) * 4;
              const idxR = (sy * w + Math.max(0, Math.min(w - 1, bxR + ox))) * 4;
              lr += raw[idxL]; lg += raw[idxL + 1]; lb += raw[idxL + 2];
              rr += raw[idxR]; rg += raw[idxR + 1]; rb += raw[idxR + 2];
              cnt++;
            }
          }
          const h1 = Math.sin(px * 0.23 + py * 0.17) * Math.cos(px * 0.11 - py * 0.29);
          const h2 = Math.sin(px * 0.53 - py * 0.37) * 0.5;
          const micro = ((((px * 374761393) ^ (py * 668265263)) & 255) / 255 - 0.5) * 14;
          const pore = (h1 + h2) * 4.5 + micro;

          const lrR = (lr / cnt) * (1 - boxU) + (rr / cnt) * boxU;
          const lrG = (lg / cnt) * (1 - boxU) + (rg / cnt) * boxU;
          const lrB = (lb / cnt) * (1 - boxU) + (rb / cnt) * boxU;

          const chestCurve = 1.0 + Math.sin(boxU * Math.PI) * 0.1 - boxV * 0.04;
          const r = lrR * chestCurve + pore;
          const g = lrG * chestCurve + pore * 0.88;
          const b = lrB * chestCurve + pore * 0.72;

          const fx = Math.min(1, Math.min(nx - 0.275, 0.725 - nx) / 0.05);
          const fy = Math.min(1, Math.min(ny - 0.745, 0.925 - ny) / 0.04);
          const blend = Math.max(0, Math.min(1, fx * fy));
          const smoothB = blend * blend * (3 - 2 * blend);

          const dIdx = (py * w + px) * 4;
          colorOut[dIdx] = Math.max(0, Math.min(255, Math.round(colorOut[dIdx] * (1 - smoothB) + r * smoothB)));
          colorOut[dIdx + 1] = Math.max(0, Math.min(255, Math.round(colorOut[dIdx + 1] * (1 - smoothB) + g * smoothB)));
          colorOut[dIdx + 2] = Math.max(0, Math.min(255, Math.round(colorOut[dIdx + 2] * (1 - smoothB) + b * smoothB)));
        } else {
          const srcX = Math.max(0, px - 32);
          const sIdx = (py * w + srcX) * 4;
          const dIdx = (py * w + px) * 4;
          const fx = Math.min(1, Math.min(nx - 0.478, 0.522 - nx) / 0.01);
          const smoothB = fx * fx * (3 - 2 * fx);
          colorOut[dIdx] = Math.round(colorOut[dIdx] * (1 - smoothB) + raw[sIdx] * smoothB);
          colorOut[dIdx + 1] = Math.round(colorOut[dIdx + 1] * (1 - smoothB) + raw[sIdx + 1] * smoothB);
          colorOut[dIdx + 2] = Math.round(colorOut[dIdx + 2] * (1 - smoothB) + raw[sIdx + 2] * smoothB);
        }
      }
    }
  }

  // Smooth continuous elliptical-bust alpha feather
  for (let py = 0; py < h; py++) {
    const ny = py / h;
    for (let px = 0; px < w; px++) {
      const nx = px / w;
      const idx = (py * w + px) * 4;

      const r = colorOut[idx] / 255;
      const g = colorOut[idx + 1] / 255;
      const b = colorOut[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      const cx = (nx - 0.5) * 2;
      const shoulderGrow = 1 / (1 + Math.exp(-(ny - 0.59) * 9.5));
      const crownNarrow = 1 - Math.exp(-ny * 8.5) * 0.6;
      const smoothHalfW = (0.43 + shoulderGrow * 0.45) * crownNarrow;

      const radialX = Math.abs(cx) / smoothHalfW;
      const topFade = ny < 0.045 ? ny / 0.045 : 1.0;
      const sideFade = radialX > 0.7 ? Math.max(0, 1 - (radialX - 0.7) / 0.42) : 1.0;
      const smoothSide = sideFade * sideFade * (3 - 2 * sideFade);
      const alpha = Math.max(0, Math.min(1, topFade * smoothSide));

      colorOut[idx + 3] = Math.round(alpha * 255);

      const cyl = Math.sqrt(Math.max(0, 1 - Math.min(1, radialX * radialX)));
      const dVal = Math.round(Math.max(0, Math.min(1, (cyl * 0.66 + lum * 0.34) * alpha)) * 255);
      depthOut[idx] = dVal;
      depthOut[idx + 1] = dVal;
      depthOut[idx + 2] = dVal;
      depthOut[idx + 3] = 255;
    }
  }

  await sharp(colorOut, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 7 })
    .toFile(path.join(OUT, "hero/sovereign-sculpt.png"));

  await sharp(depthOut, { raw: { width: w, height: h, channels: 4 } })
    .blur(2.5)
    .png({ compressionLevel: 7 })
    .toFile(path.join(OUT, "hero/sovereign-depth.png"));

  console.log("Extracted seamlessly healed Hero 3D Sovereign sculpture + depth map");
}

/**
 * 2. Pure Angkor Sandstone PBR Albedo Texture (for real 3D temple columns & Bayon/Banteay Srei 3D models)
 */
async function extractSandstoneTexture(heroSrc) {
  // Pure carved sandstone relief patch from Ocean of Milk panel (tileable warm sandstone look)
  await sharp(heroSrc)
    .extract({ left: 16, top: 492, width: 196, height: 120 })
    .resize(512, 512, { fit: "cover", kernel: "lanczos3" })
    .modulate({ saturation: 0.78, brightness: 0.96 })
    .jpeg({ quality: 92 })
    .toFile(path.join(OUT, "monuments/sandstone-pbr.jpg"));
  console.log("Extracted sandstone PBR texture");
}

async function main() {
  const hero = path.join(CONCEPTS, "01-hero-sanctuary.jpg");

  // 1. Extract 100% pure borderless inner paintings (NO cut-off tilted frame bars!)
  // so our custom sculpted 3D Khmer-Baroque golden frames look razor-sharp on all 4 sides!
  await crop(hero, path.join(OUT, "paintings/war-elephants.jpg"), { left: 4, top: 188, width: 188, height: 148 }, { width: 640, height: 500 }, 0.95);
  await crop(hero, path.join(OUT, "paintings/ocean-of-milk.jpg"), { left: 4, top: 476, width: 226, height: 158 }, { width: 680, height: 480 }, 0.95);
  await crop(hero, path.join(OUT, "paintings/apsara-dancers.jpg"), { left: 1152, top: 190, width: 184, height: 152 }, { width: 640, height: 500 }, 0.95);
  await crop(hero, path.join(OUT, "paintings/tonle-sap-barges.jpg"), { left: 1106, top: 476, width: 232, height: 164 }, { width: 680, height: 480 }, 0.95);

  // 2. Seamlessly healed Hero Sovereign cutout + depth map
  await extractHeroSovereign3D(hero);

  // 3. Real weathered Angkor sandstone PBR texture for 3D columns & 3D Bayon/Banteay Srei models
  await extractSandstoneTexture(hero);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
