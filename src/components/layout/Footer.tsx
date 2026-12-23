import { Link } from 'react-router-dom';
import { EarthLabMark } from '@/components/navigation/Navbar';

export function Footer() {
  return (
    <footer className="border-t border-[#A3D9FF]/12 bg-[#050914] mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#A3D9FF]/10">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <EarthLabMark className="w-7 h-7" />
              <span className="font-display text-lg font-bold text-[#F4F7FC]">EarthLab</span>
            </Link>
            <p className="text-sm text-[#A4B1C2] max-w-sm leading-relaxed">
              Explore. Understand. Discover. An open interactive 3D science platform built to help
              learners see — and genuinely understand — how Earth works.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6F7F96]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/explore" className="text-[#A4B1C2] hover:text-[#F4F7FC] transition-colors">
                  Explore Modules
                </Link>
              </li>
              <li>
                <Link
                  to="/explore/seasons"
                  className="text-[#A4B1C2] hover:text-[#F4F7FC] transition-colors"
                >
                  Seasons Simulator
                </Link>
              </li>
              <li>
                <Link to="/learn" className="text-[#A4B1C2] hover:text-[#F4F7FC] transition-colors">
                  Learn Hub
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-[#A4B1C2] hover:text-[#F4F7FC] transition-colors">
                  About EarthLab
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6F7F96]">
              Scientific Data & Sources
            </h3>
            <p className="text-xs text-[#A4B1C2] leading-relaxed">
              Orbital and obliquity constants follow NASA Earth Fact Sheet and NOAA Solar
              Calculation references. Earth surface coastlines are generated locally from public-domain{' '}
              <a
                href="https://www.naturalearthdata.com/"
                target="_blank"
                rel="noreferrer"
                className="text-[#A3D9FF] hover:underline"
              >
                Natural Earth 50m
              </a>{' '}
              vector data via <code className="font-mono text-[11px]">world-atlas</code>.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6F7F96]">
          <span>© {new Date().getFullYear()} EarthLab. Built for scientific curiosity.</span>
          <span>First release focuses on Earth’s axial tilt, orbit & seasons.</span>
        </div>
      </div>
    </footer>
  );
}
