import { useState } from 'react';
import { Globe2, MapPin, Search, X } from 'lucide-react';
import {
  searchPlaces,
  type ContinentRecord,
  type CountryRecord,
} from '../utils/worldCountries';

export interface GlobeSearchBarProps {
  countries: CountryRecord[];
  onSelectContinent: (continent: ContinentRecord) => void;
  onSelectCountry: (country: CountryRecord) => void;
}

export function GlobeSearchBar({
  countries,
  onSelectContinent,
  onSelectCountry,
}: GlobeSearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = searchPlaces(query, countries);

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 rounded-lg border border-[#A3D9FF]/22 bg-[#050914]/88 backdrop-blur-md px-2.5 h-9 focus-within:border-[#55B9F5]/70 transition-colors">
        <Search className="w-3.5 h-3.5 text-[#55B9F5] shrink-0" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search continent or country…"
          aria-label="Search continents and countries"
          className="w-full bg-transparent text-xs text-[#F4F7FC] placeholder:text-[#6F7F96] outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="text-[#6F7F96] hover:text-[#F4F7FC] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <ul
          role="listbox"
          className="absolute top-10 left-0 right-0 z-50 max-h-60 overflow-y-auto earthlab-scroll rounded-lg border border-[#A3D9FF]/22 bg-[#070E1D]/96 backdrop-blur-md p-1 shadow-2xl"
        >
          {results.map((r) => {
            const isCont = r.type === 'continent';
            const key = isCont ? `c-${r.item.id}` : `k-${r.item.id}`;
            const label = isCont
              ? r.item.name
              : r.item.name === 'United States of America'
                ? 'United States'
                : r.item.name;
            return (
              <li key={key}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (isCont) onSelectContinent(r.item);
                    else onSelectCountry(r.item);
                    setQuery(label);
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left hover:bg-[#111C2D] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs text-[#F4F7FC] truncate">
                    {isCont ? (
                      <Globe2 className="w-3.5 h-3.5 text-[#55B9F5] shrink-0" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-[#FFD992] shrink-0" />
                    )}
                    <span className="truncate">{label}</span>
                  </span>
                  <span className="text-[10px] font-mono text-[#6F7F96] shrink-0">
                    {isCont ? 'Continent' : r.item.capital ?? r.item.continent}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
