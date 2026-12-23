/**
 * Generates:
 *  1. public/textures/earth-borders.png (4096x2048 transparent RGBA border overlay from Natural Earth 50m)
 *  2. public/data/countries.json        (177 countries with centroids, metadata & polygon rings for
 *                                        instant offline point-in-polygon lookup + glowing 3D outlines)
 *
 * Source data: Natural Earth (Public Domain) via world-atlas (ISC)
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PNG } from 'pngjs';
import { feature, mesh } from 'topojson-client';

const require = createRequire(import.meta.url);
const atlas50 = require('world-atlas/countries-50m.json');
const atlas110 = require('world-atlas/countries-110m.json');

const TEX_DIR = path.resolve(process.cwd(), 'public/textures');
const DATA_DIR = path.resolve(process.cwd(), 'public/data');
fs.mkdirSync(TEX_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

// Curated authoritative metadata for major countries across all continents
const COUNTRY_META = {
  'India': { continent: 'Asia', capital: 'New Delhi', pop: '1.44B', area: '3.29M km²', summary: 'South Asian peninsula spanning the Himalayas to the Indian Ocean; crossed by the Tropic of Cancer, driving powerful seasonal monsoons.' },
  'China': { continent: 'Asia', capital: 'Beijing', pop: '1.41B', area: '9.60M km²', summary: 'Vast East Asian nation ranging from the Tibetan Plateau and Gobi Desert to humid subtropical coasts along the Pacific.' },
  'Japan': { continent: 'Asia', capital: 'Tokyo', pop: '124M', area: '378K km²', summary: 'Volcanic island archipelago along the Pacific Ring of Fire, experiencing four distinct temperate seasons.' },
  'Indonesia': { continent: 'Asia', capital: 'Jakarta', pop: '279M', area: '1.90M km²', summary: 'Largest archipelagic state spanning the Equator across over 17,000 islands with ~12 hours of daylight year-round.' },
  'Russia': { continent: 'Europe / Asia', capital: 'Moscow', pop: '144M', area: '17.1M km²', summary: 'Largest country on Earth by land area, stretching across 11 time zones from Europe into Arctic Siberia.' },
  'Saudi Arabia': { continent: 'Asia', capital: 'Riyadh', pop: '37M', area: '2.15M km²', summary: 'Desert kingdom occupying most of the Arabian Peninsula beneath the descending subtropical high-pressure belt.' },
  'Pakistan': { continent: 'Asia', capital: 'Islamabad', pop: '245M', area: '882K km²', summary: 'Connects the Karakoram and Himalayan peaks to the Indus River plain and Arabian Sea.' },
  'South Korea': { continent: 'Asia', capital: 'Seoul', pop: '51.7M', area: '100K km²', summary: 'Temperate East Asian peninsula brightly illuminated along the night terminator.' },
  'Thailand': { continent: 'Asia', capital: 'Bangkok', pop: '71.8M', area: '513K km²', summary: 'Tropical Southeast Asian kingdom shaped by wet and dry monsoon seasons.' },
  'Vietnam': { continent: 'Asia', capital: 'Hanoi', pop: '100M', area: '331K km²', summary: 'Long coastal nation running from subtropical highlands to the tropical Mekong Delta.' },
  'Iran': { continent: 'Asia', capital: 'Tehran', pop: '89M', area: '1.65M km²', summary: 'Highland plateau framed by the Zagros and Alborz mountain ranges.' },
  'Turkey': { continent: 'Asia / Europe', capital: 'Ankara', pop: '85M', area: '784K km²', summary: 'Transcontinental bridge linking Anatolia and the Balkans between the Mediterranean and Black Seas.' },
  'Philippines': { continent: 'Asia', capital: 'Manila', pop: '115M', area: '300K km²', summary: 'Tropical western Pacific archipelago shaped by trade winds and seasonal typhoons.' },
  'Nepal': { continent: 'Asia', capital: 'Kathmandu', pop: '31M', area: '147K km²', summary: 'Mountain nation encompassing Mount Everest and eight of the ten highest peaks on Earth.' },
  'United States of America': { continent: 'North America', capital: 'Washington, D.C.', pop: '335M', area: '9.83M km²', summary: 'Spans subtropical Florida to Arctic Alaska; mid-latitude noon solar altitude shifts 46.9° between solstices.' },
  'Canada': { continent: 'North America', capital: 'Ottawa', pop: '41M', area: '9.98M km²', summary: 'Second-largest nation on Earth, with vast boreal forests, tundra, and long northern summer twilights.' },
  'Mexico': { continent: 'North America', capital: 'Mexico City', pop: '129M', area: '1.96M km²', summary: 'Crossed by the Tropic of Cancer, bridging North America’s deserts with Central America’s tropics.' },
  'Greenland': { continent: 'North America', capital: 'Nuuk', pop: '57K', area: '2.17M km²', summary: 'World’s largest island, mostly inside the Arctic Circle — experiencing polar day in June and polar night in December.' },
  'Brazil': { continent: 'South America', capital: 'Brasília', pop: '216M', area: '8.52M km²', summary: 'Contains the largest share of the Amazon rainforest and spans both the Equator and the Tropic of Capricorn.' },
  'Argentina': { continent: 'South America', capital: 'Buenos Aires', pop: '46M', area: '2.78M km²', summary: 'Southern Cone nation extending from subtropical plains down to sub-Antarctic Patagonia and Tierra del Fuego.' },
  'Chile': { continent: 'South America', capital: 'Santiago', pop: '19.6M', area: '756K km²', summary: 'Remarkably long Andean coastal country stretching from the arid Atacama Desert to glacial fjords.' },
  'Peru': { continent: 'South America', capital: 'Lima', pop: '34M', area: '1.29M km²', summary: 'Pacific coast, towering Andes peaks, and western Amazon basin just south of the Equator.' },
  'Colombia': { continent: 'South America', capital: 'Bogotá', pop: '52M', area: '1.14M km²', summary: 'Straddles the Equator with coastlines on both the Pacific Ocean and Caribbean Sea.' },
  'United Kingdom': { continent: 'Europe', capital: 'London', pop: '68M', area: '243K km²', summary: 'High mid-latitude archipelago (50°–60°N) moderated by the North Atlantic Current, with 16+ hour June days.' },
  'France': { continent: 'Europe', capital: 'Paris', pop: '68M', area: '551K km²', summary: 'Western European nation bordered by the Atlantic, Mediterranean, Alps, and Pyrenees.' },
  'Germany': { continent: 'Europe', capital: 'Berlin', pop: '84M', area: '357K km²', summary: 'Central European powerhouse with dense urban lighting corridors across the Rhine-Ruhr and Berlin.' },
  'Italy': { continent: 'Europe', capital: 'Rome', pop: '59M', area: '301K km²', summary: 'Mediterranean peninsula extending from the snow-capped Alps to sunny Sicily.' },
  'Spain': { continent: 'Europe', capital: 'Madrid', pop: '48M', area: '506K km²', summary: 'Iberian nation spanning semi-arid interior plateaus and mild coastal climates.' },
  'Norway': { continent: 'Europe', capital: 'Oslo', pop: '5.5M', area: '385K km²', summary: 'Crosses the Arctic Circle where coastal towns enjoy weeks of uninterrupted Midnight Sun in summer.' },
  'Sweden': { continent: 'Europe', capital: 'Stockholm', pop: '10.5M', area: '450K km²', summary: 'Nordic country stretching into Lapland above the Arctic Circle with dramatic seasonal daylight shifts.' },
  'Finland': { continent: 'Europe', capital: 'Helsinki', pop: '5.6M', area: '338K km²', summary: 'Northern European land of thousands of lakes, subarctic forests, and vivid winter twilight.' },
  'Iceland': { continent: 'Europe', capital: 'Reykjavík', pop: '390K', area: '103K km²', summary: 'Volcanic island on the Mid-Atlantic Ridge just south of the Arctic Circle.' },
  'Poland': { continent: 'Europe', capital: 'Warsaw', pop: '38M', area: '313K km²', summary: 'Central European plain transitioning between maritime and continental climates.' },
  'Ukraine': { continent: 'Europe', capital: 'Kyiv', pop: '37M', area: '604K km²', summary: 'Expansive Eastern European steppe and river basin north of the Black Sea.' },
  'Greece': { continent: 'Europe', capital: 'Athens', pop: '10.4M', area: '132K km²', summary: 'Mountainous Balkan peninsula and hundreds of Aegean islands.' },
  'Egypt': { continent: 'Africa', capital: 'Cairo', pop: '112M', area: '1.00M km²', summary: 'Home to the iconic Nile River valley — brilliantly illuminated like a golden ribbon on NASA Black Marble.' },
  'South Africa': { continent: 'Africa', capital: 'Pretoria / Cape Town', pop: '60M', area: '1.22M km²', summary: 'Southern tip of Africa where the Atlantic and Indian Oceans meet; summer runs from December to February.' },
  'Nigeria': { continent: 'Africa', capital: 'Abuja', pop: '227M', area: '924K km²', summary: 'Most populous nation in Africa, lying in the tropical belt just north of the Equator.' },
  'Kenya': { continent: 'Africa', capital: 'Nairobi', pop: '55M', area: '580K km²', summary: 'Straddles the Equator along the Great Rift Valley with year-round ~12-hour daylight.' },
  'Ethiopia': { continent: 'Africa', capital: 'Addis Ababa', pop: '126M', area: '1.10M km²', summary: 'Highland nation in the Horn of Africa hosting the headwaters of the Blue Nile.' },
  'Algeria': { continent: 'Africa', capital: 'Algiers', pop: '46M', area: '2.38M km²', summary: 'Largest country in Africa, extending deep into the central Sahara Desert.' },
  'Morocco': { continent: 'Africa', capital: 'Rabat', pop: '38M', area: '447K km²', summary: 'Northwestern African nation spanning Atlantic coasts, the Atlas Mountains, and the western Sahara.' },
  'Tanzania': { continent: 'Africa', capital: 'Dodoma', pop: '67M', area: '947K km²', summary: 'East African nation home to Mount Kilimanjaro and the Serengeti ecosystem.' },
  'Dem. Rep. Congo': { continent: 'Africa', capital: 'Kinshasa', pop: '102M', area: '2.34M km²', summary: 'Expansive equatorial basin containing Earth’s second-largest tropical rainforest.' },
  'Australia': { continent: 'Oceania', capital: 'Canberra', pop: '26.6M', area: '7.69M km²', summary: 'Island continent crossed by the Tropic of Capricorn — experiencing summer in December and winter in June.' },
  'New Zealand': { continent: 'Oceania', capital: 'Wellington', pop: '5.2M', area: '268K km²', summary: 'Temperate South Pacific islands with seasons opposite to Europe and North America.' },
  'Antarctica': { continent: 'Antarctica', capital: 'None (Research Stations)', pop: '~1K–5K seasonal', area: '14.2M km²', summary: 'Earth’s coldest, southernmost continent; experiences 24-hour polar day around the December Solstice.' },
};

function inferContinent(name, lat, lon) {
  if (COUNTRY_META[name]?.continent) return COUNTRY_META[name].continent;
  if (lat < -60) return 'Antarctica';
  if (lon < -28) return lat >= 12 ? 'North America' : 'South America';
  if (lon >= -25 && lon <= 55 && lat < 36) return 'Africa';
  if (lon >= -25 && lon <= 42 && lat >= 36) return 'Europe';
  if (lon >= 110 && lat < -10) return 'Oceania';
  if (lon >= 155 && lat < 15) return 'Oceania';
  return 'Asia';
}

function drawLineAA(data, W, H, x0, y0, x1, y1, r, g, b, a) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  if (steps < 0.001) return;
  const sx = dx / steps;
  const sy = dy / steps;
  const maxSteps = Math.ceil(steps);
  for (let i = 0; i <= maxSteps; i++) {
    const px = x0 + sx * i;
    const py = y0 + sy * i;
    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const fx = px - ix;
    const fy = py - iy;
    const weights = [
      [ix, iy, (1 - fx) * (1 - fy)],
      [ix + 1, iy, fx * (1 - fy)],
      [ix, iy + 1, (1 - fx) * fy],
      [ix + 1, iy + 1, fx * fy],
    ];
    for (const [wxRaw, wy, w] of weights) {
      if (wy < 0 || wy >= H || w <= 0.05) continue;
      const wx = ((wxRaw % W) + W) % W;
      const idx = (wy * W + wx) * 4;
      const na = Math.min(255, Math.round(a * w));
      if (na > data[idx + 3]) {
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = na;
      }
    }
  }
}

function generateBorderTexture() {
  const W = 4096;
  const H = 2048;
  const png = new PNG({ width: W, height: H, colorType: 6 });
  png.data.fill(0);

  // Extract ONLY interior political borders (a !== b) in brighter silver-white
  const borders = mesh(atlas50, atlas50.objects.countries, (a, b) => a !== b);
  const coastlines = mesh(atlas50, atlas50.objects.countries, (a, b) => a === b);

  const renderLines = (multilinestring, r, g, b, alpha) => {
    for (const line of multilinestring.coordinates) {
      for (let i = 0; i < line.length - 1; i++) {
        const [lon1, lat1] = line[i];
        const [lon2, lat2] = line[i + 1];
        if (Math.abs(lon2 - lon1) > 180) continue;
        const x1 = ((lon1 + 180) / 360) * W;
        const y1 = ((90 - lat1) / 180) * H;
        const x2 = ((lon2 + 180) / 360) * W;
        const y2 = ((90 - lat2) / 180) * H;
        drawLineAA(png.data, W, H, x1, y1, x2, y2, r, g, b, alpha);
      }
    }
  };

  // Faint crisp coastlines
  renderLines(coastlines, 185, 224, 255, 86);
  // Brighter Google Earth-style international borders
  renderLines(borders, 240, 247, 255, 195);

  const outPath = path.join(TEX_DIR, 'earth-borders.png');
  fs.writeFileSync(outPath, PNG.sync.write(png));
  console.log(`Generated earth-borders.png (${W}x${H}, ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
}

function generateCountriesBundle() {
  const fc = feature(atlas110, atlas110.objects.countries);
  const countries = [];

  for (const feat of fc.features) {
    const name = feat.properties?.name ?? 'Unknown';
    const geom = feat.geometry;
    if (!geom) continue;

    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    // Pick largest outer ring for centroid calculation
    let largestRing = [];
    let maxLen = 0;
    const rings = [];

    for (const poly of polys) {
      const outer = poly[0];
      if (!outer || outer.length < 3) continue;
      // Round coordinates to 2 decimals to keep JSON compact (~100 KB total)
      const simplified = outer.map(([lon, lat]) => [
        Math.round(lon * 100) / 100,
        Math.round(lat * 100) / 100,
      ]);
      rings.push(simplified);
      if (simplified.length > maxLen) {
        maxLen = simplified.length;
        largestRing = simplified;
      }
    }

    if (rings.length === 0) continue;

    // Average centroid of largest outer ring (wrap-aware near antimeridian)
    let sumLat = 0;
    let sumLonSin = 0;
    let sumLonCos = 0;
    for (const [lon, lat] of largestRing) {
      sumLat += lat;
      const rad = (lon * Math.PI) / 180;
      sumLonSin += Math.sin(rad);
      sumLonCos += Math.cos(rad);
    }
    const lat = Math.round((sumLat / largestRing.length) * 100) / 100;
    const lon = Math.round((Math.atan2(sumLonSin, sumLonCos) * 180) / Math.PI * 100) / 100;

    const meta = COUNTRY_META[name];
    const continent = inferContinent(name, lat, lon);

    countries.push({
      id: String(feat.id ?? name),
      name,
      continent,
      capital: meta?.capital ?? undefined,
      pop: meta?.pop ?? undefined,
      area: meta?.area ?? undefined,
      summary:
        meta?.summary ??
        `Located in ${continent} (${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}). Seasons follow the ${lat >= 0 ? 'Northern' : 'Southern'} Hemisphere solar cycle.`,
      lat,
      lon,
      rings,
    });
  }

  countries.sort((a, b) => a.name.localeCompare(b.name));
  const outPath = path.join(DATA_DIR, 'countries.json');
  fs.writeFileSync(outPath, JSON.stringify(countries));
  console.log(`Generated countries.json (${countries.length} countries, ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
}

generateBorderTexture();
generateCountriesBundle();
