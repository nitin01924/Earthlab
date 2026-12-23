import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Compass,
  Globe,
  Layers,
  Orbit,
  Sun,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { MODULE_REGISTRY } from '@/modules/registry';

const ICON_MAP = {
  sun: Sun,
  globe: Globe,
  'cloud-rain': CloudRain,
  layers: Layers,
  compass: Compass,
  orbit: Orbit,
};

export function ExplorePage() {
  const live = MODULE_REGISTRY.filter((m) => m.status === 'live');
  const planned = MODULE_REGISTRY.filter((m) => m.status === 'planned');

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 py-12 lg:py-16 space-y-14">
        {/* Header */}
        <div className="max-w-2xl space-y-3">
          <Badge variant="accent">Exploration Hub</Badge>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F7FC]">
            Interactive Science Modules
          </h1>
          <p className="text-base text-[#A4B1C2] leading-relaxed">
            Explore Earth systems through real-time 3D simulations built on verified physical
            constants. Start with the live Seasons Simulator below.
          </p>
        </div>

        {/* Live Featured Module */}
        <section aria-labelledby="live-modules-heading" className="space-y-4">
          <h2
            id="live-modules-heading"
            className="text-xs font-mono uppercase tracking-wider text-[#86EFAC]"
          >
            Available Now
          </h2>
          {live.map((mod) => {
            const Icon = ICON_MAP[mod.iconName];
            return (
              <div
                key={mod.id}
                className="rounded-2xl border border-[#55B9F5]/40 bg-[#111C2D] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-4 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl border border-[#55B9F5]/35 bg-[#050914] text-[#55B9F5] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="success">Live Release</Badge>
                    <span className="text-xs font-mono text-[#A3D9FF]">{mod.subtitle}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FC]">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-[#A4B1C2] leading-relaxed">{mod.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mod.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-md border border-[#A3D9FF]/16 bg-[#0B1220] px-2.5 py-1 text-[11px] font-mono text-[#A3D9FF]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  to={mod.route}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#55B9F5] text-[#050914] text-sm font-semibold hover:bg-[#7FD2FF] transition-colors shrink-0"
                >
                  Launch Simulator
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </section>

        {/* Planned Future Modules */}
        <section aria-labelledby="planned-modules-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2
              id="planned-modules-heading"
              className="text-xs font-mono uppercase tracking-wider text-[#6F7F96]"
            >
              Planned Future Architecture (Not Yet Implemented)
            </h2>
            <span className="text-xs text-[#6F7F96]">
              Designed into EarthLab’s module registry for seamless expansion
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {planned.map((mod) => {
              const Icon = ICON_MAP[mod.iconName];
              return (
                <article
                  key={mod.id}
                  id={mod.id}
                  className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-5 flex flex-col gap-4 scroll-mt-24"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-9 h-9 rounded-lg border border-[#A3D9FF]/15 bg-[#050914] flex items-center justify-center"
                      style={{ color: mod.accentColor }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <Badge variant="neutral">Planned</Badge>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#6F7F96]">
                      {mod.subtitle}
                    </div>
                    <h3 className="text-lg font-semibold text-[#F4F7FC]">{mod.title}</h3>
                    <p className="text-xs text-[#A4B1C2] leading-relaxed">{mod.description}</p>
                  </div>

                  <ul className="mt-auto pt-3 border-t border-[#A3D9FF]/10 flex flex-wrap gap-1.5">
                    {mod.topics.map((t) => (
                      <li
                        key={t}
                        className="rounded border border-[#A3D9FF]/10 bg-[#050914]/70 px-2 py-0.5 text-[10px] text-[#A4B1C2]"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
