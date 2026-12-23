export interface GeoRegionInfo {
  name: string;
  category: 'Land' | 'Ocean' | 'Polar';
  fact: string;
}

interface RegionBox {
  name: string;
  category: GeoRegionInfo['category'];
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
  fact: string;
}

// Ordered from specific countries/regions to broader continents and oceans
const REGION_BOXES: RegionBox[] = [
  { name: 'India / South Asia', category: 'Land', minLat: 6, maxLat: 35, minLon: 68, maxLon: 92, fact: 'Northern Hemisphere monsoon belt spanning the Tropic of Cancer.' },
  { name: 'Himalayas & Tibet', category: 'Land', minLat: 27, maxLat: 37, minLon: 73, maxLon: 103, fact: 'Highest plateau on Earth; sharp mountain shadows show solar elevation.' },
  { name: 'Arabian Peninsula', category: 'Land', minLat: 12, maxLat: 32, minLon: 35, maxLon: 60, fact: 'Subtropical arid belt receiving intense direct summer insolation.' },
  { name: 'United Kingdom & Ireland', category: 'Land', minLat: 49, maxLat: 61, minLon: -11, maxLon: 2, fact: 'High mid-latitude islands with dramatic seasonal daylight swings.' },
  { name: 'Scandinavia', category: 'Land', minLat: 55, maxLat: 71, minLon: 4, maxLon: 32, fact: 'Northern regions cross the Arctic Circle — Midnight Sun in June.' },
  { name: 'Sahara Desert', category: 'Land', minLat: 14, maxLat: 34, minLon: -17, maxLon: 34, fact: 'World’s largest hot desert, sitting along the descending subtropical belt.' },
  { name: 'Nile Corridor / Egypt', category: 'Land', minLat: 22, maxLat: 32, minLon: 29, maxLon: 35, fact: 'At night, cities trace the luminous ribbon of the Nile River valley.' },
  { name: 'Japan', category: 'Land', minLat: 30, maxLat: 46, minLon: 129, maxLon: 146, fact: 'Dense coastal urban corridor brightly visible on the NASA Black Marble.' },
  { name: 'East China', category: 'Land', minLat: 20, maxLat: 42, minLon: 105, maxLon: 124, fact: 'Temperate to subtropical zone with major coastal lighting clusters.' },
  { name: 'Southeast Asia', category: 'Land', minLat: -10, maxLat: 22, minLon: 94, maxLon: 128, fact: 'Near-equatorial belt with ~12 hours of daylight throughout the entire year.' },
  { name: 'Australia', category: 'Land', minLat: -44, maxLat: -10, minLon: 112, maxLon: 154, fact: 'Crossed by the Tropic of Capricorn — summer occurs in December–February.' },
  { name: 'New Zealand', category: 'Land', minLat: -48, maxLat: -34, minLon: 165, maxLon: 179, fact: 'Southern mid-latitudes experiencing opposite seasons to Europe.' },
  { name: 'Greenland', category: 'Polar', minLat: 60, maxLat: 84, minLon: -72, maxLon: -12, fact: 'Mostly inside the Arctic Circle — polar day in June, polar night in December.' },
  { name: 'Antarctica', category: 'Polar', minLat: -90, maxLat: -62, minLon: -180, maxLon: 180, fact: 'Earth’s southern polar continent; 24-hour sunlight near December Solstice.' },
  { name: 'United States', category: 'Land', minLat: 25, maxLat: 49, minLon: -125, maxLon: -67, fact: 'Mid-latitude belt where noon solar altitude shifts 46.9° across solstices.' },
  { name: 'Canada', category: 'Land', minLat: 49, maxLat: 76, minLon: -141, maxLon: -53, fact: 'Subarctic and Arctic latitudes with long summer twilights.' },
  { name: 'Mexico & Central America', category: 'Land', minLat: 7, maxLat: 25, minLon: -116, maxLon: -77, fact: 'Tropical bridge transitioning between Northern Hemisphere seasons.' },
  { name: 'Amazon Basin / South America', category: 'Land', minLat: -18, maxLat: 12, minLon: -80, maxLon: -34, fact: 'Equatorial rainforest experiencing consistently high sun angles year-round.' },
  { name: 'Southern South America', category: 'Land', minLat: -56, maxLat: -18, minLon: -76, maxLon: -52, fact: 'Southern Hemisphere temperate zone; winter falls in June–August.' },
  { name: 'Europe', category: 'Land', minLat: 36, maxLat: 62, minLon: -10, maxLon: 40, fact: 'Dense urban light network shining warmly across the night terminator.' },
  { name: 'Sub-Saharan Africa', category: 'Land', minLat: -35, maxLat: 14, minLon: -18, maxLon: 52, fact: 'Spans the Equator and Tropic of Capricorn across diverse biomes.' },
  { name: 'Russia & Siberia', category: 'Land', minLat: 50, maxLat: 78, minLon: 40, maxLon: 180, fact: 'Extreme seasonal insolation swing across high northern latitudes.' },
  { name: 'Central & East Asia', category: 'Land', minLat: 35, maxLat: 52, minLon: 45, maxLon: 135, fact: 'Vast continental interior producing strong summer-to-winter temperature shifts.' },
  { name: 'Arctic Ocean', category: 'Polar', minLat: 72, maxLat: 90, minLon: -180, maxLon: 180, fact: 'Surrounds the North Pole — sunlit continuously for ~6 months near June.' },
];

export function identifyGeoRegion(latDeg: number, lonDeg: number): GeoRegionInfo {
  for (const box of REGION_BOXES) {
    if (
      latDeg >= box.minLat &&
      latDeg <= box.maxLat &&
      lonDeg >= box.minLon &&
      lonDeg <= box.maxLon
    ) {
      return { name: box.name, category: box.category, fact: box.fact };
    }
  }

  // Ocean basins fallback
  if (latDeg < -55) {
    return {
      name: 'Southern Ocean',
      category: 'Ocean',
      fact: 'Encircles Antarctica; absorbs heat and drives global oceanic circulation.',
    };
  }
  if (lonDeg >= -75 && lonDeg <= 20) {
    return {
      name: latDeg >= 0 ? 'North Atlantic Ocean' : 'South Atlantic Ocean',
      category: 'Ocean',
      fact: 'Water reflects subtle sunlight glints and moderates neighboring coastal climates.',
    };
  }
  if (lonDeg > 20 && lonDeg <= 115 && latDeg < 30) {
    return {
      name: 'Indian Ocean',
      category: 'Ocean',
      fact: 'Seasonal heating shifts drive annual wind reversals known as monsoons.',
    };
  }
  return {
    name: latDeg >= 0 ? 'North Pacific Ocean' : 'South Pacific Ocean',
    category: 'Ocean',
    fact: 'Earth’s largest ocean basin covering roughly one-third of the planet’s surface.',
  };
}
