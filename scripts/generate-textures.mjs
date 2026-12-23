/**
 * Generates local, verified, equirectangular Earth textures from Natural Earth 50m
 * public-domain vector data (via world-atlas + topojson-client) and spherical 3D fBm.
 *
 * Output files in public/textures/:
 *   - earth-day.png       (2048x1024) Day albedo with ocean bathymetry & realistic biomes
 *   - earth-night.png     (1024x512)  Night-side city lights masked strictly to land
 *   - earth-specular.png  (1024x512)  Ocean specular glint mask
 *   - earth-clouds.png    (1024x512)  Seamless spherical cloud cover (alpha in RGBA)
 *
 * License attribution:
 *   Land coastlines: Natural Earth (Public Domain) via world-atlas (ISC)
 *   Procedural shading & clouds: Original EarthLab synthesis (MIT)
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PNG } from 'pngjs';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const landAtlas = require('world-atlas/land-50m.json');

const OUT_DIR = path.resolve(process.cwd(), 'public/textures');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---- Fast deterministic 3D value noise (seamless on a sphere) ----
function hash3(x, y, z) {
  let h =
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function noise3(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const zf = smooth(z - zi);

  const c000 = hash3(xi, yi, zi);
  const c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi);
  const c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1);
  const c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1);
  const c111 = hash3(xi + 1, yi + 1, zi + 1);

  return lerp(
    lerp(lerp(c000, c100, xf), lerp(c010, c110, xf), yf),
    lerp(lerp(c001, c101, xf), lerp(c011, c111, xf), yf),
    zf
  );
}

function fbm3(x, y, z, octaves = 5) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

function gaussian2D(lat, lon, cLat, cLon, sLat, sLon) {
  let dLon = lon - cLon;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const dLat = lat - cLat;
  return Math.exp(-0.5 * ((dLat * dLat) / (sLat * sLat) + (dLon * dLon) / (sLon * sLon)));
}

// ---- Scanline polygon rasterizer for equirectangular land mask ----
function rasterizeLandMask(geojson, width, height) {
  const mask = new Uint8Array(width * height);
  // Collect all rings in pixel space grouped by polygon
  const polygons = [];

  for (const feat of geojson.features) {
    const geom = feat.geometry;
    if (!geom) continue;
    const polyList = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    for (const rings of polyList) {
      polygons.push(rings);
    }
  }

  for (const rings of polygons) {
    // Convert rings to edge arrays, unwrapping antimeridian jumps cleanly
    // so polygons crossing ±180° (Chukchi, Wrangel, Fiji) never streak across the map.
    const edges = [];
    let minY = height;
    let maxY = -1;

    for (const ring of rings) {
      if (ring.length < 3) continue;
      // Compute unwrapped longitudes relative to first vertex
      const unwrapped = [[ring[0][0], ring[0][1]]];
      for (let i = 1; i < ring.length; i++) {
        let lon = ring[i][0];
        const prevLon = unwrapped[i - 1][0];
        while (lon - prevLon > 180) lon -= 360;
        while (lon - prevLon < -180) lon += 360;
        unwrapped.push([lon, ring[i][1]]);
      }

      let minLon = Infinity;
      let maxLon = -Infinity;
      for (const p of unwrapped) {
        if (p[0] < minLon) minLon = p[0];
        if (p[0] > maxLon) maxLon = p[0];
      }

      // Handle Antarctica polar cap ring (wraps full 360° around the South Pole)
      if (maxLon - minLon > 350) {
        let sumLat = 0;
        for (const p of ring) sumLat += p[1];
        if (sumLat / ring.length < -50) {
          // For each longitude column, record the northernmost coastline latitude
          const colMaxLat = new Float32Array(width).fill(-90);
          for (let i = 0; i < ring.length - 1; i++) {
            let [lon1, lat1] = ring[i];
            let [lon2, lat2] = ring[i + 1];
            if (Math.abs(lon2 - lon1) > 180) {
              if (lon1 > lon2) lon2 += 360;
              else lon1 += 360;
            }
            const x1 = ((lon1 + 180) / 360) * width;
            const x2 = ((lon2 + 180) / 360) * width;
            const steps = Math.max(1, Math.ceil(Math.abs(x2 - x1)));
            for (let s = 0; s <= steps; s++) {
              const t = s / steps;
              const cx = ((Math.round(lerp(x1, x2, t)) % width) + width) % width;
              const clat = lerp(lat1, lat2, t);
              if (clat > colMaxLat[cx]) colMaxLat[cx] = clat;
            }
          }
          // Fill downward from coastline to South Pole
          for (let x = 0; x < width; x++) {
            if (colMaxLat[x] <= -89.9) continue;
            const yTop = clamp(Math.floor(((90 - colMaxLat[x]) / 180) * height), 0, height - 1);
            for (let y = yTop; y < height; y++) {
              mask[y * width + x] = 1;
            }
          }
        }
        continue;
      }

      for (let i = 0; i < unwrapped.length - 1; i++) {
        const [lon1, lat1] = unwrapped[i];
        const [lon2, lat2] = unwrapped[i + 1];
        const x1 = ((lon1 + 180) / 360) * width;
        const y1 = ((90 - lat1) / 180) * height;
        const x2 = ((lon2 + 180) / 360) * width;
        const y2 = ((90 - lat2) / 180) * height;

        if (y1 === y2) continue;
        const yLo = Math.min(y1, y2);
        const yHi = Math.max(y1, y2);
        if (yLo < minY) minY = yLo;
        if (yHi > maxY) maxY = yHi;
        edges.push({ x1, y1, x2, y2, yLo, yHi });
      }
    }

    if (edges.length < 3) continue;
    const rStart = Math.max(0, Math.floor(minY));
    const rEnd = Math.min(height - 1, Math.ceil(maxY));

    for (let y = rStart; y <= rEnd; y++) {
      const sy = y + 0.5;
      const xs = [];
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (sy >= e.yLo && sy < e.yHi) {
          const t = (sy - e.y1) / (e.y2 - e.y1);
          xs.push(e.x1 + t * (e.x2 - e.x1));
        }
      }
      if (xs.length < 2 || xs.length % 2 !== 0) continue;
      xs.sort((a, b) => a - b);
      const rowOffset = y * width;
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xStart = Math.floor(xs[i]);
        const xEnd = Math.ceil(xs[i + 1]);
        for (let x = xStart; x <= xEnd; x++) {
          const wx = ((x % width) + width) % width;
          mask[rowOffset + wx] = 1;
        }
      }
    }
  }

  // Fill Antarctica solidly south of -84.2°
  for (let y = Math.floor(((90 - -84.2) / 180) * height); y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      mask[rowOffset + x] = 1;
    }
  }

  // Open Arctic Ocean above 83.8°N
  const arcticCutoff = Math.floor(((90 - 83.8) / 180) * height);
  for (let y = 0; y < arcticCutoff; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      mask[rowOffset + x] = 0;
    }
  }

  return mask;
}

// Separable box blur on float array for coastal shelf & inland tinting
function computeCoastalField(mask, width, height, radius) {
  const src = new Float32Array(width * height);
  for (let i = 0; i < mask.length; i++) src[i] = mask[i];

  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);
  const inv = 1 / (radius * 2 + 1);

  // Horizontal pass (wraps around longitude!)
  for (let y = 0; y < height; y++) {
    const row = y * width;
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      const kx = ((k % width) + width) % width;
      sum += src[row + kx];
    }
    for (let x = 0; x < width; x++) {
      tmp[row + x] = sum * inv;
      const outX = ((x - radius) % width + width) % width;
      const inX = (x + radius + 1) % width;
      sum += src[row + inX] - src[row + outX];
    }
  }

  // Vertical pass (clamped at poles)
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      const ky = clamp(k, 0, height - 1);
      sum += tmp[ky * width + x];
    }
    for (let y = 0; y < height; y++) {
      dst[y * width + x] = sum * inv;
      const outY = clamp(y - radius, 0, height - 1);
      const inY = clamp(y + radius + 1, 0, height - 1);
      sum += tmp[inY * width + x] - tmp[outY * width + x];
    }
  }

  return dst;
}

function mixRgb(a, b, t) {
  const ct = clamp(t, 0, 1);
  return [
    a[0] + (b[0] - a[0]) * ct,
    a[1] + (b[1] - a[1]) * ct,
    a[2] + (b[2] - a[2]) * ct,
  ];
}

// Major real-world desert regions for biome accuracy
const DESERTS = [
  [23, 12, 7.5, 22],     // Sahara
  [23, 47, 7, 10],       // Arabian
  [41, 95, 6, 16],       // Gobi / Taklamakan
  [36, 60, 6, 10],       // Iranian / Central Asia
  [27, 70, 4.5, 4.5],    // Thar (NW India)
  [-24, 133, 6.5, 13],   // Australian Outback
  [-24, 19, 5, 5],       // Kalahari / Namib
  [33, -112, 5.5, 8],    // Sonora / Mojave
  [-24, -69, 6, 3.5],    // Atacama
];

// Major mountain ranges for subtle topographic relief
const MOUNTAINS = [
  [31, 86, 4.5, 14],     // Himalaya / Tibetan Plateau
  [46, 10, 2.5, 7],      // Alps
  [41, -108, 12, 5.5],   // Rockies
  [-18, -70, 18, 3.5],   // Andes
  [8, 39, 5.5, 4],       // Ethiopian Highlands
  [36, -116, 4, 3.5],    // Sierra Nevada
];

// Real-world major urban / city-light corridors
const CITY_CLUSTERS = [
  // North America
  [40.7, -74.0, 2.2, 3.5, 1.0],
  [39.0, -84.0, 3.5, 6.0, 0.72],
  [34.0, -118.2, 2.2, 2.8, 0.88],
  [37.7, -122.4, 1.8, 2.0, 0.72],
  [41.8, -87.6, 2.4, 3.4, 0.78],
  [30.0, -95.0, 2.8, 4.5, 0.68],
  [26.0, -80.2, 1.8, 2.0, 0.66],
  [43.6, -79.4, 1.6, 3.0, 0.68],
  [19.4, -99.1, 2.0, 2.5, 0.72],
  // Europe
  [51.5, -0.5, 2.2, 2.8, 0.95],
  [49.5, 6.5, 3.2, 5.5, 0.92],
  [45.0, 11.0, 2.6, 4.5, 0.82],
  [40.4, -3.7, 2.4, 3.2, 0.65],
  [52.2, 21.0, 2.8, 4.5, 0.62],
  [55.7, 37.6, 2.4, 3.6, 0.74],
  [41.0, 29.0, 1.8, 2.4, 0.65],
  // Nile & Middle East
  [30.0, 31.2, 1.5, 1.6, 0.9],
  [25.2, 55.3, 1.8, 2.5, 0.72],
  [24.7, 46.7, 1.8, 2.4, 0.58],
  // India & South Asia
  [28.6, 77.2, 2.8, 4.2, 1.0],
  [25.5, 84.5, 2.2, 4.5, 0.88],
  [19.1, 72.9, 2.8, 2.8, 0.86],
  [13.0, 79.0, 3.2, 2.8, 0.76],
  [22.6, 88.3, 2.0, 2.4, 0.82],
  [31.5, 74.3, 2.0, 2.5, 0.74],
  // East & Southeast Asia
  [39.9, 116.4, 3.2, 4.5, 0.94],
  [31.2, 121.5, 3.4, 3.8, 0.98],
  [23.1, 113.3, 2.6, 3.2, 0.94],
  [35.7, 139.7, 2.4, 2.6, 1.0],
  [37.5, 127.0, 1.8, 1.8, 0.88],
  [13.7, 100.5, 2.2, 2.4, 0.62],
  [3.1, 101.7, 1.6, 2.0, 0.62],
  [-6.2, 106.8, 1.6, 3.5, 0.68],
  [14.6, 121.0, 1.6, 1.6, 0.58],
  // Australia
  [-33.8, 151.2, 1.6, 1.8, 0.72],
  [-37.8, 145.0, 1.5, 1.8, 0.65],
  [-27.5, 153.0, 1.5, 1.4, 0.56],
  [-31.9, 115.8, 1.2, 1.2, 0.52],
  // South America & Africa
  [-23.5, -46.6, 2.4, 3.2, 0.84],
  [-34.6, -58.4, 1.8, 2.0, 0.68],
  [-26.2, 28.0, 2.0, 2.4, 0.62],
  [6.5, 3.4, 1.8, 2.2, 0.55],
];

function writePng(filename, width, height, data) {
  const png = new PNG({ width, height, colorType: 6 });
  png.data = Buffer.from(data);
  const fullPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(fullPath, PNG.sync.write(png));
  const kb = (fs.statSync(fullPath).size / 1024).toFixed(1);
  console.log(`Generated ${filename} (${width}x${height}, ${kb} KB)`);
}

function main() {
  console.log('Extracting Natural Earth 50m land polygons...');
  const landGeo = feature(landAtlas, landAtlas.objects.land);

  // ---- 1. DAY ALBEDO (2048x1024) ----
  const W = 2048;
  const H = 1024;
  console.log('Rasterizing 2048x1024 land mask...');
  const landMask = rasterizeLandMask(landGeo, W, H);
  console.log('Computing coastal bathymetry field...');
  const coastalField = computeCoastalField(landMask, W, H, 14);
  const fineCoastal = computeCoastalField(landMask, W, H, 4);

  const dayData = new Uint8Array(W * H * 4);

  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);
    const latRad = (lat * Math.PI) / 180;
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);

    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;
      const lon = u * 360 - 180;
      const lonRad = (lon * Math.PI) / 180;

      const sx = cosLat * Math.cos(lonRad);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lonRad);

      const idx = y * W + x;
      const isLand = landMask[idx] === 1;
      const coast = coastalField[idx];
      const fCoast = fineCoastal[idx];
      const pIdx = idx * 4;

      const nLarge = fbm3(sx * 3.1 + 1.2, sy * 3.1 - 0.7, sz * 3.1 + 2.4, 4);
      const nDetail = fbm3(sx * 14.0, sy * 14.0, sz * 14.0, 3);

      let rgb;
      if (!isLand) {
        // Ocean bathymetry: deep abyssal blue to vibrant coastal continental shelf
        const shelf = clamp(coast * 1.9 + fCoast * 0.55, 0, 1);
        const deepOcean = [7, 24, 52];
        const midOcean = [11, 46, 86];
        const shallowShelf = [24, 96, 134];
        const trenchVar = (nLarge - 0.5) * 0.25;
        rgb = mixRgb(deepOcean, midOcean, clamp(0.45 + trenchVar + shelf * 0.5, 0, 1));
        if (shelf > 0.22) {
          rgb = mixRgb(rgb, shallowShelf, clamp((shelf - 0.22) * 1.05, 0, 0.75));
        }
        // Subtle Arctic sea ice hint near North Pole (soft smooth transition)
        const iceLat = 82.0 + (nLarge - 0.5) * 4.0;
        if (lat > iceLat) {
          const tIce = smooth(clamp((lat - iceLat) / 6.0, 0, 1));
          rgb = mixRgb(rgb, [182, 206, 228], tIce * 0.62);
        }
      } else {
        // Biome synthesis for land
        const rainforest = [22, 68, 36];
        const temperate = [48, 86, 46];
        const savanna = [106, 114, 62];
        const desert = [174, 146, 102];
        const boreal = [52, 74, 50];
        const tundra = [112, 118, 106];
        const ice = [220, 230, 240];
        const rock = [116, 108, 98];

        // Continuous smooth latitude vegetation gradient (zero seam lines)
        const latWarp = absLat + (nLarge - 0.5) * 9.0;
        const stops = [
          { lat: 0, col: rainforest },
          { lat: 10, col: rainforest },
          { lat: 24, col: savanna },
          { lat: 40, col: temperate },
          { lat: 56, col: boreal },
          { lat: 67, col: tundra },
          { lat: 76, col: ice },
          { lat: 95, col: ice },
        ];
        rgb = stops[stops.length - 1].col;
        for (let s = 0; s < stops.length - 1; s++) {
          if (latWarp <= stops[s + 1].lat) {
            const t = smooth(clamp((latWarp - stops[s].lat) / (stops[s + 1].lat - stops[s].lat), 0, 1));
            rgb = mixRgb(stops[s].col, stops[s + 1].col, t);
            break;
          }
        }

        // Real-world deserts
        let arid = 0;
        for (let i = 0; i < DESERTS.length; i++) {
          const [dLat, dLon, sLat, sLon] = DESERTS[i];
          const w = gaussian2D(lat, lon, dLat, dLon, sLat, sLon);
          if (w > arid) arid = w;
        }
        arid = clamp(arid * (0.85 + nLarge * 0.45), 0, 1);
        if (arid > 0.12) {
          rgb = mixRgb(rgb, desert, clamp((arid - 0.1) * 1.18, 0, 0.94));
        }

        // Greenland ice sheet (smooth Gaussian, zero box edge)
        const gWeight = gaussian2D(lat, lon, 72.5, -42, 7.5, 11.5);
        if (gWeight > 0.05) {
          rgb = mixRgb(rgb, ice, smooth(clamp((gWeight - 0.05) * 1.65, 0, 1)) * 0.96);
        }

        // Antarctica full ice cap
        if (lat < -63) {
          rgb = mixRgb(rgb, ice, clamp((-63 - lat) / 6, 0, 0.98));
        }

        // Major mountain relief & high-altitude snow hints
        let mtn = 0;
        for (let i = 0; i < MOUNTAINS.length; i++) {
          const [mLat, mLon, sLat, sLon] = MOUNTAINS[i];
          const w = gaussian2D(lat, lon, mLat, mLon, sLat, sLon);
          if (w > mtn) mtn = w;
        }
        if (mtn > 0.18) {
          const ridge = clamp((mtn - 0.18) * (0.7 + nDetail * 0.8), 0, 0.85);
          rgb = mixRgb(rgb, rock, ridge * 0.72);
          if (ridge > 0.58) {
            rgb = mixRgb(rgb, ice, (ridge - 0.58) * 1.3);
          }
        }

        // Subtle organic surface variation + crisp coastline brightening
        const relief = (nDetail - 0.5) * 26 + (nLarge - 0.5) * 18;
        const edgeShade = (fCoast - 0.85) * 28;
        rgb = [
          clamp(rgb[0] + relief + edgeShade, 8, 245),
          clamp(rgb[1] + relief + edgeShade, 10, 247),
          clamp(rgb[2] + relief * 0.8 + edgeShade, 12, 250),
        ];
      }

      dayData[pIdx] = rgb[0];
      dayData[pIdx + 1] = rgb[1];
      dayData[pIdx + 2] = rgb[2];
      dayData[pIdx + 3] = 255;
    }
  }

  writePng('earth-day.png', W, H, dayData);

  // ---- 2. SPECULAR MASK (1024x512) & 3. NIGHT LIGHTS (1024x512) ----
  const SW = 1024;
  const SH = 512;
  const specData = new Uint8Array(SW * SH * 4);
  const nightData = new Uint8Array(SW * SH * 4);

  for (let y = 0; y < SH; y++) {
    const v = (y + 0.5) / SH;
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);
    const latRad = (lat * Math.PI) / 180;
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);

    for (let x = 0; x < SW; x++) {
      const u = (x + 0.5) / SW;
      const lon = u * 360 - 180;
      const lonRad = (lon * Math.PI) / 180;

      // Sample 2x2 land mask from day resolution
      const sx0 = x * 2;
      const sy0 = y * 2;
      const isLand =
        landMask[sy0 * W + sx0] +
          landMask[sy0 * W + sx0 + 1] +
          landMask[(sy0 + 1) * W + sx0] +
          landMask[(sy0 + 1) * W + sx0 + 1] >=
        2;

      const idx = (y * SW + x) * 4;

      // Specular map: shiny ocean, matte land, slightly glossy polar ice
      let specVal = isLand ? (absLat > 68 ? 55 : 18) : 225;
      specData[idx] = specVal;
      specData[idx + 1] = specVal;
      specData[idx + 2] = specVal;
      specData[idx + 3] = 255;

      // Night city lights strictly on land
      let light = 0;
      if (isLand && absLat < 68) {
        const px = cosLat * Math.cos(lonRad);
        const py = sinLat;
        const pz = cosLat * Math.sin(lonRad);
        const speckle = fbm3(px * 48 + 5.1, py * 48 - 2.3, pz * 48 + 1.7, 3);
        const fineSpark = hash3(x * 13 + 7, y * 17 + 3, 29);

        let urban = 0;
        for (let i = 0; i < CITY_CLUSTERS.length; i++) {
          const [cLat, cLon, sLat, sLon, intensity] = CITY_CLUSTERS[i];
          const g = gaussian2D(lat, lon, cLat, cLon, sLat, sLon) * intensity;
          if (g > urban) urban = g;
        }
        if (urban > 0.04) {
          const web = smooth(clamp((speckle - 0.34) / 0.36, 0, 1));
          const highwayGlow = urban * (0.35 + web * 1.15);
          const pointCity =
            fineSpark > 0.86 - urban * 0.34 ? urban * (0.85 + fineSpark * 0.9) : 0;
          light = clamp(highwayGlow * 0.72 + pointCity * 0.95, 0, 1);
        }
      }

      nightData[idx] = Math.round(Math.min(255, light * 255));
      nightData[idx + 1] = Math.round(Math.min(255, light * 208));
      nightData[idx + 2] = Math.round(Math.min(255, light * 126));
      nightData[idx + 3] = 255;
    }
  }

  writePng('earth-specular.png', SW, SH, specData);
  writePng('earth-night.png', SW, SH, nightData);

  // ---- 4. SEAMLESS SPHERICAL CLOUD LAYER (1024x512) ----
  const cloudData = new Uint8Array(SW * SH * 4);
  for (let y = 0; y < SH; y++) {
    const v = (y + 0.5) / SH;
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);
    const latRad = (lat * Math.PI) / 180;
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);

    // Subtle real-world cloud bands: ITCZ near equator, storm tracks near 45-60°, clearer subtropics ~22°
    const bandWeight =
      0.16 * Math.exp(-Math.pow(absLat / 10, 2)) +
      0.18 * Math.exp(-Math.pow((absLat - 50) / 16, 2)) -
      0.08 * Math.exp(-Math.pow((absLat - 24) / 9, 2));

    for (let x = 0; x < SW; x++) {
      const u = (x + 0.5) / SW;
      const lon = u * 360 - 180;
      const lonRad = (lon * Math.PI) / 180;

      // Slight swirl warp for realistic cyclonic filaments
      const wx = cosLat * Math.cos(lonRad) * 2.9;
      const wy = sinLat * 3.8;
      const wz = cosLat * Math.sin(lonRad) * 2.9;

      const swirl = fbm3(wx + 4.1, wy - 1.3, wz + 2.7, 3) - 0.5;
      const c = fbm3(wx + swirl * 1.7, wy + swirl * 0.7, wz - swirl * 1.7, 5);
      const wisps = fbm3(wx * 2.4 - swirl, wy * 2.4, wz * 2.4 + swirl, 3);
      const combined = c * 0.72 + wisps * 0.28 + bandWeight * 0.65;
      const alpha = smooth(clamp((combined - 0.48) / 0.26, 0, 1));

      const idx = (y * SW + x) * 4;
      cloudData[idx] = 242;
      cloudData[idx + 1] = 247;
      cloudData[idx + 2] = 255;
      cloudData[idx + 3] = Math.round(alpha * 185);
    }
  }

  writePng('earth-clouds.png', SW, SH, cloudData);
  console.log('All EarthLab textures generated successfully.');
}

main();
