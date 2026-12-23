import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'solar';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#55B9F5] text-[#050914] hover:bg-[#7FD2FF] border border-[#55B9F5]/80 font-semibold',
  secondary:
    'bg-[#111C2D] text-[#F4F7FC] hover:bg-[#18263C] border border-[#A3D9FF]/20',
  ghost:
    'bg-transparent text-[#A4B1C2] hover:text-[#F4F7FC] hover:bg-[#111C2D]/70 border border-transparent',
  solar:
    'bg-[#F5B955]/15 text-[#FFD992] hover:bg-[#F5B955]/25 border border-[#F5B955]/40 font-medium',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
  md: 'h-10 px-4 text-sm rounded-lg gap-2',
  lg: 'h-12 px-6 text-sm rounded-lg gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'secondary', size = 'md', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none select-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = 'Button';
