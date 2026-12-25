export const PARTICLE_COUNT = 105000;

export interface ParticleCloud {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * 00 — Ancient Khmer Mandala / Astronomical Ring cloud (loading & dissolve)
 */
export function generateMandalaCloud(count = PARTICLE_COUNT): ParticleCloud {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const rand = createRng(802);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    let x = 0;
    let y = 0;
    let z = 0;
    let warmth = 0.5;

    if (t < 0.48) {
      const ringIdx = Math.floor(rand() * 6);
      const baseR = 0.55 + ringIdx * 0.42;
      const angle = rand() * Math.PI * 2;
      const radialSpread = (rand() - 0.5) * (0.07 + ringIdx * 0.012);
      const petal = Math.sin(angle * (12 + ringIdx * 4)) * 0.055;
      const r = baseR + radialSpread + petal;
      x = Math.cos(angle) * r;
      y = Math.sin(angle) * r;
      z = (rand() - 0.5) * 0.18;
      warmth = 0.52 + (ringIdx % 2) * 0.28;
    } else if (t < 0.82) {
      const petalCount = 16;
      const angle = rand() * Math.PI * 2;
      const lobe = Math.abs(Math.cos((angle * petalCount) / 2));
      const r = 0.25 + Math.pow(lobe, 0.72) * 2.25 * (0.45 + rand() * 0.55);
      x = Math.cos(angle) * r;
      y = Math.sin(angle) * r;
      z = (rand() - 0.5) * 0.26;
      warmth = 0.42 + lobe * 0.42;
    } else {
      const angle = rand() * Math.PI * 2;
      const r = 0.4 + Math.pow(rand(), 0.7) * 4.2;
      x = Math.cos(angle) * r;
      y = Math.sin(angle) * r;
      z = (rand() - 0.5) * 2.2;
      warmth = 0.32 + rand() * 0.4;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    colors[i * 3] = 0.55 + warmth * 0.28;
    colors[i * 3 + 1] = 0.45 + warmth * 0.22;
    colors[i * 3 + 2] = 0.30 + warmth * 0.14;
    sizes[i] = 0.6 + rand() * 1.1;
  }

  return { positions, colors, sizes };
}

/**
 * 01 — Hero Sovereign (Jayavarman VII / Bodhisattva Avalokiteshvara)
 * Dense 105,000 ultra-fine sandstone micro-grains preserving authentic photorealistic
 * weathered Angkor stone shading, serene Bayon smile, tiered mukuta crown, and jeweled collar,
 * with ~9% organic drifting sandstone & golden-dust motes around the silhouette.
 */
export async function generateHeroSovereignCloud(
  imageUrl = "/assets/hero/sovereign-sample.jpg",
  count = PARTICLE_COUNT
): Promise<ParticleCloud> {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const rand = createRng(1181);

  let imgData: ImageData | null = null;
  let w = 0;
  let h = 0;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imageUrl;
    });
    const canvas = document.createElement("canvas");
    w = 340;
    h = 356;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, w, h);
      imgData = ctx.getImageData(0, 0, w, h);
    }
  } catch {
    imgData = null;
  }

  if (imgData && w > 0 && h > 0) {
    const data = imgData.data;
    const corePoints: {
      x: number;
      y: number;
      z: number;
      r: number;
      g: number;
      b: number;
      lum: number;
      edgeDist: number;
    }[] = [];

    for (let py = 0; py < h; py++) {
      const ny = py / h; // 0 top -> 1 bottom
      for (let px = 0; px < w; px++) {
        const nx = px / w;

        // Exact anatomical bust envelope for crown, serene face, pendulous earlobes, collar, and shoulders
        const cx = nx - 0.5;
        let halfWidth = 0.22;
        if (ny < 0.17) {
          halfWidth = 0.045 + (ny / 0.17) * 0.165;
        } else if (ny < 0.53) {
          halfWidth = 0.23;
        } else if (ny < 0.63) {
          halfWidth = 0.145 + ((ny - 0.53) / 0.1) * 0.255;
        } else {
          halfWidth = 0.42;
        }

        const edgeDist = Math.abs(cx) / halfWidth;
        if (edgeDist > 1.04) continue;

        // Seamlessly reconstruct lower chest behind button box from neighboring natural stone
        let sampleX = px;
        let sampleY = py;
        const inButtonBox = ny > 0.72 && ny < 0.87 && nx > 0.25 && nx < 0.75;
        if (inButtonBox) {
          sampleY = Math.max(0, Math.floor((0.70 - (ny - 0.72) * 0.18) * h));
          sampleX = Math.min(w - 1, Math.max(0, px + Math.floor((rand() - 0.5) * 4)));
        }

        const idx = (sampleY * w + sampleX) * 4;
        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        // Filter dark backdrop cleanly while preserving sculpted stone shadow troughs inside the silhouette
        if (edgeDist > 0.76 && lum < 0.18) continue;
        if (lum < 0.095) continue;

        const cyl = Math.sqrt(Math.max(0, 1 - Math.min(1, edgeDist * edgeDist)));
        const zDepth = cyl * 0.88 + lum * 0.52 - 0.4;

        corePoints.push({
          x: (nx - 0.5) * 3.78,
          y: (0.5 - ny) * 3.98 - 0.58, // Tucked cleanly below the subtitle & KHMER EMPIRE header
          z: zDepth,
          r,
          g,
          b,
          lum,
          edgeDist,
        });
      }
    }

    const coreCount = Math.floor(count * 0.91);
    const haloCount = count - coreCount;

    if (corePoints.length > 0) {
      // Every valid sculptural pixel gets dense micro-grains so face, crown, and collar are unmistakably crisp
      for (let i = 0; i < coreCount; i++) {
        const p =
          i < corePoints.length
            ? corePoints[i]
            : corePoints[Math.floor(rand() * corePoints.length)];

        // Tight micro-jitter in core, slightly looser porous grain scatter near outer silhouette
        const porosity = p.edgeDist > 0.82 ? 0.032 : 0.009;
        positions[i * 3] = p.x + (rand() - 0.5) * porosity;
        positions[i * 3 + 1] = p.y + (rand() - 0.5) * porosity;
        positions[i * 3 + 2] = p.z + (rand() - 0.5) * 0.03;

        // Authentic weathered Angkor sandstone tones preserving facial shadows & golden rim light
        const grainVar = 0.94 + rand() * 0.14;
        colors[i * 3] = Math.min(0.95, p.r * 1.12 * grainVar);
        colors[i * 3 + 1] = Math.min(0.88, p.g * 1.08 * grainVar);
        colors[i * 3 + 2] = Math.min(0.74, p.b * 1.02 * grainVar);
        sizes[i] = p.edgeDist > 0.85 ? 0.65 + rand() * 0.95 : 0.92 + rand() * 0.72;
      }

      // 9% delicate drifting weathered sandstone & subtle golden-hour dust motes around shoulders & crown
      for (let i = 0; i < haloCount; i++) {
        const idx = coreCount + i;
        const p = corePoints[Math.floor(rand() * corePoints.length)];
        const driftAngle = rand() * Math.PI * 2;
        const driftDist = 0.06 + Math.pow(rand(), 1.85) * 1.25;

        positions[idx * 3] = p.x + Math.cos(driftAngle) * driftDist + 0.14 * driftDist;
        positions[idx * 3 + 1] = p.y + Math.sin(driftAngle) * driftDist * 0.75 + 0.16 * driftDist;
        positions[idx * 3 + 2] = p.z + (rand() - 0.5) * 0.9;

        const isGoldMote = rand() > 0.65;
        colors[idx * 3] = isGoldMote ? 0.86 : 0.62;
        colors[idx * 3 + 1] = isGoldMote ? 0.72 : 0.52;
        colors[idx * 3 + 2] = isGoldMote ? 0.44 : 0.36;
        sizes[idx] = 0.42 + rand() * 0.95;
      }

      return { positions, colors, sizes };
    }
  }

  return generateMandalaCloud(count);
}

function sampleBoxShell(
  rand: () => number,
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number
): [number, number, number] {
  const face = Math.floor(rand() * 6);
  const u = rand() - 0.5;
  const v = rand() - 0.5;
  switch (face) {
    case 0:
      return [cx + u * sx, cy + v * sy, cz + sz * 0.5];
    case 1:
      return [cx + u * sx, cy + v * sy, cz - sz * 0.5];
    case 2:
      return [cx + sx * 0.5, cy + v * sy, cz + u * sz];
    case 3:
      return [cx - sx * 0.5, cy + v * sy, cz + u * sz];
    case 4:
      return [cx + u * sx, cy + sy * 0.5, cz + v * sz];
    default:
      return [cx + u * sx, cy - sy * 0.5, cz + v * sz];
  }
}

/**
 * Architectural pillared colonnade gallery (walls + vaulted roof + individual square columns!)
 */
function sampleColonnadeGallery(
  rand: () => number,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  baseY: number,
  height: number,
  width: number,
  pillarCount: number
): [number, number, number] {
  const part = rand();
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz) || 1;
  const nx = -dz / len;
  const nz = dx / len;

  if (part < 0.36) {
    // Vaulted tiered sandstone roof ridge
    const t = rand();
    const across = (rand() - 0.5) * width * 1.18;
    const arch = Math.cos((across / (width * 0.6)) * Math.PI * 0.5) * height * 0.42;
    return [
      x0 + dx * t + nx * across,
      baseY + height + arch,
      z0 + dz * t + nz * across,
    ];
  } else if (part < 0.66) {
    // Stepped stone foundation plinth
    const t = rand();
    const across = (rand() - 0.5) * width * 1.12;
    return [
      x0 + dx * t + nx * across,
      baseY + rand() * height * 0.25,
      z0 + dz * t + nz * across,
    ];
  } else {
    // Individual rhythmic square sandstone pillars & inner bas-relief gallery wall
    if (rand() < 0.55) {
      const pIdx = Math.floor(rand() * pillarCount);
      const t = (pIdx + 0.5) / pillarCount;
      const side = rand() < 0.5 ? 0.42 : -0.42;
      return [
        x0 + dx * t + nx * width * side + (rand() - 0.5) * 0.045,
        baseY + height * (0.22 + rand() * 0.78),
        z0 + dz * t + nz * width * side + (rand() - 0.5) * 0.045,
      ];
    } else {
      const t = rand();
      return [
        x0 + dx * t + (rand() - 0.5) * 0.04,
        baseY + height * (0.2 + rand() * 0.8),
        z0 + dz * t + (rand() - 0.5) * 0.04,
      ];
    }
  }
}

/**
 * Iconic multi-tiered Khmer lotus-bud prang tower with horizontal stepped cornices & redented corners
 */
function sampleKhmerPrang(
  rand: () => number,
  cx: number,
  baseY: number,
  cz: number,
  radius: number,
  height: number,
  tiers = 9
): [number, number, number] {
  const h = Math.pow(rand(), 0.86); // 0 base -> 1 lotus finial
  const tierIndex = Math.floor(h * tiers);
  const tierLocal = (h * tiers) - tierIndex;

  // Classic ogival lotus-bud curvature with crisp stepped masonry ledges
  const env = Math.pow(1 - h * 0.92, 0.78);
  const corniceLedge = tierLocal < 0.28 ? 1.08 : 0.95;
  const r = radius * env * corniceLedge * (0.9 + rand() * 0.1);

  const angle = rand() * Math.PI * 2;
  // Redented cruciform Angkorian plan (20-cornered lotus cross-section)
  const redent = 0.84 + 0.11 * Math.abs(Math.cos(angle * 2)) + 0.05 * Math.abs(Math.cos(angle * 4));
  const y = baseY + h * height;

  return [
    cx + Math.cos(angle) * r * redent,
    y,
    cz + Math.sin(angle) * r * redent,
  ];
}

/**
 * 02 — Monument 01: ANGKOR WAT (105,000 architectural sandstone grains)
 * Matches concept 05: iconic 5 quincunx lotus-bud towers + stepped upper sanctuary
 * + pillared outer rectangular bas-relief enclosure + 4 corner & cardinal entrance gopuras!
 */
export function generateAngkorWatCloud(count = PARTICLE_COUNT): ParticleCloud {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const rand = createRng(1113);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    let x = 0,
      y = 0,
      z = 0;
    let detailBoost = 0.5;

    if (t < 0.21) {
      // Central supreme lotus-bud tower (Mount Meru)
      [x, y, z] = sampleKhmerPrang(rand, 0, 0.36, 0, 0.56, 1.88, 10);
      detailBoost = 0.85;
    } else if (t < 0.47) {
      // Four surrounding quincunx lotus-bud towers
      const c = Math.floor(rand() * 4);
      const sx = c % 2 === 0 ? -0.96 : 0.96;
      const sz = c < 2 ? -0.84 : 0.84;
      [x, y, z] = sampleKhmerPrang(rand, sx, 0.26, sz, 0.4, 1.32, 8);
      detailBoost = 0.72;
    } else if (t < 0.64) {
      // Elevated central Bakan terrace + inner colonnaded cloister galleries
      const p = rand();
      if (p < 0.45) {
        [x, y, z] = sampleBoxShell(rand, 0, 0.02, 0, 2.32, 0.48, 2.02);
      } else {
        const wall = Math.floor(rand() * 4);
        if (wall === 0) [x, y, z] = sampleColonnadeGallery(rand, -1.05, 0.94, 1.05, 0.94, 0.16, 0.36, 0.24, 12);
        else if (wall === 1) [x, y, z] = sampleColonnadeGallery(rand, -1.05, -0.94, 1.05, -0.94, 0.16, 0.36, 0.24, 12);
        else if (wall === 2) [x, y, z] = sampleColonnadeGallery(rand, 1.05, -0.94, 1.05, 0.94, 0.16, 0.36, 0.24, 10);
        else [x, y, z] = sampleColonnadeGallery(rand, -1.05, -0.94, -1.05, 0.94, 0.16, 0.36, 0.24, 10);
      }
      detailBoost = 0.62;
    } else if (t < 0.84) {
      // Grand outer rectangular bas-relief pillared colonnade enclosure (iconic wide low-slung Angkor silhouette!)
      const wall = Math.floor(rand() * 4);
      if (wall === 0) [x, y, z] = sampleColonnadeGallery(rand, -2.25, 1.85, 2.25, 1.85, -0.52, 0.42, 0.28, 26);
      else if (wall === 1) [x, y, z] = sampleColonnadeGallery(rand, -2.25, -1.85, 2.25, -1.85, -0.52, 0.42, 0.28, 26);
      else if (wall === 2) [x, y, z] = sampleColonnadeGallery(rand, 2.25, -1.85, 2.25, 1.85, -0.52, 0.42, 0.28, 22);
      else [x, y, z] = sampleColonnadeGallery(rand, -2.25, -1.85, -2.25, 1.85, -0.52, 0.42, 0.28, 22);
      detailBoost = 0.56;
    } else if (t < 0.94) {
      // Four outer corner towers, four cardinal entrance gopuras & stepped stone terrace slab
      const sub = rand();
      if (sub < 0.48) {
        const c = Math.floor(rand() * 4);
        const gx = c % 2 === 0 ? -2.25 : 2.25;
        const gz = c < 2 ? -1.85 : 1.85;
        [x, y, z] = sampleKhmerPrang(rand, gx, -0.35, gz, 0.24, 0.72, 5);
      } else if (sub < 0.76) {
        const side = Math.floor(rand() * 4);
        const gx = side === 2 ? 2.25 : side === 3 ? -2.25 : 0;
        const gz = side === 0 ? 1.85 : side === 1 ? -1.85 : 0;
        [x, y, z] = sampleKhmerPrang(rand, gx, -0.32, gz, 0.28, 0.82, 5);
      } else {
        // Stepped masonry foundation terrace
        [x, y, z] = sampleBoxShell(rand, 0, -0.62, 0, 4.7, 0.2, 3.9);
      }
      detailBoost = 0.52;
    } else {
      // Delicate eroding weathered sandstone dust motes drifting softly around the temple
      const a = rand() * Math.PI * 2;
      const r = 1.4 + rand() * 2.5;
      x = Math.cos(a) * r;
      y = -0.65 + rand() * 2.85;
      z = Math.sin(a) * r * 0.85;
      detailBoost = 0.88;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y - 0.05;
    positions[i * 3 + 2] = z;

    // Dramatic museum chiaroscuro lighting (warm golden-hour light from upper-right, deep earthy stone shadow on left)
    const directional = Math.max(0.28, Math.min(1.22, 0.62 + x * 0.17 + y * 0.24 + z * 0.08));
    const masonryNoise = 0.88 + rand() * 0.22;
    colors[i * 3] = Math.min(0.95, (0.62 + detailBoost * 0.22) * directional * masonryNoise);
    colors[i * 3 + 1] = Math.min(0.84, (0.50 + detailBoost * 0.18) * directional * masonryNoise);
    colors[i * 3 + 2] = Math.min(0.62, (0.33 + detailBoost * 0.12) * directional * masonryNoise);
    sizes[i] = t > 0.94 ? 0.45 + rand() * 0.85 : 0.72 + rand() * 0.85;
  }

  return { positions, colors, sizes };
}

/**
 * 03 — Monument 02: BAYON TEMPLE (105,000 architectural sandstone grains)
 */
export function generateBayonCloud(count = PARTICLE_COUNT): ParticleCloud {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const rand = createRng(1190);

  const towers: { x: number; z: number; baseY: number; r: number; h: number }[] = [
    { x: 0, z: 0, baseY: 0.32, r: 0.64, h: 1.92 },
  ];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.18;
    towers.push({ x: Math.cos(a) * 1.05, z: Math.sin(a) * 0.96, baseY: 0.1, r: 0.34, h: 1.32 });
  }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    towers.push({
      x: Math.cos(a) * 1.82,
      z: Math.sin(a) * 1.56,
      baseY: -0.3,
      r: 0.29,
      h: 0.98 + (k % 2) * 0.2,
    });
  }

  for (let i = 0; i < count; i++) {
    const t = i / count;
    let x = 0,
      y = 0,
      z = 0;
    let moss = 0.08;

    if (t < 0.65) {
      const tw = towers[Math.floor(rand() * towers.length)];
      const hf = rand();
      y = tw.baseY + hf * tw.h;
      const angle = rand() * Math.PI * 2;
      const crown = hf < 0.62 ? 0.94 + Math.sin(hf * Math.PI * 3) * 0.05 : (1 - (hf - 0.62) / 0.38) * 0.85 + 0.1;
      // Sculpted cardinal smiling face protrusions (forehead, nose, lips contour)
      const faceProtrusion = Math.pow(Math.max(0, Math.cos(angle * 4)), 2.5) * 0.16;
      const r = tw.r * (crown + faceProtrusion) * (0.9 + rand() * 0.1);
      x = tw.x + Math.cos(angle) * r;
      z = tw.z + Math.sin(angle) * r;
      moss = hf < 0.32 ? 0.22 : 0.06;
    } else if (t < 0.93) {
      const p = rand();
      if (p < 0.45) {
        const wall = Math.floor(rand() * 4);
        if (wall === 0) [x, y, z] = sampleColonnadeGallery(rand, -2.15, 1.75, 2.15, 1.75, -0.52, 0.42, 0.26, 22);
        else if (wall === 1) [x, y, z] = sampleColonnadeGallery(rand, -2.15, -1.75, 2.15, -1.75, -0.52, 0.42, 0.26, 22);
        else if (wall === 2) [x, y, z] = sampleColonnadeGallery(rand, 2.15, -1.75, 2.15, 1.75, -0.52, 0.42, 0.26, 18);
        else [x, y, z] = sampleColonnadeGallery(rand, -2.15, -1.75, -2.15, 1.75, -0.52, 0.42, 0.26, 18);
      } else {
        [x, y, z] = sampleBoxShell(rand, 0, -0.18, 0, 2.65, 0.62, 2.35);
      }
      moss = 0.24;
    } else {
      const a = rand() * Math.PI * 2;
      const r = 1.2 + rand() * 2.5;
      x = Math.cos(a) * r;
      y = -0.6 + rand() * 2.7;
      z = Math.sin(a) * r;
      moss = 0.14;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y - 0.05;
    positions[i * 3 + 2] = z;

    const directional = Math.max(0.3, Math.min(1.22, 0.62 + x * 0.17 + y * 0.24 + z * 0.08));
    const grain = 0.88 + rand() * 0.22;
    colors[i * 3] = Math.min(0.92, (0.64 - moss * 0.14) * directional * grain);
    colors[i * 3 + 1] = Math.min(0.88, (0.60 + moss * 0.16) * directional * grain);
    colors[i * 3 + 2] = Math.min(0.72, (0.45 + moss * 0.03) * directional * grain);
    sizes[i] = t > 0.93 ? 0.45 + rand() * 0.85 : 0.72 + rand() * 0.85;
  }

  return { positions, colors, sizes };
}

/**
 * 04 — Monument 03: BANTEAY SREI (105,000 rose-sandstone jewel grains)
 */
export function generateBanteaySreiCloud(count = PARTICLE_COUNT): ParticleCloud {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const rand = createRng(967);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    let x = 0,
      y = 0,
      z = 0;
    let rose = 0.65;

    if (t < 0.44) {
      // Three finely carved pink-sandstone prasat towers standing on the elevated T-platform
      const idx = Math.floor(rand() * 3);
      const tx = (idx - 1) * 0.98;
      const th = idx === 1 ? 1.88 : 1.54;
      const tr = idx === 1 ? 0.44 : 0.36;
      [x, y, z] = sampleKhmerPrang(rand, tx, 0.12, -0.35, tr, th, 9);
      rose = 0.82;
    } else if (t < 0.66) {
      // Twin ornate curved-roof Library pavilions with triangular gable pediments
      const side = rand() < 0.5 ? -1.42 : 1.42;
      if (rand() < 0.56) {
        [x, y, z] = sampleBoxShell(rand, side, -0.14, 0.88, 0.68, 0.56, 1.05);
      } else {
        const u = rand() - 0.5;
        const v = rand() - 0.5;
        const arch = Math.cos(u * Math.PI) * 0.38;
        x = side + u * 0.74;
        y = 0.14 + arch;
        z = 0.88 + v * 1.12;
      }
      rose = 0.72;
    } else if (t < 0.93) {
      const p = rand();
      if (p < 0.38) {
        [x, y, z] = sampleBoxShell(rand, 0, -0.22, -0.35, 3.15, 0.44, 1.38);
      } else if (p < 0.65) {
        // Ornate Eastern entrance gopura & carved perimeter balustrade
        const wall = Math.floor(rand() * 4);
        if (wall === 0) [x, y, z] = sampleColonnadeGallery(rand, -2.05, 1.65, 2.05, 1.65, -0.54, 0.36, 0.22, 18);
        else if (wall === 1) [x, y, z] = sampleColonnadeGallery(rand, -2.05, -1.55, 2.05, -1.55, -0.54, 0.36, 0.22, 18);
        else if (wall === 2) [x, y, z] = sampleColonnadeGallery(rand, 2.05, -1.55, 2.05, 1.65, -0.54, 0.36, 0.22, 14);
        else [x, y, z] = sampleColonnadeGallery(rand, -2.05, -1.55, -2.05, 1.65, -0.54, 0.36, 0.22, 14);
      } else {
        [x, y, z] = sampleBoxShell(rand, 0, -0.62, 0.05, 4.3, 0.18, 3.4);
      }
      rose = 0.56;
    } else {
      const a = rand() * Math.PI * 2;
      const r = 1.2 + rand() * 2.4;
      x = Math.cos(a) * r;
      y = -0.6 + rand() * 2.6;
      z = Math.sin(a) * r;
      rose = 0.85;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y - 0.05;
    positions[i * 3 + 2] = z;

    const directional = Math.max(0.3, Math.min(1.22, 0.62 + x * 0.17 + y * 0.24 + z * 0.08));
    const grain = 0.88 + rand() * 0.22;
    colors[i * 3] = Math.min(0.96, (0.72 + rose * 0.18) * directional * grain);
    colors[i * 3 + 1] = Math.min(0.80, (0.48 + rose * 0.13) * directional * grain);
    colors[i * 3 + 2] = Math.min(0.68, (0.39 + rose * 0.11) * directional * grain);
    sizes[i] = t > 0.93 ? 0.45 + rand() * 0.85 : 0.72 + rand() * 0.85;
  }

  return { positions, colors, sizes };
}
