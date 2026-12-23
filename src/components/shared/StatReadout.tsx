import { cn } from '@/lib/utils';

export interface StatReadoutProps {
  label: string;
  value: string;
  subtext?: string;
  accent?: 'default' | 'blue' | 'solar';
  className?: string;
}

export function StatReadout({
  label,
  value,
  subtext,
  accent = 'default',
  className,
}: StatReadoutProps) {
  const valueColor =
    accent === 'blue'
      ? 'text-[#A3D9FF]'
      : accent === 'solar'
        ? 'text-[#FFD992]'
        : 'text-[#F4F7FC]';

  return (
    <div
      className={cn(
        'rounded-lg border border-[#A3D9FF]/12 bg-[#0B1220]/80 px-3 py-2.5',
        className
      )}
    >
      <div className="text-[10px] font-medium uppercase tracking-wider text-[#6F7F96]">
        {label}
      </div>
      <div className={cn('font-mono text-sm font-semibold mt-0.5 tabular-nums', valueColor)}>
        {value}
      </div>
      {subtext && <div className="text-[11px] text-[#A4B1C2] mt-0.5 leading-tight">{subtext}</div>}
    </div>
  );
}
