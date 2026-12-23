import { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { computeOrbitalState } from '../utils/astronomy';
import { SEASONAL_EVENT_MAP } from '../data/seasonalEvents';
import { CORE_EXPLANATIONS } from '../data/explanations';
import { SCIENTIFIC_REFERENCES } from '@/features/learning/data/references';
import { ScaleNotice } from '@/components/shared/ScaleNotice';

export function ExplanationPanel() {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const learningMode = useSeasonsStore((s) => s.learningMode);

  const orbital = useMemo(() => computeOrbitalState(dayOfYear), [dayOfYear]);
  const event = SEASONAL_EVENT_MAP[orbital.nearestEventId];

  return (
    <div className="space-y-4">
      <ScaleNotice compact />

      {/* Current Seasonal Event summary */}
      <div className="rounded-xl border border-[#F5B955]/25 bg-[#111C2D]/90 p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#FFD992]">{event.name}</span>
          <span className="text-[10px] font-mono text-[#A4B1C2]">{event.approxDate}</span>
        </div>
        <p className="text-xs text-[#F4F7FC]/92 leading-relaxed">
          {learningMode === 'beginner' ? event.summaryBeginner : event.summaryDeep}
        </p>
        <div className="text-[11px] text-[#A4B1C2] leading-relaxed pt-1 border-t border-[#A3D9FF]/10">
          <strong className="text-[#A3D9FF] font-medium">Daylight: </strong>
          {learningMode === 'beginner' ? event.daylightBeginner : event.daylightDeep}
        </div>
        <div className="text-[10px] font-mono text-[#6F7F96]">
          Subsolar point: {event.subsolarLabel} · Orbital speed:{' '}
          {orbital.orbitalSpeedKmS.toFixed(2)} km/s
        </div>
      </div>

      {/* Core scientific Q&A */}
      <div className="space-y-2.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]">
          {learningMode === 'beginner' ? 'Core Concepts (Beginner)' : 'Scientific Analysis (Deep)'}
        </div>
        {CORE_EXPLANATIONS.map((c) => (
          <article
            key={c.id}
            className="rounded-lg border border-[#A3D9FF]/12 bg-[#0B1220]/80 p-3 space-y-1.5"
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-xs font-semibold text-[#F4F7FC]">{c.question}</h4>
              {c.keyValue && (
                <span className="text-[10px] font-mono text-[#A3D9FF] shrink-0">
                  {c.keyValue}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#A4B1C2] leading-relaxed">
              {learningMode === 'beginner' ? c.beginner : c.deep}
            </p>
          </article>
        ))}
      </div>

      {/* Verified Sources */}
      <div className="space-y-2 pt-2 border-t border-[#A3D9FF]/10">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]">
          Sources & Validation
        </div>
        <ul className="space-y-1.5">
          {SCIENTIFIC_REFERENCES.slice(0, 3).map((ref) => (
            <li key={ref.id}>
              <a
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 rounded-lg border border-[#A3D9FF]/10 bg-[#0B1220]/60 px-2.5 py-2 text-[11px] text-[#A4B1C2] hover:text-[#F4F7FC] hover:border-[#55B9F5]/35 transition-colors"
              >
                <span className="truncate">
                  {ref.title} · <span className="text-[#6F7F96]">{ref.organization}</span>
                </span>
                <ExternalLink className="w-3 h-3 shrink-0 text-[#55B9F5]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
