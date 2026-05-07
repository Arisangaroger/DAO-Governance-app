'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ThumbsUp, ThumbsDown, Minus, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useTokenBalance } from '@/hooks';

interface VoteButtonsProps {
  proposalId: string;
  canVote: boolean;
  hasVoted: boolean;
  userVote: 'yes' | 'no' | 'abstain' | null;
  isExpired: boolean;
  onVote: (support: 'yes' | 'no' | 'abstain') => void;
  votingPower: number;
}

export function VoteButtons({
  proposalId,
  canVote,
  hasVoted,
  userVote,
  isExpired,
  onVote,
  votingPower,
}: VoteButtonsProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const handleVote = async (support: 'yes' | 'no' | 'abstain') => {
    if (!canVote) return;
    setLoading(support);
    // Simulate tx
    await new Promise((r) => setTimeout(r, 1200));
    onVote(support);
    setLoading(null);
    setConfirmed(support);
    setTimeout(() => setConfirmed(null), 3000);
  };

  if (hasVoted && userVote) {
    return (
      <div className="space-y-3">
        <div className={cn(
          'flex items-center gap-3 p-4 rounded-xl border',
          userVote === 'yes' ? 'bg-dao-yes/10 border-dao-yes/30' :
          userVote === 'no' ? 'bg-dao-no/10 border-dao-no/30' :
          'bg-dao-border/50 border-dao-border'
        )}>
          <CheckCircle2 size={20} className={
            userVote === 'yes' ? 'text-dao-yes' :
            userVote === 'no' ? 'text-dao-no' : 'text-dao-muted'
          } />
          <div>
            <p className="text-dao-text font-semibold text-sm">
              You voted <span className={cn(
                'font-bold uppercase',
                userVote === 'yes' ? 'text-dao-yes' :
                userVote === 'no' ? 'text-dao-no' : 'text-dao-muted'
              )}>{userVote}</span>
            </p>
            <p className="text-dao-muted text-xs">
              with {votingPower} GT voting power
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div className="flex items-center gap-2 p-4 rounded-xl border border-dao-border bg-dao-surface text-dao-muted text-sm">
        <AlertCircle size={16} />
        <span>Voting period has ended</span>
      </div>
    );
  }

  if (!canVote) {
    return (
      <div className="flex items-center gap-2 p-4 rounded-xl border border-dao-border bg-dao-surface text-dao-muted text-sm">
        <AlertCircle size={16} />
        <span>Connect wallet to vote</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="text-xs text-dao-muted flex items-center gap-1.5 mb-1">
        <span>Your vote will carry</span>
        <span className="text-dao-accent font-semibold">{votingPower} GT</span>
        <span>of weight</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {/* Yes */}
        <button
          onClick={() => handleVote('yes')}
          disabled={!!loading}
          className={cn(
            'group flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 font-semibold text-sm',
            'border-dao-yes/30 bg-dao-yes/5 text-dao-yes',
            'hover:border-dao-yes hover:bg-dao-yes/15 hover:shadow-yes hover:scale-[1.02]',
            'active:scale-[0.98]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100'
          )}
        >
          {loading === 'yes' ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ThumbsUp size={20} className="group-hover:scale-110 transition-transform" />
          )}
          <span>{loading === 'yes' ? 'Voting...' : 'Vote Yes'}</span>
        </button>

        {/* Abstain */}
        <button
          onClick={() => handleVote('abstain')}
          disabled={!!loading}
          className={cn(
            'group flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 font-semibold text-sm',
            'border-dao-border bg-dao-surface text-dao-muted',
            'hover:border-dao-subtle hover:bg-dao-card hover:text-dao-text hover:scale-[1.02]',
            'active:scale-[0.98]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100'
          )}
        >
          {loading === 'abstain' ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Minus size={20} className="group-hover:scale-110 transition-transform" />
          )}
          <span>{loading === 'abstain' ? 'Voting...' : 'Abstain'}</span>
        </button>

        {/* No */}
        <button
          onClick={() => handleVote('no')}
          disabled={!!loading}
          className={cn(
            'group flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 font-semibold text-sm',
            'border-dao-no/30 bg-dao-no/5 text-dao-no',
            'hover:border-dao-no hover:bg-dao-no/15 hover:shadow-no hover:scale-[1.02]',
            'active:scale-[0.98]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100'
          )}
        >
          {loading === 'no' ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ThumbsDown size={20} className="group-hover:scale-110 transition-transform" />
          )}
          <span>{loading === 'no' ? 'Voting...' : 'Vote No'}</span>
        </button>
      </div>
    </div>
  );
}
