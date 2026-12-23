import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'accent' | 'solar' | 'neutral' | 'success';
  className?: string;
}

const styles = {
  accent: 'bg-[#55B9F5]/12 text-[#A3D9FF] border-[#55B9F5]/30',
  solar: 'bg-[#F5B955]/12 text-[#FFD992] border-[#F5B955]/30',
  neutral: 'bg-[#111C2D] text-[#A4B1C2] border-[#A3D9FF]/14',
  success: 'bg-[#34D399]/12 text-[#86EFAC] border-[#34D399]/30',
};

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
