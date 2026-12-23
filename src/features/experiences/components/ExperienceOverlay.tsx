import { useEffect, useRef, useState } from 'react';
import {
  Captions,
  CaptionsOff,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSeasonsStore } from '@/features/seasons/store/useSeasonsStore';
import { SEASONS_DOCUMENTARY_SCENES } from '../data/seasonsDocumentary';
import { narrationService } from '../narration/narrationService';
import { cn } from '@/lib/utils';

const SPEEDS = [0.8, 1, 1.25, 1.5];

export function ExperienceOverlay() {
  const isActive = useSeasonsStore((s) => s.isExperienceActive);
  const sceneIndex = useSeasonsStore((s) => s.experienceSceneIndex);
  const isPlaying = useSeasonsStore((s) => s.experienceIsPlaying);
  const speed = useSeasonsStore((s) => s.experienceSpeed);
  const narrationEnabled = useSeasonsStore((s) => s.narrationEnabled);
  const captionsEnabled = useSeasonsStore((s) => s.captionsEnabled);

  const setScene = useSeasonsStore((s) => s.setExperienceScene);
  const setPlaying = useSeasonsStore((s) => s.setExperiencePlaying);
  const setSpeed = useSeasonsStore((s) => s.setExperienceSpeed);
  const toggleNarration = useSeasonsStore((s) => s.toggleNarration);
  const toggleCaptions = useSeasonsStore((s) => s.toggleCaptions);
  const exitExperience = useSeasonsStore((s) => s.exitExperience);

  const setDayOfYear = useSeasonsStore((s) => s.setDayOfYear);
  const setIsPlayingOrbit = useSeasonsStore((s) => s.setIsPlaying);
  const setSpeedOrbit = useSeasonsStore((s) => s.setSpeed);
  const setEarthSpinning = useSeasonsStore((s) => s.setEarthSpinning);
  const setSelectedHemisphere = useSeasonsStore((s) => s.setSelectedHemisphere);
  const requestCameraPreset = useSeasonsStore((s) => s.requestCameraPreset);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const timerRef = useRef<number | null>(null);

  const scene = SEASONS_DOCUMENTARY_SCENES[sceneIndex];

  // Apply scene state to the live 3D simulation engine whenever scene changes
  useEffect(() => {
    if (!isActive || !scene) return;

    useSeasonsStore.setState((state) => ({
      toggles: { ...state.toggles, ...scene.toggles },
    }));

    if (scene.dayOfYear !== undefined) {
      setDayOfYear(scene.dayOfYear);
    }
    setEarthSpinning(scene.earthSpinning);
    setIsPlayingOrbit(Boolean(scene.animateOrbit && isPlaying));
    if (scene.orbitSpeed) setSpeedOrbit(scene.orbitSpeed);
    if (scene.hemisphere) setSelectedHemisphere(scene.hemisphere);
    requestCameraPreset(scene.cameraPreset);
    setElapsedSec(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, sceneIndex, replayNonce]);

  // Synchronize orbit play/pause with cinematic playback state
  useEffect(() => {
    if (!isActive || !scene) return;
    if (scene.animateOrbit) {
      setIsPlayingOrbit(isPlaying);
    } else {
      setIsPlayingOrbit(false);
    }
  }, [isActive, isPlaying, scene, setIsPlayingOrbit]);

  // Synchronized narration speech synthesis (never autoplays before user opened Experience)
  useEffect(() => {
    if (!isActive || !scene) {
      narrationService.stop();
      return;
    }

    if (isPlaying && narrationEnabled) {
      void narrationService.speak({
        text: scene.narration,
        rateMultiplier: speed,
      });
    } else if (!isPlaying) {
      narrationService.pause();
    } else {
      narrationService.stop();
    }

    return () => {
      narrationService.stop();
    };
  }, [isActive, sceneIndex, isPlaying, narrationEnabled, speed, replayNonce, scene]);

  // Progress timer advancing elapsed seconds cleanly without cross-component setState inside updaters
  useEffect(() => {
    if (!isActive || !isPlaying || !scene) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const stepMs = 150;
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => prev + stepMs / 1000);
    }, stepMs);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive, isPlaying, scene]);

  // Advance scene cleanly in a dedicated effect once current scene duration completes
  useEffect(() => {
    if (!isActive || !isPlaying || !scene) return;
    const effectiveDuration = scene.durationSec / speed;
    if (elapsedSec < effectiveDuration) return;

    if (sceneIndex < SEASONS_DOCUMENTARY_SCENES.length - 1) {
      setScene(sceneIndex + 1);
      setElapsedSec(0);
    } else {
      setPlaying(false);
    }
  }, [isActive, isPlaying, scene, elapsedSec, speed, sceneIndex, setScene, setPlaying]);

  if (!isActive || !scene) return null;

  const effectiveDuration = scene.durationSec / speed;
  const pct = Math.min(100, (elapsedSec / effectiveDuration) * 100);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-3 sm:p-5"
        role="region"
        aria-label="EarthLab Experiences: Why Do Seasons Change?"
      >
        {/* Top cinematic bar */}
        <div className="pointer-events-auto flex items-start justify-between gap-3">
          <div className="rounded-xl border border-[#A3D9FF]/22 bg-[#050914]/86 backdrop-blur-md px-4 py-2.5 shadow-xl">
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#A3D9FF]">
              EarthLab Experiences · Scene {scene.sceneNumber} / {SEASONS_DOCUMENTARY_SCENES.length}
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#F4F7FC] mt-0.5 leading-tight">
              {scene.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              narrationService.stop();
              exitExperience();
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#A3D9FF]/22 bg-[#050914]/88 backdrop-blur-md text-xs font-medium text-[#F4F7FC] hover:bg-[#111C2D] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>

        {/* Bottom captions + documentary controls */}
        <div className="pointer-events-auto mx-auto w-full max-w-3xl space-y-2.5">
          {/* Synchronized caption band */}
          {captionsEnabled && (
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-xl border border-[#A3D9FF]/16 bg-[#050914]/88 backdrop-blur-md px-4 py-3 text-center shadow-2xl"
            >
              <p className="text-xs sm:text-sm text-[#F4F7FC] leading-relaxed font-normal">
                “{scene.narration}”
              </p>
              {scene.captionNote && (
                <p className="text-[10px] font-mono text-[#A3D9FF] mt-1.5 tracking-wide">
                  {scene.captionNote}
                </p>
              )}
            </motion.div>
          )}

          {/* Control console */}
          <div className="rounded-xl border border-[#A3D9FF]/20 bg-[#050914]/92 backdrop-blur-md px-3.5 py-3 shadow-2xl space-y-2.5">
            {/* Clickable 8-scene timeline progress bar */}
            <div className="flex items-center gap-1" role="tablist" aria-label="Documentary scenes">
              {SEASONS_DOCUMENTARY_SCENES.map((s, idx) => {
                const fill = idx < sceneIndex ? 100 : idx === sceneIndex ? pct : 0;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === sceneIndex}
                    title={`Scene ${s.sceneNumber}: ${s.title}`}
                    onClick={() => {
                      setScene(idx);
                      setPlaying(true);
                    }}
                    className="group relative flex-1 h-2 rounded-full bg-[#111C2D] overflow-hidden cursor-pointer"
                  >
                    <span
                      className="block h-full bg-[#55B9F5] transition-[width] duration-150"
                      style={{ width: `${fill}%` }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Transport controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={sceneIndex === 0}
                  onClick={() => setScene(sceneIndex - 1)}
                  aria-label="Previous scene"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#A3D9FF]/15 bg-[#0B1220] text-[#F4F7FC] hover:bg-[#111C2D] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (elapsedSec >= effectiveDuration && sceneIndex === SEASONS_DOCUMENTARY_SCENES.length - 1) {
                      setScene(0);
                      setPlaying(true);
                    } else {
                      setPlaying(!isPlaying);
                    }
                  }}
                  aria-label={isPlaying ? 'Pause experience' : 'Play experience'}
                  className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#55B9F5] text-[#050914] text-xs font-semibold hover:bg-[#7FD2FF] transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReplayNonce((n) => n + 1);
                    setElapsedSec(0);
                    setPlaying(true);
                  }}
                  aria-label="Replay current scene"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#A3D9FF]/15 bg-[#0B1220] text-[#A4B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={sceneIndex === SEASONS_DOCUMENTARY_SCENES.length - 1}
                  onClick={() => setScene(sceneIndex + 1)}
                  aria-label="Next scene"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#A3D9FF]/15 bg-[#0B1220] text-[#F4F7FC] hover:bg-[#111C2D] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Speed, Narration & Captions */}
              <div className="flex items-center gap-1.5">
                <div className="inline-flex rounded-lg border border-[#A3D9FF]/15 bg-[#0B1220] p-0.5">
                  {SPEEDS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpeed(sp)}
                      className={cn(
                        'px-2 py-1 rounded text-[10px] font-mono transition-colors cursor-pointer',
                        speed === sp
                          ? 'bg-[#55B9F5]/24 text-[#A3D9FF]'
                          : 'text-[#6F7F96] hover:text-[#F4F7FC]'
                      )}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={toggleNarration}
                  aria-label={narrationEnabled ? 'Mute narration' : 'Enable narration'}
                  title={`Narration (${narrationService.getActiveProviderLabel()})`}
                  className={cn(
                    'w-8 h-8 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer',
                    narrationEnabled
                      ? 'border-[#55B9F5]/45 bg-[#55B9F5]/16 text-[#A3D9FF]'
                      : 'border-[#A3D9FF]/15 bg-[#0B1220] text-[#6F7F96]'
                  )}
                >
                  {narrationEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleCaptions}
                  aria-label={captionsEnabled ? 'Hide captions' : 'Show captions'}
                  title="Toggle captions"
                  className={cn(
                    'w-8 h-8 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer',
                    captionsEnabled
                      ? 'border-[#55B9F5]/45 bg-[#55B9F5]/16 text-[#A3D9FF]'
                      : 'border-[#A3D9FF]/15 bg-[#0B1220] text-[#6F7F96]'
                  )}
                >
                  {captionsEnabled ? (
                    <Captions className="w-3.5 h-3.5" />
                  ) : (
                    <CaptionsOff className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
