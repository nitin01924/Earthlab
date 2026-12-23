import { Globe, Info } from 'lucide-react';
import { ASTRONOMY } from '@/features/seasons/data/constants';

export interface WebGLFallbackProps {
  title?: string;
  description?: string;
  compact?: boolean;
}

/**
 * Graceful non-WebGL fallback preserving EarthLab's educational clarity.
 * Renders an accessible scientific diagram of Earth's 23.44° axial tilt.
 */
export function WebGLFallback({
  title = 'Interactive 3D view unavailable',
  description = 'Your browser or device does not currently expose WebGL rendering. All astronomical readouts, seasonal comparisons, and explanations below remain fully interactive.',
  compact = false,
}: WebGLFallbackProps) {
  return (
    <div
      role="region"
      aria-label={title}
      className={
        compact
          ? 'w-full h-full flex flex-col items-center justify-center rounded-2xl border border-[#A3D9FF]/15 bg-[#0B1220] p-6 text-center'
          : 'w-full min-h-[340px] h-full flex flex-col items-center justify-center border border-[#A3D9FF]/15 bg-[#050914] p-8 text-center'
      }
    >
      <div className="mb-4 relative flex items-center justify-center w-28 h-28">
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#55B9F5" strokeOpacity="0.18" strokeDasharray="3 4" />
          <line x1="60" y1="6" x2="60" y2="114" stroke="#6F7F96" strokeWidth="1" strokeDasharray="2 3" />
          <g transform="rotate(23.44 60 60)">
            <circle cx="60" cy="60" r="28" fill="#0E3B68" stroke="#55B9F5" strokeOpacity="0.5" strokeWidth="1.5" />
            <ellipse cx="60" cy="60" rx="28" ry="8" fill="none" stroke="#A3D9FF" strokeOpacity="0.35" strokeWidth="1" />
            <line x1="60" y1="14" x2="60" y2="106" stroke="#F4F7FC" strokeWidth="1.6" strokeLinecap="round" />
            <text x="64" y="20" fill="#A3D9FF" fontSize="9" fontFamily="monospace">N</text>
            <text x="64" y="106" fill="#A4B1C2" fontSize="9" fontFamily="monospace">S</text>
          </g>
          <text x="72" y="14" fill="#F5B955" fontSize="8" fontFamily="monospace">
            {ASTRONOMY.AXIAL_TILT_DEG.toFixed(2)}°
          </text>
        </svg>
      </div>
      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3D9FF] mb-2">
        <Globe className="w-3.5 h-3.5" />
        WebGL Fallback Mode
      </div>
      <h3 className="text-base font-semibold text-[#F4F7FC] mb-2">{title}</h3>
      <p className="text-xs text-[#A4B1C2] max-w-md leading-relaxed mb-4">{description}</p>
      <div className="inline-flex items-center gap-1.5 text-[11px] text-[#6F7F96] border border-[#A3D9FF]/12 rounded-md px-3 py-1.5 bg-[#0B1220]">
        <Info className="w-3.5 h-3.5 text-[#55B9F5]" />
        Enable hardware acceleration or try a modern WebGL-capable browser to restore 3D.
      </div>
    </div>
  );
}
