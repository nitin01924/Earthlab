import { Focus, Pause, Play, RotateCw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { ASTRONOMY } from '../data/constants';
import { cn } from '@/lib/utils';

const SPEED_PRESETS = [0.25, 1, 3, 6, 10];

export function EarthSelectionInspector() {
  const isEarthSelected = useSeasonsStore((s) => s.isEarthSelected);
  const isExperienceActive = useSeasonsStore((s) => s.isExperienceActive);
  const isTourActive = useSeasonsStore((s) => s.isTourActive);
  const isEarthSpinning = useSeasonsStore((s) => s.isEarthSpinning);
  const earthRotationSpeed = useSeasonsStore((s) => s.earthRotationSpeed);
  const setEarthSpinning = useSeasonsStore((s) => s.setEarthSpinning);
  const setEarthRotationSpeed = useSeasonsStore((s) => s.setEarthRotationSpeed);
  const setEarthSelected = useSeasonsStore((s) => s.setEarthSelected);
  const requestCameraPreset = useSeasonsStore((s) => s.requestCameraPreset);

  if (!isEarthSelected || isExperienceActive) return null;

  // Approximate visual rotation cycle length at 1x = 0.38 rad/s (2π / 0.38 ≈ 16.5s per full day)
  const effectiveRadPerSec = isEarthSpinning ? 0.38 * earthRotationSpeed : 0;
  const secondsPerDay =
    effectiveRadPerSec > 0.001 ? ((Math.PI * 2) / effectiveRadPerSec).toFixed(1) : null;

  return (
    <AnimatePresence>
      <motion.aside
        key="earth-inspector"
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        role="dialog"
        aria-label="Selected Earth axial rotation controls"
        className={cn(
          'pointer-events-auto absolute right-3 z-30 w-[calc(100%-1.5rem)] sm:w-[310px] rounded-xl border border-[#55B9F5]/45 bg-[#070D1B]/94 backdrop-blur-md p-4 shadow-2xl space-y-3.5',
          isTourActive ? 'bottom-[265px] sm:bottom-12' : 'bottom-[96px] lg:bottom-12'
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg border border-[#55B9F5]/35 bg-[#55B9F5]/14 text-[#A3D9FF] flex items-center justify-center shrink-0">
              <RotateCw className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#55B9F5]">
                Selected Body · {ASTRONOMY.AXIAL_TILT_DEG.toFixed(2)}° Tilt
              </div>
              <h3 className="text-sm font-semibold text-[#F4F7FC] leading-tight">
                Earth Axial Rotation
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEarthSelected(false)}
            aria-label="Deselect Earth"
            className="p-1 rounded-md text-[#6F7F96] hover:text-[#F4F7FC] hover:bg-[#111C2D] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A4B1C2]">Spin speed on axis</span>
            <span className="font-mono font-semibold text-[#A3D9FF] tabular-nums">
              {isEarthSpinning ? `${earthRotationSpeed.toFixed(2)}×` : 'Paused'}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={10}
            step={0.25}
            value={isEarthSpinning ? earthRotationSpeed : 0}
            onChange={(e) => setEarthRotationSpeed(Number(e.target.value))}
            className="earthlab-slider"
            aria-label="Earth axial rotation speed multiplier"
          />

          <div className="grid grid-cols-5 gap-1">
            {SPEED_PRESETS.map((preset) => {
              const active = isEarthSpinning && Math.abs(earthRotationSpeed - preset) < 0.05;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEarthRotationSpeed(preset)}
                  className={cn(
                    'h-7 rounded-md border text-[10px] font-mono transition-colors cursor-pointer',
                    active
                      ? 'bg-[#55B9F5]/24 border-[#55B9F5]/65 text-[#A3D9FF]'
                      : 'bg-[#0B1220] border-[#A3D9FF]/12 text-[#A4B1C2] hover:text-[#F4F7FC]'
                  )}
                >
                  {preset}×
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEarthSpinning(!isEarthSpinning)}
            className={cn(
              'flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer',
              isEarthSpinning
                ? 'border-[#F5B955]/45 bg-[#F5B955]/15 text-[#FFD992] hover:bg-[#F5B955]/24'
                : 'border-[#55B9F5]/75 bg-[#55B9F5] text-[#050914] hover:bg-[#7FD2FF]'
            )}
          >
            {isEarthSpinning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isEarthSpinning ? 'Pause Spin' : 'Resume Spin'}
          </button>

          <button
            type="button"
            onClick={() => requestCameraPreset('earth-closeup')}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#A3D9FF]/20 bg-[#111C2D] text-[#F4F7FC] hover:bg-[#18263C] text-xs font-medium transition-colors cursor-pointer"
          >
            <Focus className="w-3.5 h-3.5" />
            Focus
          </button>
        </div>

        {/* Scientific context footer */}
        <div className="pt-2.5 border-t border-[#A3D9FF]/10 flex items-center justify-between text-[10px] font-mono text-[#6F7F96]">
          <span>Real sidereal day: 23h 56m</span>
          <span className="text-[#A4B1C2]">
            {secondsPerDay ? `~${secondsPerDay}s / turn` : 'Stopped'}
          </span>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
