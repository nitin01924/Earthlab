import { useEffect, useState } from 'react';

let cachedSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedSupport = Boolean(gl);
    return cachedSupport;
  } catch {
    cachedSupport = false;
    return false;
  }
}

export function useWebGLSupport(): boolean {
  const [supported, setSupported] = useState<boolean>(() => detectWebGLSupport());

  useEffect(() => {
    setSupported(detectWebGLSupport());
  }, []);

  return supported;
}
