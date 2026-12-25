import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ARTIFACTS =
  "/Users/kimsenghouy/.gemini/antigravity/brain/fbaf3062-423f-4b4e-be15-58e1b804cf76";
const OUT_DIR = path.resolve(process.cwd(), "public/assets/stages");
fs.mkdirSync(OUT_DIR, { recursive: true });

const SOURCES = [
  // Angkor Wat: all 5 pre-completion historical construction stages
  { src: "angkor_wat_stage_0_1798184971981.jpg", out: "angkor-wat-stage-0.webp" },
  { src: "angkor_wat_stage_1_1798184996575.jpg", out: "angkor-wat-stage-1.webp" },
  { src: "angkor_wat_stage_2_1798185142365.jpg", out: "angkor-wat-stage-2.webp" },
  { src: "angkor_wat_stage_3_1798185172344.jpg", out: "angkor-wat-stage-3.webp" },
  { src: "angkor_wat_stage_4_1798185198539.jpg", out: "angkor-wat-stage-4.webp" },
  // Bayon: stages 0, 1, 2 (stages 3 & 4 smoothly construct over stage 2 -> bayon-sculpt.png in WebGL!)
  { src: "bayon_stage_0_1798184961867.jpg", out: "bayon-stage-0.webp" },
  { src: "bayon_stage_1_1798184981989.jpg", out: "bayon-stage-1.webp" },
  { src: "bayon_stage_2_1798185285609.jpg", out: "bayon-stage-2.webp" },
  // Koh Ker: stages 0, 1, 2 (stages 3 & 4 smoothly construct tiers 1-4 & 5-7 over stage 2 -> koh-ker-sculpt.png in WebGL!)
  { src: "koh_ker_stage_0_1798184962111.jpg", out: "koh-ker-stage-0.webp" },
  { src: "koh_ker_stage_1_1798184975520.jpg", out: "koh-ker-stage-1.webp" },
  { src: "koh_ker_stage_2_v2_1798185019720.jpg", out: "koh-ker-stage-2.webp" },
];

/**
 * Converts each raw 16:9 stage render into a clean, dark-feathered transparent PNG
 * matching the exact framing and oval soft-fade museum vignette of `*-sculpt.png`
 * so it floats seamlessly inside our 3D WebGL sanctuary without visible rectangular borders!
 */
async function processStageImage(srcName, outName) {
  const srcPath = path.join(ARTIFACTS, srcName);
  const outPath = path.join(OUT_DIR, outName);

  const w = 1280;
  const h = 720;

  const raw = await sharp(srcPath)
    .resize(w, h, { fit: "cover", kernel: "lanczos3" })
    .sharpen({ sigma: 0.7 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  const out = Buffer.from(raw);
  for (let py = 0; py < h; py++) {
    const ny = py / h;
    for (let px = 0; px < w; px++) {
      const nx = px / w;
      const idx = (py * w + px) * 4;

      // Soft oval feather matching the existing `-sculpt.png` floating museum dioramas
      const dx = (nx - 0.5) / 0.46;
      const dy = (ny - 0.53) / 0.44;
      const r = Math.hypot(dx, dy);

      let alpha = 1.0;
      if (r > 0.74) {
        const t = Math.min(1, (r - 0.74) / 0.28);
        alpha = 1 - t * t * (3 - 2 * t);
      }
      // Subtle extra feather at extreme screen borders
      if (nx < 0.05) alpha *= nx / 0.05;
      if (nx > 0.95) alpha *= (1 - nx) / 0.05;
      if (ny < 0.05) alpha *= ny / 0.05;
      if (ny > 0.95) alpha *= (1 - ny) / 0.05;

      out[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 92 })
    .toFile(outPath);

  const kb = (fs.statSync(outPath).size / 1024).toFixed(0);
  console.log(`Processed ${outName} (${kb} KB)`);
}

async function main() {
  for (const item of SOURCES) {
    await processStageImage(item.src, item.out);
  }
  console.log("All 11 construction stage PNGs processed cleanly!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
