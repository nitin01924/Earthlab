export interface CountryRecord {
  id: string;
  name: string;
  continent: string;
  capital?: string;
  pop?: string;
  area?: string;
  summary: string;
  lat: number;
  lon: number;
  rings: Array<Array<[number, number]>>;
}

export interface ContinentRecord {
  id: string;
  name: string;
  lat: number;
  lon: number;
  area: string;
  pop: string;
  countries: string;
  summary: string;
}

export const CONTINENTS: ContinentRecord[] = [
  {
    id: 'asia',
    name: 'Asia',
    lat: 38,
    lon: 92,
    area: '44.6M km²',
    pop: '4.78B',
    countries: '48 countries',
    summary:
      'Earth’s largest and most populous continent, stretching from equatorial Indonesia through the Himalayas to Arctic Siberia.',
  },
  {
    id: 'africa',
    name: 'Africa',
    lat: 6,
    lon: 20,
    area: '30.4M km²',
    pop: '1.49B',
    countries: '54 countries',
    summary:
      'The only continent straddling both Tropics and the Equator — spanning the Sahara Desert, Congo rainforest, and Rift Valley.',
  },
  {
    id: 'north-america',
    name: 'North America',
    lat: 44,
    lon: -102,
    area: '24.7M km²',
    pop: '604M',
    countries: '23 countries',
    summary:
      'Ranges from tropical Central America to high Arctic Canada and Greenland, producing dramatic mid-latitude seasonal swings.',
  },
  {
    id: 'south-america',
    name: 'South America',
    lat: -16,
    lon: -60,
    area: '17.8M km²',
    pop: '440M',
    countries: '12 countries',
    summary:
      'Home to the Amazon Basin and the towering Andes spine; most of the continent experiences Southern Hemisphere seasons.',
  },
  {
    id: 'europe',
    name: 'Europe',
    lat: 51,
    lon: 14,
    area: '10.2M km²',
    pop: '742M',
    countries: '44 countries',
    summary:
      'High mid-latitude peninsula moderated by the North Atlantic Current, with bright golden city networks visible at night.',
  },
  {
    id: 'oceania',
    name: 'Australia & Oceania',
    lat: -25,
    lon: 134,
    area: '8.5M km²',
    pop: '45M',
    countries: '14 countries',
    summary:
      'Island continent and Pacific nations crossed by the Tropic of Capricorn — summer arrives in December through February.',
  },
  {
    id: 'antarctica',
    name: 'Antarctica',
    lat: -79,
    lon: 0,
    area: '14.2M km²',
    pop: '~1K–5K seasonal',
    countries: 'International treaty',
    summary:
      'Earth’s southernmost ice-covered continent, bathed in continuous 24-hour polar daylight around the December Solstice.',
  },
];

export const FEATURED_COUNTRY_LABELS: string[] = [
  'India',
  'China',
  'United States of America',
  'Brazil',
  'Russia',
  'Australia',
  'Canada',
  'United Kingdom',
  'France',
  'Germany',
  'Egypt',
  'Japan',
  'South Africa',
  'Argentina',
  'Mexico',
  'Saudi Arabia',
  'Indonesia',
  'Norway',
];

let cachedCountries: CountryRecord[] | null = null;
let loadPromise: Promise<CountryRecord[]> | null = null;

export function loadCountries(): Promise<CountryRecord[]> {
  if (cachedCountries) return Promise.resolve(cachedCountries);
  if (loadPromise) return loadPromise;
  loadPromise = fetch('/data/countries.json')
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load countries.json: ${res.status}`);
      return res.json() as Promise<CountryRecord[]>;
    })
    .then((data) => {
      cachedCountries = data;
      return data;
    })
    .catch(() => {
      loadPromise = null;
      return [];
    });
  return loadPromise;
}

export function getCachedCountries(): CountryRecord[] {
  return cachedCountries ?? [];
}

function pointInRing(lon: number, lat: number, ring: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    // Skip antimeridian wrap edges
    if (Math.abs(xi - xj) > 180) continue;
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Exact offline ray-casting point-in-polygon lookup against all 177 countries.
 */
export function findCountryAtLatLon(lat: number, lon: number): CountryRecord | null {
  if (!cachedCountries) return null;
  for (let c = 0; c < cachedCountries.length; c++) {
    const country = cachedCountries[c];
    // Quick latitude reject for Russia/large countries? Still super fast across 177 items
    for (let r = 0; r < country.rings.length; r++) {
      if (pointInRing(lon, lat, country.rings[r])) {
        return country;
      }
    }
  }
  return null;
}

export type PlaceSearchResult =
  | { type: 'continent'; item: ContinentRecord }
  | { type: 'country'; item: CountryRecord };

export function searchPlaces(query: string, countries: CountryRecord[]): PlaceSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return CONTINENTS.map((item) => ({ type: 'continent', item }));
  }

  const results: PlaceSearchResult[] = [];
  for (const cont of CONTINENTS) {
    if (cont.name.toLowerCase().includes(q)) {
      results.push({ type: 'continent', item: cont });
    }
  }
  for (const c of countries) {
    const nameMatch = c.name.toLowerCase().includes(q);
    const capMatch = c.capital?.toLowerCase().includes(q) ?? false;
    const contMatch = c.continent.toLowerCase().includes(q);
    if (nameMatch || capMatch || contMatch) {
      results.push({ type: 'country', item: c });
    }
    if (results.length >= 10) break;
  }
  return results;
}
