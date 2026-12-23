import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ExternalLink, GraduationCap } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { LEARN_ARTICLES } from '@/features/learning/data/faq';
import { SCIENTIFIC_REFERENCES } from '@/features/learning/data/references';
import { SEASONAL_EVENTS } from '@/features/seasons/data/seasonalEvents';
import { ScaleNotice } from '@/components/shared/ScaleNotice';
import { cn } from '@/lib/utils';

export function LearnPage() {
  const [mode, setMode] = useState<'beginner' | 'deep'>('beginner');

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 py-12 lg:py-16 space-y-14">
        {/* Header + level switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <Badge variant="accent">Learning Hub</Badge>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F7FC]">
              Understand Why Earth Works
            </h1>
            <p className="text-base text-[#A4B1C2] leading-relaxed">
              Accessible, validated explanations covering axial tilt, equinoxes, solstices, daylight
              duration, and how to read astronomical models accurately.
            </p>
          </div>

          <div
            role="group"
            aria-label="Reading depth"
            className="inline-flex self-start rounded-lg border border-[#A3D9FF]/18 bg-[#0B1220] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => setMode('beginner')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer',
                mode === 'beginner'
                  ? 'bg-[#55B9F5]/22 text-[#A3D9FF]'
                  : 'text-[#A4B1C2] hover:text-[#F4F7FC]'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Beginner Mode
            </button>
            <button
              type="button"
              onClick={() => setMode('deep')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer',
                mode === 'deep'
                  ? 'bg-[#F5B955]/20 text-[#FFD992]'
                  : 'text-[#A4B1C2] hover:text-[#F4F7FC]'
              )}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Deep Learning
            </button>
          </div>
        </div>

        <ScaleNotice />

        {/* Articles Grid */}
        <section aria-label="Core science guides" className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LEARN_ARTICLES.map((article) => (
            <article
              key={article.id}
              className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#55B9F5] uppercase tracking-wider">{article.tag}</span>
                  <span className="text-[#6F7F96]">{article.readTime}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#F4F7FC]">{article.title}</h2>
                <p className="text-sm text-[#A4B1C2] leading-relaxed">
                  {mode === 'beginner' ? article.beginnerSummary : article.deepSummary}
                </p>
                <ul className="space-y-1.5 pt-2">
                  {article.takeaways.map((t) => (
                    <li
                      key={t}
                      className="flex items-start gap-2 text-xs text-[#F4F7FC]/88 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#55B9F5] mt-1.5 shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {article.ctaRoute && (
                <Link
                  to={article.ctaRoute}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A3D9FF] hover:text-[#F4F7FC] pt-3 border-t border-[#A3D9FF]/10"
                >
                  {article.ctaLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </article>
          ))}
        </section>

        {/* Four Seasonal Positions Reference Table */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">
            The Four Key Orbital Positions
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220]">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#A3D9FF]/12 text-[11px] font-mono uppercase tracking-wider text-[#6F7F96]">
                  <th className="py-3.5 px-4">Event</th>
                  <th className="py-3.5 px-4">Approx. Date</th>
                  <th className="py-3.5 px-4">Northern</th>
                  <th className="py-3.5 px-4">Southern</th>
                  <th className="py-3.5 px-4">Subsolar Latitude</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A3D9FF]/10 text-xs">
                {SEASONAL_EVENTS.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#111C2D]/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#F4F7FC]">{ev.name}</td>
                    <td className="py-3.5 px-4 font-mono text-[#FFD992]">{ev.approxDate}</td>
                    <td className="py-3.5 px-4 text-[#A4B1C2]">{ev.northernSeason}</td>
                    <td className="py-3.5 px-4 text-[#A4B1C2]">{ev.southernSeason}</td>
                    <td className="py-3.5 px-4 font-mono text-[#A3D9FF]">{ev.subsolarLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#6F7F96]">
            Dates are approximate because calendar leap-year cycles shift exact UTC equinox/solstice
            moments by up to ~1–2 days between years.
          </p>
        </section>

        {/* Scientific References */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#F4F7FC]">
            Scientific Sources & Data Attributions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SCIENTIFIC_REFERENCES.map((ref) => (
              <a
                key={ref.id}
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[#A3D9FF]/12 bg-[#0B1220] p-4 hover:border-[#55B9F5]/40 transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[#F4F7FC]">{ref.title}</div>
                  <div className="text-[11px] font-mono text-[#A3D9FF]">{ref.organization}</div>
                  <p className="text-xs text-[#A4B1C2] leading-relaxed">{ref.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#55B9F5] shrink-0 mt-0.5" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
