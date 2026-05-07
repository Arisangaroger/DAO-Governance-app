'use client';
import { formatNumber, formatPercentage, calculateVotePercentages } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface VoteBarProps {
  yesVotes: number;
  noVotes: number;
  abstainVotes?: number;
  quorumRequired?: number;
  showLabels?: boolean;
  compact?: boolean;
  userVote?: 'yes' | 'no' | 'abstain' | null;
}

export function VoteBar({
  yesVotes,
  noVotes,
  abstainVotes = 0,
  quorumRequired,
  showLabels = true,
  compact = false,
  userVote,
}: VoteBarProps) {
  const { yes: yesPct, no: noPct, abstain: abstainPct, total } = calculateVotePercentages(yesVotes, noVotes, abstainVotes);
  const quorumPct = quorumRequired ? Math.min((total / quorumRequired) * 100, 100) : null;

  return (
    <div className="space-y-3">
      {showLabels && (
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center gap-2">
            <span className={cn(
              'flex items-center gap-1.5 font-semibold',
              userVote === 'yes' ? 'text-dao-yes' : 'text-dao-yes/80'
            )}>
              {userVote === 'yes' && <span className="text-dao-yes text-xs">▶</span>}
              <span className="w-2 h-2 rounded-full bg-dao-yes inline-block" />
              Yes
              <span className="text-dao-text/70 font-normal">{formatNumber(yesVotes)}</span>
            </span>
          </div>
          <span className="text-dao-text/50 font-medium">{formatPercentage(yesPct)}</span>
        </div>
      )}

      {/* Progress Bar */}
      <div className={cn('relative bg-dao-border rounded-full overflow-hidden', compact ? 'h-2' : 'h-3')}>
        <div className="absolute inset-0 flex">
          <div
            className="bg-gradient-to-r from-dao-yes to-emerald-400 transition-all duration-700 ease-out"
            style={{ width: `${yesPct}%` }}
          />
          <div
            className="bg-dao-border/50 transition-all duration-700 ease-out"
            style={{ width: `${abstainPct}%` }}
          />
          <div
            className="bg-gradient-to-r from-red-600 to-dao-no transition-all duration-700 ease-out"
            style={{ width: `${noPct}%` }}
          />
        </div>
        {/* 50% mark */}
        <div className="absolute top-0 bottom-0 w-px bg-dao-text/20" style={{ left: '50%' }} />
      </div>

      {showLabels && (
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center gap-2">
            <span className={cn(
              'flex items-center gap-1.5 font-semibold',
              userVote === 'no' ? 'text-dao-no' : 'text-dao-no/80'
            )}>
              {userVote === 'no' && <span className="text-dao-no text-xs">▶</span>}
              <span className="w-2 h-2 rounded-full bg-dao-no inline-block" />
              No
              <span className="text-dao-text/70 font-normal">{formatNumber(noVotes)}</span>
            </span>
          </div>
          <span className="text-dao-text/50 font-medium">{formatPercentage(noPct)}</span>
        </div>
      )}

      {/* Quorum indicator */}
      {quorumRequired && quorumPct !== null && !compact && (
        <div className="pt-1">
          <div className="flex justify-between text-xs text-dao-muted mb-1.5">
            <span>Quorum Progress</span>
            <span className={cn(
              'font-medium',
              quorumPct >= 100 ? 'text-dao-yes' : quorumPct >= 60 ? 'text-dao-warn' : 'text-dao-no'
            )}>
              {formatPercentage(quorumPct)} {quorumPct >= 100 ? '✓' : `(need ${formatNumber(quorumRequired - total)} more)`}
            </span>
          </div>
          <div className="h-1.5 bg-dao-border rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-700',
                quorumPct >= 100 ? 'bg-dao-yes' : quorumPct >= 60 ? 'bg-dao-warn' : 'bg-dao-accent'
              )}
              style={{ width: `${quorumPct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
