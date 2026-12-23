import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { ASTRONOMY } from '@/features/seasons/data/constants';

export function AboutPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 py-12 lg:py-16 space-y-12">
        <div className="space-y-4">
          <Badge variant="accent">About EarthLab</Badge>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F7FC]">
            Don’t just show how the world works. Help people understand why.
          </h1>
          <p className="text-base text-[#A4B1C2] leading-relaxed">
            EarthLab is an interactive 3D science and geography learning platform combining
            NASA-inspired scientific visualization with approachable, progressive education. Every
            angle, terminator line, and daylight readout is computed from a coherent astronomical
            model rather than disconnected illustrations.
          </p>
        </div>

        <section className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F4F7FC]">Guiding Principles</h2>
          <ul className="space-y-3">
            {[
              'Scientific accuracy before decoration: Earth’s 23.44° axial tilt remains fixed in inertial space throughout the orbit.',
              'Transparency on scale: sizes and distances are compressed for legibility, and clearly labeled wherever exaggerated.',
              'Zero unverified external texture dependencies: all Earth maps are generated locally from public-domain Natural Earth 50m vector data.',
              'Built for every screen: intentional desktop side-panel workspace and touch-first mobile bottom-sheet controls.',
              'Progressive learning: Beginner and Deep Learning modes share the exact same live 3D simulation state.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#A4B1C2]">
                <CheckCircle2 className="w-4 h-4 text-[#55B9F5] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-5 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#55B9F5]">
              Astronomical Constants
            </div>
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#A4B1C2]">Axial obliquity</dt>
                <dd className="font-mono text-[#F4F7FC]">{ASTRONOMY.AXIAL_TILT_DEG}°</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A4B1C2]">Orbital eccentricity</dt>
                <dd className="font-mono text-[#F4F7FC]">{ASTRONOMY.ORBITAL_ECCENTRICITY}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A4B1C2]">Tropical year</dt>
                <dd className="font-mono text-[#F4F7FC]">{ASTRONOMY.TROPICAL_YEAR_DAYS} d</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A4B1C2]">Sidereal day</dt>
                <dd className="font-mono text-[#F4F7FC]">23h 56m 04s</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A4B1C2]">Semi-major axis (1 AU)</dt>
                <dd className="font-mono text-[#F4F7FC]">{ASTRONOMY.SEMI_MAJOR_AXIS_MKM}M km</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-5 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#55B9F5]">
              Core Technology
            </div>
            <p className="text-xs text-[#A4B1C2] leading-relaxed">
              Built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS,
              Zustand, Motion, and Vercel Analytics. Automated astronomical geometry checks run via
              Vitest.
            </p>
            <div className="pt-2">
              <Link
                to="/explore/seasons"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A3D9FF] hover:text-[#F4F7FC]"
              >
                Explore the Seasons Simulator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
