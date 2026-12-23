import { cn } from '@/lib/utils';

export interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: () => void;
  description?: string;
  accentColor?: string;
}

export function Toggle({ label, checked, onChange, description }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer',
        checked
          ? 'bg-[#111C2D] border-[#55B9F5]/35 text-[#F4F7FC]'
          : 'bg-[#0B1220]/70 border-[#A3D9FF]/10 text-[#A4B1C2] hover:border-[#A3D9FF]/22 hover:text-[#F4F7FC]'
      )}
    >
      <div className="min-w-0">
        <div className="text-xs font-medium leading-tight">{label}</div>
        {description && (
          <div className="text-[11px] text-[#6F7F96] mt-0.5 truncate">{description}</div>
        )}
      </div>
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors duration-150',
          checked
            ? 'bg-[#55B9F5]/30 border-[#55B9F5]/70'
            : 'bg-[#050914] border-[#A3D9FF]/20'
        )}
      >
        <span
          className={cn(
            'inline-block h-3.5 w-3.5 rounded-full bg-[#F4F7FC] transition-transform duration-150 mt-[2px]',
            checked ? 'translate-x-[18px] bg-[#A3D9FF]' : 'translate-x-[2px] bg-[#6F7F96]'
          )}
        />
      </span>
    </button>
  );
}
