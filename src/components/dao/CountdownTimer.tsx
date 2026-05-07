'use client';
import { useCountdown } from '@/hooks';
import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  endTime: number;
  compact?: boolean;
}

export function CountdownTimer({ endTime, compact = false }: CountdownTimerProps) {
  const { days, hours, minutes, seconds, isExpired, label } = useCountdown(endTime);

  if (compact) {
    return (
      <span className={cn('font-mono font-medium', isExpired ? 'text-dao-muted' : 'text-dao-warn')}>
        {isExpired ? 'Ended' : label}
      </span>
    );
  }

  if (isExpired) {
    return (
      <div className="flex items-center gap-2 text-dao-muted">
        <span className="text-lg">⏱</span>
        <span className="font-medium">Voting period has ended</span>
      </div>
    );
  }

  const blocks = [
    { label: 'Days', value: days },
    { label: 'Hours', value: hours },
    { label: 'Mins', value: minutes },
    { label: 'Secs', value: seconds },
  ];

  return (
    <div className="flex items-center gap-2">
      {blocks.map(({ label, value }, i) => (
        <div key={label} className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <div className="bg-dao-card border border-dao-border rounded-lg px-3 py-2 min-w-[52px] text-center">
              <span className="font-mono text-xl font-bold text-dao-text tabular-nums">
                {String(value).padStart(2, '0')}
              </span>
            </div>
            <span className="text-dao-muted text-xs mt-1">{label}</span>
          </div>
          {i < 3 && (
            <span className="text-dao-muted font-bold text-lg mb-4">:</span>
          )}
        </div>
      ))}
    </div>
  );
}
