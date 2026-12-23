import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/learn', label: 'Learn' },
  { to: '/about', label: 'About' },
];

export function EarthLabMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0B1220" stroke="#55B9F5" strokeOpacity="0.28" strokeWidth="2" />
      <circle cx="32" cy="32" r="20" stroke="#55B9F5" strokeWidth="1.75" opacity="0.35" />
      <ellipse
        cx="32"
        cy="32"
        rx="22"
        ry="7.5"
        transform="rotate(-23.44 32 32)"
        stroke="#A3D9FF"
        strokeWidth="1.75"
        opacity="0.85"
      />
      <circle cx="32" cy="32" r="11" fill="#1E6CA8" />
      <path d="M25 27c2 1 3 4 2 6s3 4 6 3" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <line x1="24" y1="12" x2="40" y2="52" stroke="#F4F7FC" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isSimRoute = location.pathname.startsWith('/explore/seasons');

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b border-[#A3D9FF]/12 bg-[#050914]/88 backdrop-blur-md',
        isSimRoute && 'h-14'
      )}
    >
      <div
        className={cn(
          'mx-auto flex items-center justify-between px-4 sm:px-6',
          isSimRoute ? 'h-14 max-w-none' : 'h-16 max-w-7xl'
        )}
      >
        <Link
          to="/"
          className="flex items-center gap-2.5 group shrink-0"
          onClick={() => setMenuOpen(false)}
        >
          <EarthLabMark className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-bold tracking-tight text-[#F4F7FC]">
              EarthLab
            </span>
            {!isSimRoute && (
              <span className="text-[10px] tracking-[0.12em] uppercase text-[#6F7F96] mt-0.5 hidden sm:block">
                Explore · Understand · Discover
              </span>
            )}
          </div>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'text-[#F4F7FC] bg-[#111C2D] border border-[#A3D9FF]/18'
                    : 'text-[#A4B1C2] hover:text-[#F4F7FC] hover:bg-[#111C2D]/50 border border-transparent'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!isSimRoute ? (
            <Link
              to="/explore/seasons"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg text-xs font-semibold bg-[#55B9F5] text-[#050914] hover:bg-[#7FD2FF] transition-colors"
            >
              Launch Simulator
            </Link>
          ) : (
            <span className="text-[11px] font-mono text-[#A3D9FF] border border-[#55B9F5]/25 bg-[#55B9F5]/10 rounded-full px-2.5 py-1">
              Seasons Simulator · 23.44° Obliquity
            </span>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#A3D9FF]/15 text-[#F4F7FC] hover:bg-[#111C2D] cursor-pointer"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#A3D9FF]/12 bg-[#050914] px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'block px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#111C2D] text-[#A3D9FF] border border-[#55B9F5]/25'
                    : 'text-[#A4B1C2] hover:bg-[#111C2D]/60 hover:text-[#F4F7FC]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/explore/seasons"
            onClick={() => setMenuOpen(false)}
            className="mt-2 flex items-center justify-center w-full h-11 rounded-lg text-sm font-semibold bg-[#55B9F5] text-[#050914]"
          >
            Launch Seasons Simulator
          </Link>
        </nav>
      )}
    </header>
  );
}
