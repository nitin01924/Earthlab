/**
 * Configurable narration service for EarthLab Experiences.
 *
 * Architecture:
 * - Supports an optional licensed external TTS provider configured exclusively via
 *   environment variables (never hardcoded credentials):
 *     VITE_TTS_PROVIDER = "custom-endpoint" | "browser"
 *     VITE_TTS_ENDPOINT = "https://your-server.example/api/tts"
 * - Automatically falls back to Browser Web Speech API (window.speechSynthesis),
 *   preferring a calm, warm British English (en-GB) voice with measured pacing.
 * - Never auto-plays before user interaction, and handles interruptions gracefully.
 */

export type NarrationEngineStatus = 'idle' | 'speaking' | 'paused' | 'unsupported' | 'error';

export interface SpeakOptions {
  text: string;
  rateMultiplier?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

class NarrationService {
  private audioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private currentProvider: 'external' | 'browser' = 'browser';

  private get externalEndpoint(): string | undefined {
    const provider = import.meta.env.VITE_TTS_PROVIDER as string | undefined;
    const endpoint = import.meta.env.VITE_TTS_ENDPOINT as string | undefined;
    if (provider === 'custom-endpoint' && endpoint && endpoint.trim().length > 0) {
      return endpoint.trim();
    }
    return undefined;
  }

  public isSupported(): boolean {
    if (this.externalEndpoint) return true;
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public getActiveProviderLabel(): string {
    return this.externalEndpoint ? 'Configured TTS Provider' : 'Browser Voice (en-GB)';
  }

  private pickBritishVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Prefer calm natural-history style British English voices if available on the user's OS
    const preferredNames = [
      'daniel',
      'oliver',
      'arthur',
      'george',
      'google uk english male',
      'microsoft george',
      'microsoft ryan',
      'serena',
      'kate',
      'martha',
      'google uk english female',
    ];
    for (const target of preferredNames) {
      const match = voices.find((v) => v.name.toLowerCase().includes(target));
      if (match) return match;
    }

    const gbVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en-gb'));
    if (gbVoice) return gbVoice;

    return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
  }

  public stop(): void {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech cancel edge cases
      }
    }
  }

  public pause(): void {
    if (this.currentProvider === 'external' && this.audioEl) {
      this.audioEl.pause();
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore pause edge cases
      }
    }
  }

  public resume(): void {
    if (this.currentProvider === 'external' && this.audioEl) {
      this.audioEl.play().catch(() => {});
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore resume edge cases
      }
    }
  }

  public async speak({ text, rateMultiplier = 1, onStart, onEnd, onError }: SpeakOptions): Promise<void> {
    this.stop();

    const endpoint = this.externalEndpoint;
    if (endpoint) {
      try {
        this.currentProvider = 'external';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            locale: 'en-GB',
            style: 'calm-documentary',
            speed: Math.min(1.5, Math.max(0.75, rateMultiplier)),
          }),
        });
        if (!res.ok) throw new Error(`TTS endpoint responded ${res.status}`);
        const blob = await res.blob();
        this.activeObjectUrl = URL.createObjectURL(blob);
        const audio = new Audio(this.activeObjectUrl);
        audio.playbackRate = Math.min(1.5, Math.max(0.75, rateMultiplier));
        this.audioEl = audio;
        audio.onplay = () => onStart?.();
        audio.onended = () => onEnd?.();
        audio.onerror = () => onError?.();
        await audio.play();
        return;
      } catch {
        // Gracefully fall back to browser speech synthesis if external provider fails
      }
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onError?.();
      return;
    }

    try {
      this.currentProvider = 'browser';
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-GB';
      // Measured documentary pacing & slightly deeper calm pitch
      utterance.rate = Math.min(1.45, Math.max(0.72, 0.9 * rateMultiplier));
      utterance.pitch = 0.94;
      const voice = this.pickBritishVoice();
      if (voice) utterance.voice = voice;

      utterance.onstart = () => onStart?.();
      utterance.onend = () => onEnd?.();
      utterance.onerror = () => onError?.();

      window.speechSynthesis.speak(utterance);
    } catch {
      onError?.();
    }
  }
}

export const narrationService = new NarrationService();
