# EarthLab Development Log

This document tracks the phased implementation of EarthLab Release 1 and the architecture prepared for future modules.

## Completed Phases

### Phase 1 — Foundation
- Initialized Vite + React 19 + TypeScript + Tailwind CSS v4 project.
- Configured path aliases (`@/`), design tokens (`#050914`, `#0B1220`, `#111C2D`, `#55B9F5`, `#A3D9FF`, `#F4F7FC`, `#A4B1C2`), typography (`Space Grotesk`, `Inter`, `JetBrains Mono`), and responsive `AppShell` / `Navbar` / `Footer`.
- Established React Router v7 routes: `/`, `/explore`, `/explore/seasons`, `/learn`, `/about`.
- Created extensible module registry (`src/modules/registry.ts`) differentiating live vs. planned future modules.

### Phase 2 — 3D Earth & Local Verified Textures
- Built `scripts/generate-textures.mjs` using public-domain Natural Earth 50m vector data (`world-atlas` + `topojson-client`) and seamless 3D spherical fBm noise to generate verified local textures in `public/textures/`:
  - `earth-day.png` (`2048×1024`) — continents, bathymetric ocean shelves, continuous biomes, deserts, mountains, Greenland, Antarctica.
  - `earth-night.png` (`1024×512`) — urban city-light corridors strictly masked to land.
  - `earth-specular.png` (`1024×512`) — ocean specular reflection mask.
  - `earth-clouds.png` (`1024×512`) — seamless swirling ITCZ and storm-track cloud cover.
- Visually inspected all generated textures and fixed antimeridian polygon crossings (Chukchi Peninsula, Wrangel Island) and Antarctica polar cap fill.
- Built reusable `EarthGlobe` with custom GLSL day/night terminator shader, twilight scattering, Rayleigh Fresnel atmosphere shell, animated cloud deck, `SunMesh` with granulation shader, and `Starfield`.

### Phase 3 — Seasons Simulation
- Implemented Keplerian orbital astronomy engine (`src/features/seasons/utils/astronomy.ts`) with:
  - Fixed inertial axial tilt vector (`23.4393°`).
  - Newton-Raphson Kepler equation solver (`e = 0.0167086`).
  - Accurate solar declination, perihelion (~Jan 3) / aphelion (~Jul 4), orbital speed (vis-viva), geometric daylight hours, and noon solar altitude.
  - Exact Three.js spherical UV lat/lon mapping verified for India, Australia, UK, and USA.
- Built `SeasonsScene` and `SeasonsCanvas` with OrbitPath, SunlightRays, AxisGuide, LatitudeGuides, LocationMarker, and smooth camera preset transitions.
- Wired Zustand store (`useSeasonsStore`) to all controls: Play/Pause/Reset/Speed/Rotation, Date Slider, Month Selector, Seasonal Event Shortcuts, Visualization Toggles, and Camera Controls.
- Built `HemisphereComparison` (with explicit India vs. Australia explanation) and `DayNightPanel` (live solar altitude/status + Rotation vs. Revolution vs. Axial Tilt).

### Phase 4 — Educational Experience
- Added live Beginner / Deep Learning mode toggle across HUD, hemisphere comparison, day/night panel, explanation panel, guided tour, and Learn Hub.
- Built 7-step interactive `GuidedTourOverlay` that moves dates, toggles guides, highlights scene regions, and frames camera presets.
- Populated `LearnPage` with core science guides, four-position orbital reference table, and NASA / NOAA / USNO / Natural Earth references.

### Phase 5 — Optimization, Fallback, Analytics & Verification
- Added adaptive quality presets (`useQualityPreset`), page visibility pausing (`usePageVisible`), reduced motion support (`useReducedMotion`), WebGL capability detection (`useWebGLSupport`), `ErrorBoundary`, and accessible SVG `WebGLFallback`.
- Implemented intentional mobile bottom-sheet controls (`MobileBottomSheet`).
- Integrated `@vercel/analytics/react` (`<Analytics />`) and privacy-safe custom event tracking (`src/lib/analytics.ts`).
- Lazy-loaded `SeasonsPage` and 3D canvases.
- Verified astronomical math with Vitest unit tests (`astronomy.test.ts`).

## Remaining / Planned Future Modules

- **Module A — Earth Explorer**: Earth's internal cutaway layers, tectonic plates, magnetic field.
- **Module B — Weather & Water Cycle**: Evaporation, condensation, precipitation, monsoons, cyclones.
- **Module C — Atmosphere Explorer**: Troposphere–exosphere layers, ozone, greenhouse effect.
- **Module D — Climate & Geography**: Climate zones, biomes, ocean currents, mountain ranges.
- **Module E — Solar System**: Multi-planet orbits, axial tilts, moons, eclipses.

## Known Educational Simplifications

- **Visual Scale**: Planet sizes and orbital distances are compressed for legibility; true angles (`23.44°`, declination, daylight geometry) are preserved.
- **Daylight Duration**: Computed geometrically; omits atmospheric refraction (~34′) and solar disc radius (~16′), which typically add ~6–10 minutes of visible daylight near the horizon.
- **Precession**: Axial orientation is held fixed on human timescales (~25,772-year cycle omitted).

## Realistic Earth & Cinematic Experience Upgrade

- Upgraded local surface textures to real **NASA Blue Marble (`4096×2048` HQ / `2048×1024` standard)**, **NASA Black Marble (`4096×2048`)**, **tangent-space normal map (`2048×1024`)**, **ocean+river water mask (`1600×800`)**, and **anti-aliased RGBA cloud deck (`earth-clouds-smooth.png`)**.
- Reworked `EarthShaders.ts` with cotangent-frame normal perturbation, ocean/river Fresnel glint, warm golden-amber Black Marble city-light extraction (stripping raw blue moonlight wash), subtle cloud shadows projected onto sunlit ground, gradual amber twilight terminator, and thin Rayleigh atmospheric scattering.
- Expanded visualization controls to individual toggles for rotational axis, orbital path, orbital plane disc, equatorial plane ring, Equator, Tropic of Cancer, Tropic of Capricorn, Arctic Circle, Antarctic Circle, satellite clouds, city lights, atmosphere, sunlight rays, and scientific labels.
- Added interactive globe hover/click geographic region inspection (`geoRegions.ts` + exact inverse spherical UV coordinates).
- Built **EarthLab Experiences: "Why Do Seasons Change?"** (`ExperienceOverlay.tsx`, `seasonsDocumentary.ts`) — an 8-scene interactive documentary powered by the live Three.js simulation engine with configurable TTS narration (`narrationService.ts`), calm British English (`en-GB`) Web Speech fallback, synchronized captions, and responsive transport controls.
- Fixed indexed-colormap cloud blockiness by rebuilding `earth-clouds-smooth.png` as pure-white silky RGBA alpha, fixed `ExperienceOverlay` cross-render `setState` warning, boosted Black Marble warm city-light visibility, hid mobile bottom sheet & scale badge during active Experience mode, and added crisp rim border to the tilted equatorial plane ring.
