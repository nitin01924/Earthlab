import {
  Camera,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { SeasonalEventsBar } from './SeasonalEventsBar';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { formatDayOfYearToDate, formatDayOfYearToMonth } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { CameraPresetId } from '../types';

const MONTHS = [
  { label: 'Jan', day: 15 },
  { label: 'Feb', day: 46 },
  { label: 'Mar', day: 79.25 },
  { label: 'Apr', day: 105 },
  { label: 'May', day: 135 },
  { label: 'Jun', day: 172 },
  { label: 'Jul', day: 196 },
  { label: 'Aug', day: 227 },
  { label: 'Sep', day: 265.25 },
  { label: 'Oct', day: 288 },
  { label: 'Nov', day: 319 },
  { label: 'Dec', day: 355.5 },
];

const CAMERA_PRESETS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'overview', label: 'Orbit Overview' },
  { id: 'earth-closeup', label: 'Earth Close-Up' },
  { id: 'side-profile', label: 'Side Profile' },
  { id: 'sun-perspective', label: 'Sun View' },
  { id: 'north-pole', label: 'North Pole' },
];

export function ControlPanel() {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const isPlaying = useSeasonsStore((s) => s.isPlaying);
  const speedDaysPerSecond = useSeasonsStore((s) => s.speedDaysPerSecond);
  const isEarthSpinning = useSeasonsStore((s) => s.isEarthSpinning);
  const earthRotationSpeed = useSeasonsStore((s) => s.earthRotationSpeed);
  const isEarthSelected = useSeasonsStore((s) => s.isEarthSelected);
  const toggles = useSeasonsStore((s) => s.toggles);
  const cameraPreset = useSeasonsStore((s) => s.cameraPreset);

  const setDayOfYear = useSeasonsStore((s) => s.setDayOfYear);
  const togglePlaying = useSeasonsStore((s) => s.togglePlaying);
  const setSpeed = useSeasonsStore((s) => s.setSpeed);
  const setEarthSpinning = useSeasonsStore((s) => s.setEarthSpinning);
  const setEarthRotationSpeed = useSeasonsStore((s) => s.setEarthRotationSpeed);
  const toggleEarthSelected = useSeasonsStore((s) => s.toggleEarthSelected);
  const toggleVisual = useSeasonsStore((s) => s.toggleVisual);
  const requestCameraPreset = useSeasonsStore((s) => s.requestCameraPreset);
  const requestZoom = useSeasonsStore((s) => s.requestZoom);
  const resetSimulation = useSeasonsStore((s) => s.resetSimulation);

  const currentMonth = formatDayOfYearToMonth(dayOfYear).slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Playback */}
      <section className="space-y-2.5" aria-labelledby="ctrl-playback-heading">
        <div className="flex items-center justify-between">
          <h3
            id="ctrl-playback-heading"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]"
          >
            Playback
          </h3>
          <span className="font-mono text-[11px] text-[#A3D9FF]">
            {speedDaysPerSecond} days/s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isPlaying ? 'solar' : 'primary'}
            size="sm"
            className="flex-1 h-9"
            onClick={togglePlaying}
            aria-label={isPlaying ? 'Pause orbital simulation' : 'Play orbital simulation'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play Orbit'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="h-9"
            onClick={resetSimulation}
            aria-label="Reset simulation to default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>
        </div>

        <label className="block space-y-1.5 pt-1">
          <div className="flex justify-between text-[11px] text-[#A4B1C2]">
            <span>Orbital speed</span>
            <span className="font-mono">
              {speedDaysPerSecond <= 10 ? 'Slow' : speedDaysPerSecond <= 26 ? 'Normal' : 'Fast'}
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={60}
            step={2}
            value={speedDaysPerSecond}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="earthlab-slider"
            aria-label="Orbital speed in days per second"
          />
        </label>

        <Toggle
          label="Earth axial rotation"
          description="Demonstrates daily spin & day/night cycle"
          checked={isEarthSpinning}
          onChange={() => setEarthSpinning(!isEarthSpinning)}
        />

        <div className="rounded-lg border border-[#A3D9FF]/12 bg-[#0B1220]/70 p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#A4B1C2]">Axial spin speed</span>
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
            aria-label="Earth axial rotation speed"
          />
          <button
            type="button"
            onClick={toggleEarthSelected}
            className={cn(
              'w-full h-7 rounded-md border text-[11px] font-medium transition-colors cursor-pointer',
              isEarthSelected
                ? 'bg-[#55B9F5]/20 border-[#55B9F5]/55 text-[#A3D9FF]'
                : 'bg-[#050914]/70 border-[#A3D9FF]/14 text-[#A4B1C2] hover:text-[#F4F7FC]'
            )}
          >
            {isEarthSelected ? 'Earth Selected on Globe' : 'Select Earth on Globe'}
          </button>
        </div>
      </section>

      {/* Date & Season */}
      <section className="space-y-2.5 pt-4 border-t border-[#A3D9FF]/10" aria-labelledby="ctrl-date-heading">
        <div className="flex items-center justify-between">
          <h3
            id="ctrl-date-heading"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]"
          >
            Date & Season
          </h3>
          <span className="font-mono text-xs font-semibold text-[#F4F7FC] tabular-nums">
            {formatDayOfYearToDate(dayOfYear)}
          </span>
        </div>

        <input
          type="range"
          min={1}
          max={365}
          step={0.5}
          value={dayOfYear}
          onChange={(e) => setDayOfYear(Number(e.target.value))}
          className="earthlab-slider"
          aria-label="Date slider for Earth orbital progression"
        />

        <SeasonalEventsBar />

        <div className="grid grid-cols-6 gap-1 pt-1" role="group" aria-label="Month selector">
          {MONTHS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => setDayOfYear(m.day)}
              className={cn(
                'h-7 rounded text-[10px] font-mono border transition-colors cursor-pointer',
                currentMonth === m.label
                  ? 'bg-[#55B9F5]/22 border-[#55B9F5]/55 text-[#A3D9FF]'
                  : 'bg-[#0B1220] border-[#A3D9FF]/10 text-[#6F7F96] hover:text-[#F4F7FC] hover:border-[#A3D9FF]/25'
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      {/* Visualization Toggles */}
      <section className="space-y-3 pt-4 border-t border-[#A3D9FF]/10" aria-labelledby="ctrl-visuals-heading">
        <h3
          id="ctrl-visuals-heading"
          className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]"
        >
          Planetary & Lighting Layers
        </h3>
        <div className="grid grid-cols-1 gap-1.5">
          <Toggle
            label="Country borders & coastlines"
            description="Natural Earth 50m anti-aliased borders on globe"
            checked={toggles.showBorders}
            onChange={() => toggleVisual('showBorders')}
          />
          <Toggle
            label="Continent & country labels"
            description="Front-hemisphere Google Earth-style smart labels"
            checked={toggles.showPlaceLabels}
            onChange={() => toggleVisual('showPlaceLabels')}
          />
          <Toggle
            label="Satellite cloud layer"
            description="Independent rotating clouds + surface shadows"
            checked={toggles.showClouds}
            onChange={() => toggleVisual('showClouds')}
          />
          <Toggle
            label="City lights (night side)"
            description="NASA Black Marble illumination strictly in darkness"
            checked={toggles.showCityLights}
            onChange={() => toggleVisual('showCityLights')}
          />
          <Toggle
            label="Atmospheric scattering"
            description="Thin Rayleigh blue horizon veil & twilight glow"
            checked={toggles.showAtmosphere}
            onChange={() => toggleVisual('showAtmosphere')}
          />
          <Toggle
            label="Sunlight rays"
            description="Parallel solar rays showing incidence angles"
            checked={toggles.showSunlightRays}
            onChange={() => toggleVisual('showSunlightRays')}
          />
          <Toggle
            label="3D scientific labels"
            checked={toggles.showLabels}
            onChange={() => toggleVisual('showLabels')}
          />
        </div>

        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96] pt-2">
          Axis, Planes & Latitude Lines
        </h3>
        <div className="grid grid-cols-1 gap-1.5">
          <Toggle
            label="Rotational axis (23.44°)"
            description="Fixed North–South spin pole in inertial space"
            checked={toggles.showAxis}
            onChange={() => toggleVisual('showAxis')}
          />
          <Toggle
            label="Orbital path"
            description="Earth’s elliptical annual circuit (e = 0.0167)"
            checked={toggles.showOrbit}
            onChange={() => toggleVisual('showOrbit')}
          />
          <Toggle
            label="Orbital plane (ecliptic)"
            description="Translucent blue disc around the Sun"
            checked={toggles.showOrbitalPlane}
            onChange={() => toggleVisual('showOrbitalPlane')}
          />
          <Toggle
            label="Equatorial plane"
            description="Tilted gold ring contrasted with orbital plane"
            checked={toggles.showEquatorialPlane}
            onChange={() => toggleVisual('showEquatorialPlane')}
          />
          <Toggle
            label="Equator (0°)"
            description="Perpendicular to Earth’s rotational axis"
            checked={toggles.showEquator}
            onChange={() => toggleVisual('showEquator')}
          />
          <Toggle
            label="Tropic of Cancer (23.4°N)"
            description="Overhead Sun latitude on June Solstice"
            checked={toggles.showTropicCancer}
            onChange={() => toggleVisual('showTropicCancer')}
          />
          <Toggle
            label="Tropic of Capricorn (23.4°S)"
            description="Overhead Sun latitude on December Solstice"
            checked={toggles.showTropicCapricorn}
            onChange={() => toggleVisual('showTropicCapricorn')}
          />
          <Toggle
            label="Arctic Circle (66.6°N)"
            description="Polar day in June · polar night in December"
            checked={toggles.showArcticCircle}
            onChange={() => toggleVisual('showArcticCircle')}
          />
          <Toggle
            label="Antarctic Circle (66.6°S)"
            description="Polar day in December · polar night in June"
            checked={toggles.showAntarcticCircle}
            onChange={() => toggleVisual('showAntarcticCircle')}
          />
        </div>
      </section>

      {/* Camera */}
      <section className="space-y-2.5 pt-4 border-t border-[#A3D9FF]/10" aria-labelledby="ctrl-camera-heading">
        <div className="flex items-center justify-between">
          <h3
            id="ctrl-camera-heading"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]"
          >
            <Camera className="w-3 h-3" />
            Camera View
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => requestZoom('in')}
              aria-label="Zoom in"
              className="w-7 h-7 inline-flex items-center justify-center rounded border border-[#A3D9FF]/16 bg-[#0B1220] text-[#A4B1C2] hover:text-[#F4F7FC] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => requestZoom('out')}
              aria-label="Zoom out"
              className="w-7 h-7 inline-flex items-center justify-center rounded border border-[#A3D9FF]/16 bg-[#0B1220] text-[#A4B1C2] hover:text-[#F4F7FC] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => requestCameraPreset(preset.id)}
              className={cn(
                'h-8 px-2.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer truncate',
                cameraPreset === preset.id
                  ? 'bg-[#55B9F5]/18 border-[#55B9F5]/50 text-[#A3D9FF]'
                  : 'bg-[#0B1220] border-[#A3D9FF]/12 text-[#A4B1C2] hover:text-[#F4F7FC] hover:border-[#A3D9FF]/28'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[#6F7F96] leading-snug">
          Drag to orbit · Scroll or pinch to zoom · Right-drag to pan.
        </p>
      </section>
    </div>
  );
}
