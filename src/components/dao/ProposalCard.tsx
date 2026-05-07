'use client';
import Link from 'next/link';
import { Proposal } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VoteBar } from './VoteBar';
import { CountdownTimer } from './CountdownTimer';
import { formatAddress, formatNumber, getWarnings } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { ArrowRight, User, Tag } from 'lucide-react';
import { useDAOStore } from '@/lib/store';

interface ProposalCardProps {
  proposal: Proposal;
  index?: number;
}

export function ProposalCard({ proposal, index = 0 }: ProposalCardProps) {
  const userState = useDAOStore((s) => s.userState);
  const userVote = userState.proposalVotes[proposal.id] || null;
  const warnings = getWarnings(proposal);
  const isActive = proposal.status === 'active';

  return (
    <Link
      href={`/proposal/${proposal.id}`}
      className={cn(
        'group block bg-dao-card border border-dao-border rounded-2xl overflow-hidden',
        'hover:border-dao-border-light hover:shadow-dao-lg transition-all duration-300',
        'hover:translate-y-[-2px]',
        'animate-slide-up'
      )}
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}
    >
      {/* Top accent line for active proposals */}
      {isActive && (
        <div className="h-0.5 bg-gradient-to-r from-dao-accent/60 via-dao-accent to-dao-accent/60" />
      )}

      <div className="p-6">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={proposal.status} />
              {userVote && (
                <span className={cn(
                  'text-xs font-medium px-2 py-0.5 rounded-full border',
                  userVote === 'yes' ? 'text-dao-yes bg-dao-yes/10 border-dao-yes/30' :
                  userVote === 'no' ? 'text-dao-no bg-dao-no/10 border-dao-no/30' :
                  'text-dao-muted bg-dao-border/50 border-dao-border'
                )}>
                  You voted {userVote}
                </span>
              )}
            </div>
            <h3 className="text-dao-text font-bold text-lg leading-tight group-hover:text-white transition-colors line-clamp-2">
              {proposal.title}
            </h3>
          </div>
          <ArrowRight
            size={18}
            className="text-dao-muted group-hover:text-dao-accent group-hover:translate-x-1 transition-all shrink-0 mt-1"
          />
        </div>

        {/* Description preview */}
        <p className="text-dao-muted text-sm leading-relaxed mb-4 line-clamp-2">
          {proposal.description.replace(/#+\s/g, '').replace(/\*\*/g, '').slice(0, 200)}
        </p>

        {/* Tags */}
        {proposal.tags && proposal.tags.length > 0 && (
          <div className="flex items-center gap-1.5 mb-4 flex-wrap">
            {proposal.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs text-dao-muted bg-dao-surface border border-dao-border rounded-md px-2 py-0.5"
              >
                <Tag size={9} />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Vote bar */}
        <div className="mb-4">
          <VoteBar
            yesVotes={proposal.yesVotes}
            noVotes={proposal.noVotes}
            abstainVotes={proposal.abstainVotes}
            compact
            showLabels={false}
          />
          <div className="flex justify-between mt-2 text-xs text-dao-muted">
            <span className="text-dao-yes font-medium">
              ✓ {formatNumber(proposal.yesVotes)} Yes
            </span>
            <span>
              {formatNumber(proposal.yesVotes + proposal.noVotes + proposal.abstainVotes)} total votes
            </span>
            <span className="text-dao-no font-medium">
              ✗ {formatNumber(proposal.noVotes)} No
            </span>
          </div>
        </div>

        {/* Warnings for active proposals */}
        {warnings.length > 0 && (
          <div className="mb-4 space-y-1">
            {warnings.slice(0, 1).map((w, i) => (
              <div key={i} className="text-xs text-dao-warn bg-dao-warn/5 border border-dao-warn/20 rounded-lg px-3 py-2">
                {w}
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-dao-border">
          <div className="flex items-center gap-1.5 text-xs text-dao-muted">
            <User size={11} />
            <span>{formatAddress(proposal.proposer)}</span>
          </div>
          {isActive ? (
            <div className="text-xs flex items-center gap-1.5 text-dao-warn">
              <span className="w-1.5 h-1.5 rounded-full bg-dao-warn animate-pulse" />
              <CountdownTimer endTime={proposal.endTime} compact />
              <span className="text-dao-muted">remaining</span>
            </div>
          ) : proposal.executedAt ? (
            <span className="text-xs text-purple-400">
              Executed {new Date(proposal.executedAt).toLocaleDateString()}
            </span>
          ) : (
            <span className="text-xs text-dao-muted">
              Ended {new Date(proposal.endTime).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
