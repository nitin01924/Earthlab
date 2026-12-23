import { useMemo } from 'react';
import { useMediaQuery } from './useMediaQuery';

export interface QualityPreset {
  tier: 'low' | 'medium' | 'high';
  textureTier: 'std' | 'hq';
  dpr: [number, number];
  earthSegments: number;
  starCount: number;
  enableClouds: boolean;
  sunSegments: number;
  antialias: boolean;
}

/**
 * Selects sensible adaptive rendering settings based on viewport,
 * hardware concurrency, and optional device memory hints.
 */
export function useQualityPreset(): QualityPreset {
  const isMobile = useMediaQuery('(max-width: 768px)');

  return useMemo(() => {
    const cores =
      typeof navigator !== 'undefined' && navigator.hardwareConcurrency
        ? navigator.hardwareConcurrency
        : 4;
    const memory =
      typeof navigator !== 'undefined' &&
      'deviceMemory' in navigator &&
      typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
        ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
        : 4;

    if (cores <= 2 || memory <= 2) {
      return {
        tier: 'low',
        textureTier: 'std',
        dpr: [1, 1.25],
        earthSegments: 42,
        starCount: 750,
        enableClouds: false,
        sunSegments: 24,
        antialias: false,
      };
    }

    if (isMobile || cores <= 4 || memory <= 4) {
      return {
        tier: 'medium',
        textureTier: 'std',
        dpr: [1, 1.65],
        earthSegments: 56,
        starCount: 1400,
        enableClouds: true,
        sunSegments: 32,
        antialias: true,
      };
    }

    return {
      tier: 'high',
      textureTier: 'hq',
      dpr: [1, 2],
      earthSegments: 72,
      starCount: 2400,
      enableClouds: true,
      sunSegments: 44,
      antialias: true,
    };
  }, [isMobile]);
}
