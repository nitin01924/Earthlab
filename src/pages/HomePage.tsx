import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CloudRain,
  Compass,
  Eye,
  Globe,
  Layers,
  Orbit,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { MODULE_REGISTRY } from '@/modules/registry';
import { ASTRONOMY } from '@/features/seasons/data/constants';

const HeroEarthCanvas = lazy(() =>
  import('@/scenes/earth/HeroEarthCanvas').then((m) => ({ default: m.HeroEarthCanvas }))
);

const ICON_MAP = {
  sun: Sun,
  globe: Globe,
  'cloud-rain': CloudRain,
  layers: Layers,
  compass: Compass,
  orbit: Orbit,
};

export function HomePage() {
  return (
    <AppShell>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#A3D9FF]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-6 relative z-10"
            >
              <Badge variant="accent">Interactive 3D Earth Science</Badge>

              <div className="space-y-3">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F4F7FC] leading-[1.06]">
                  EarthLab
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#A3D9FF] tracking-tight">
                  Explore. Understand. Discover.
                </p>
              </div>

              <p className="text-base text-[#A4B1C2] max-w-xl leading-relaxed">
                Don’t just memorize diagrams — interact with a scientifically accurate 3D Earth.
                Inspect its {ASTRONOMY.AXIAL_TILT_DEG.toFixed(2)}° axial tilt, trace its orbit around
                the Sun, compare hemispheres side by side, and truly understand why seasons happen.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/explore/seasons"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#55B9F5] text-[#050914] text-sm font-semibold hover:bg-[#7FD2FF] transition-colors"
                >
                  Explore Earth
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/learn"
                  className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg border border-[#A3D9FF]/22 bg-[#111C2D]/70 text-[#F4F7FC] text-sm font-medium hover:bg-[#16243A] transition-colors"
                >
                  Read Science Guides
                </Link>
              </div>

              {/* Restrained key constants strip */}
              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#A3D9FF]/12 max-w-md">
                <div>
                  <div className="font-mono text-base sm:text-lg font-semibold text-[#F4F7FC]">
                    23.44°
                  </div>
                  <div className="text-[11px] text-[#6F7F96]">Axial tilt</div>
                </div>
                <div>
                  <div className="font-mono text-base sm:text-lg font-semibold text-[#F4F7FC]">
                    365.24 d
                  </div>
                  <div className="text-[11px] text-[#6F7F96]">Tropical year</div>
                </div>
                <div>
                  <div className="font-mono text-base sm:text-lg font-semibold text-[#F4F7FC]">
                    0.0167
                  </div>
                  <div className="text-[11px] text-[#6F7F96]">Eccentricity</div>
                </div>
              </div>
            </motion.div>

            {/* Live 3D Earth Viewport */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6 relative h-[360px] sm:h-[440px] lg:h-[540px]"
            >
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[#6F7F96]">
                    Initializing 3D Earth…
                  </div>
                }
              >
                <HeroEarthCanvas />
              </Suspense>
              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#A3D9FF]/18 bg-[#050914]/75 backdrop-blur-sm px-3 py-1 text-[11px] font-mono text-[#A4B1C2] whitespace-nowrap">
                Drag globe to inspect · NASA Blue &amp; Black Marble
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* EXPLORE THE UNIVERSE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-22 border-b border-[#A3D9FF]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-[#55B9F5]">
              First Release · Live Simulation
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F7FC]">
              Explore the mechanics behind Earth’s seasons
            </h2>
            <p className="text-sm text-[#A4B1C2] leading-relaxed">
              The flagship Seasons Simulator lets you manipulate Earth’s orbital progression directly
              in 3D — observing how fixed obliquity transforms sunlight angle, daylight hours, and
              hemispheric seasons across the year.
            </p>
            <div className="pt-2">
              <Link
                to="/explore/seasons"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#A3D9FF] hover:text-[#F4F7FC] transition-colors"
              >
                Open Seasons Simulator
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: 'Fixed Inertial Axis',
                desc: 'Earth’s 23.44° axis remains locked toward distant space throughout the entire orbit — never pivoting artificially toward the Sun.',
                metric: 'North & South Pole markers',
              },
              {
                title: 'Live Day & Night Cycle',
                desc: 'Watch India, Australia, the UK, and the US cross the twilight terminator with live solar altitude readouts.',
                metric: '4 selectable global locations',
              },
              {
                title: 'Beginner & Deep Modes',
                desc: 'Toggle seamlessly between accessible visual intuition and detailed astronomical equations without resetting.',
                metric: '7-step interactive guided tour',
              },
              {
                title: 'Distance Myth Debunked',
                desc: 'Inspect Keplerian eccentricity (0.0167) and verify Earth sits closest to the Sun in early January — Northern winter.',
                metric: 'NASA & NOAA validated',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-5 space-y-2"
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#6F7F96]">
                  {item.metric}
                </div>
                <h3 className="text-base font-semibold text-[#F4F7FC]">{item.title}</h3>
                <p className="text-xs text-[#A4B1C2] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UNDERSTAND OUR PLANET (ROADMAP — clearly marked planned vs live) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-22 border-b border-[#A3D9FF]/10">
        <div className="max-w-2xl mb-10 space-y-2.5">
          <div className="text-xs font-mono uppercase tracking-wider text-[#55B9F5]">
            Modular Platform Roadmap
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F7FC]">
            Understand our planet, layer by layer
          </h2>
          <p className="text-sm text-[#A4B1C2] leading-relaxed">
            EarthLab is architected as a growing collection of focused interactive modules. Seasons
            is live today; the remaining planetology, atmosphere, climate, and solar-system modules
            are planned for future releases.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULE_REGISTRY.map((mod) => {
            const Icon = ICON_MAP[mod.iconName];
            const isLive = mod.status === 'live';
            return (
              <div
                key={mod.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isLive
                    ? 'border-[#55B9F5]/40 bg-[#111C2D]'
                    : 'border-[#A3D9FF]/10 bg-[#0B1220]/75'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center border border-[#A3D9FF]/15 bg-[#050914]"
                      style={{ color: mod.accentColor }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <Badge variant={isLive ? 'success' : 'neutral'}>
                      {isLive ? 'Live Now' : 'Planned'}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-[#F4F7FC]">{mod.shortTitle}</h3>
                    <p className="text-xs text-[#A4B1C2] mt-1.5 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#A3D9FF]/10 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[#6F7F96]">
                    {mod.topics.length} core topics
                  </span>
                  {isLive ? (
                    <Link
                      to={mod.route}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#A3D9FF] hover:text-[#F4F7FC]"
                    >
                      Launch <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link
                      to={mod.route}
                      className="text-xs text-[#6F7F96] hover:text-[#A4B1C2]"
                    >
                      View scope
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* LEARN THROUGH VISUALIZATION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-22">
        <div className="max-w-2xl mb-10 space-y-2.5">
          <div className="text-xs font-mono uppercase tracking-wider text-[#55B9F5]">
            Educational Approach
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F7FC]">
            Learn through direct visualization
          </h2>
          <p className="text-sm text-[#A4B1C2] leading-relaxed">
            Spatial concepts like obliquity, solar declination, and twilight terminators are
            notoriously difficult on flat textbook pages. Interactive geometry turns abstraction into
            intuition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Eye,
              title: 'See Real Geometry',
              desc: 'Rotate freely around Earth and the Sun. Observe direct overhead rays vs. slanted polar rays in real time.',
            },
            {
              icon: SlidersHorizontal,
              title: 'Manipulate Variables',
              desc: 'Jump to solstices, scrub any day of the year, toggle latitude circles, or speed up annual revolution.',
            },
            {
              icon: Sparkles,
              title: 'Two Learning Depths',
              desc: 'Start in Beginner mode for plain-language intuition, then switch to Deep mode for astronomical terms and values.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg border border-[#55B9F5]/25 bg-[#55B9F5]/10 text-[#A3D9FF] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#F4F7FC]">{item.title}</h3>
                <p className="text-sm text-[#A4B1C2] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
