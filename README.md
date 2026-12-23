# EarthLab

**Explore. Understand. Discover.**

EarthLab is an interactive 3D science and geography learning platform built with React, TypeScript, Vite, Three.js, React Three Fiber, and Tailwind CSS. Its first release focuses on demonstrating how Earth's fixed `23.44°` axial tilt and annual revolution around the Sun produce seasons, equinoxes, solstices, daylight variation, and opposite seasons across hemispheres.

---

## Features (Release 1)

- **Landing Page (`/`)**: Live interactive 3D Earth with atmospheric glow, day/night terminator, clouds, and key astronomical constants.
- **Seasons Simulator (`/explore/seasons`)**:
  - Sun with animated GLSL solar granulation and additive corona halo.
  - Earth with custom GLSL day/night shader blending Natural Earth 50m biomes, bathymetry, ocean specular glint, night-side city lights, and twilight terminator scattering.
  - True `23.4393°` axial tilt fixed in inertial space throughout the Keplerian elliptical orbit (`e = 0.0167086`).
  - Marked seasonal positions: March Equinox, June Solstice, September Equinox, and December Solstice.
  - Playback controls (Play, Pause, Reset, Orbital Speed, Earth Rotation toggle).
  - Date slider, month selector, and seasonal event shortcuts.
  - Visualization toggles (Axis, Orbit, Sunlight Rays, Latitude Guides, Labels, Clouds).
  - Camera controls (Zoom In/Out + 5 presets: Orbit Overview, Earth Close-Up, Side Profile, Sun View, North Pole).
  - Dedicated **Northern vs. Southern Hemisphere comparison** (highlighting India vs. Australia).
  - **Day & Night Demonstration** with live solar status & angles for India, Australia, United Kingdom, and United States.
  - **Beginner & Deep Learning modes** sharing the same live 3D simulation state.
  - **7-step Interactive Guided Tour** that automatically frames camera views, dates, and highlights.
- **Exploration Hub (`/explore`)**: Live module launch card plus documented roadmap of planned future modules.
- **Learning Hub (`/learn`)**: Beginner/Deep science guides, seasonal orbital reference table, and source citations.
- **About (`/about`)**: Guiding principles, astronomical constants, and technical overview.
- **Accessibility & Resilience**: WebGL fallback diagram, reduced-motion respect, page-visibility throttling, adaptive quality presets, and intentional mobile bottom-sheet controls.
- **Analytics**: Vercel Analytics (`@vercel/analytics/react`) with privacy-safe optional custom events in production.

---

## Technology Stack

- **Core**: React 19, Vite, TypeScript
- **3D Visualization**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **UI & Styling**: Tailwind CSS v4, Motion, Lucide React
- **Routing & State**: React Router v7, Zustand
- **Testing**: Vitest
- **Analytics & Deployment**: `@vercel/analytics`, Vercel

---

## Installation & Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Regenerate verified local Earth textures from Natural Earth 50m data
npm run generate:textures

# Run unit tests (orbital mechanics & seasonal astronomy validation)
npm test

# Type-check TypeScript
npm run typecheck

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Project Structure

```
scripts/
  generate-textures.mjs    # Generates local PNG Earth textures from Natural Earth 50m
public/
  textures/                # Verified local equirectangular maps (day, night, specular, clouds)
src/
  app/                     # Root App, Router, ErrorBoundary
  components/              # Reusable UI primitives, Navbar, Footer, WebGLFallback
  features/
    seasons/
      components/          # ControlPanel, SeasonsHUD, HemisphereComparison, DayNightPanel, etc.
      data/                # Astronomical constants, seasonal events, locations, tour, explanations
      simulation/          # SeasonsCanvas & SeasonsScene
      store/               # Zustand simulation store
      types/               # TypeScript domain interfaces
      utils/               # Keplerian orbital engine & Vitest unit tests
    learning/
      data/                # Science guides and external references
  hooks/                   # WebGL support, reduced motion, media query, visibility, adaptive quality
  lib/                     # Formatting helpers & privacy-safe Vercel Analytics wrapper
  modules/                 # Extensible registry for future EarthLab modules
  pages/                   # HomePage, ExplorePage, SeasonsPage, LearnPage, AboutPage
  scenes/
    earth/                 # Reusable EarthGlobe, GLSL shaders, AxisGuide, LatitudeGuides, LocationMarker
    sun/                   # SunMesh & solar GLSL photosphere shader
    orbital-system/        # OrbitPath, SunlightRays, Starfield
  styles/                  # Tailwind v4 design tokens & global styles
```

---

## Scientific Sources & Texture Attribution

- **NASA Goddard Space Flight Center** — [Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html)
- **NASA Space Place** — [What Causes the Seasons?](https://spaceplace.nasa.gov/seasons/en/)
- **NOAA Global Monitoring Laboratory** — [Solar Calculation Details](https://gml.noaa.gov/grad/solcalc/solareqns.PDF)
- **U.S. Naval Observatory** — [Earth's Seasons Data](https://aa.usno.navy.mil/data/Earth_Seasons)
- **NASA Earth Observatory / Visible Earth** — Public-domain true-color Blue Marble (`4096×2048` desktop / `2048×1024` mobile), Black Marble (`4096×2048`) city-lights composite, normal/elevation relief, ocean+river specular mask, and cloud maps bundled locally in `public/textures/`.
- **Natural Earth (Public Domain)** via `world-atlas` (ISC) — 50m vector coastline pipeline maintained in `scripts/generate-textures.mjs`.

---

## Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project into Vercel (Vite preset auto-detected; build command: `npm run build`, output directory: `dist`).
3. SPA fallback routing is preconfigured via `vercel.json`.
4. Vercel Analytics activates automatically once enabled in the Vercel project dashboard.
