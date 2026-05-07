'use client';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import { useProposal, useVoting, useWallet } from '@/hooks';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VoteBar } from '@/components/dao/VoteBar';
import { VoteButtons } from '@/components/dao/VoteButtons';
import { CountdownTimer } from '@/components/dao/CountdownTimer';
import { ExecutionPreview } from '@/components/dao/ExecutionPreview';
import { formatAddress, formatNumber, getTimeRemaining, getWarnings, isQuorumMet, canExecute } from '@/lib/utils';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
  ArrowLeft, User, Calendar, Tag, AlertTriangle, CheckCircle2,
  Loader2, PlayCircle, Clock, Users, ShieldCheck
} from 'lucide-react';
import { useState } from 'react';

function MarkdownContent({ content }: { content: string }) {
  const html = content
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hlu])/gm, '<p>')
    .replace(/(<p>)(<[hlu])/g, '$2');

  return (
    <div
      className="prose-dao"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const proposal = useProposal(id);
  const { vote, execute, userVote, hasVoted, canVote } = useVoting(id);
  const { votingPower, isConnected } = useWallet();
  const [executing, setExecuting] = useState(false);
  const [executed, setExecuted] = useState(false);

  if (!proposal) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-dao-text">Proposal not found</h2>
        <Link href="/proposals" className="text-dao-accent hover:underline mt-4 inline-block">
          ← Back to proposals
        </Link>
      </div>
    );
  }

  const timeLeft = getTimeRemaining(proposal.endTime);
  const warnings = getWarnings(proposal);
  const quorumMet = isQuorumMet(proposal.yesVotes, proposal.noVotes, proposal.abstainVotes, proposal.quorumRequired);
  const canExec = canExecute(proposal) && !executed;
  const totalVotes = proposal.yesVotes + proposal.noVotes + proposal.abstainVotes;
  const quorumPct = Math.min((totalVotes / proposal.quorumRequired) * 100, 100);

  const handleExecute = async () => {
    setExecuting(true);
    await new Promise(r => setTimeout(r, 2000));
    execute();
    setExecuting(false);
    setExecuted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-dao-muted hover:text-dao-text transition-colors mb-6 text-sm animate-fade-in"
      >
        <ArrowLeft size={16} />
        Back to proposals
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title card */}
          <div className="bg-dao-card border border-dao-border rounded-2xl p-7 animate-slide-up">
            <div className="flex items-start gap-3 mb-4 flex-wrap">
              <StatusBadge status={proposal.status} size="lg" />
              {proposal.tags?.map(tag => (
                <span key={tag} className="flex items-center gap-1 text-xs text-dao-muted bg-dao-surface border border-dao-border rounded-md px-2 py-1">
                  <Tag size={10} />
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-dao-text font-display leading-tight mb-4">
              {proposal.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-dao-muted">
              <div className="flex items-center gap-1.5">
                <User size={14} />
                <span>Proposed by</span>
                <span className="font-mono text-dao-text">{formatAddress(proposal.proposer, 8)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={14} />
                <span>Started {new Date(proposal.startTime).toLocaleDateString()}</span>
              </div>
              {proposal.executedAt && (
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-purple-400" />
                  <span className="text-purple-400">Executed {new Date(proposal.executedAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div
            className="bg-dao-card border border-dao-border rounded-2xl p-7 animate-slide-up"
            style={{ animationDelay: '80ms', animationFillMode: 'both' }}
          >
            <h2 className="text-lg font-bold text-dao-text mb-5 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-dao-accent" />
              Description
            </h2>
            <MarkdownContent content={proposal.description} />
          </div>

          {/* Execution Preview */}
          <div
            className="bg-dao-card border border-dao-border rounded-2xl p-7 animate-slide-up"
            style={{ animationDelay: '160ms', animationFillMode: 'both' }}
          >
            <h2 className="text-lg font-bold text-dao-text mb-5 flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-purple-400" />
              On-chain Execution
            </h2>
            <ExecutionPreview actions={proposal.actions} />
          </div>

          {/* Execute button */}
          {(canExec || executed) && (
            <div
              className={cn(
                'rounded-2xl p-6 border animate-slide-up',
                executed
                  ? 'bg-dao-yes/5 border-dao-yes/30'
                  : 'bg-dao-warn/5 border-dao-warn/30'
              )}
              style={{ animationDelay: '200ms', animationFillMode: 'both' }}
            >
              {executed ? (
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={24} className="text-dao-yes" />
                  <div>
                    <p className="text-dao-text font-bold">Proposal Executed ✅</p>
                    <p className="text-dao-muted text-sm">All on-chain actions have been successfully submitted.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <PlayCircle size={22} className="text-dao-warn shrink-0 mt-0.5" />
                    <div>
                      <p className="text-dao-text font-bold mb-1">Ready to Execute</p>
                      <p className="text-dao-muted text-sm">
                        This proposal has passed and the voting period has ended. Executing will trigger the on-chain actions described above.
                      </p>
                    </div>
                  </div>
                  <div className="bg-dao-surface border border-dao-border rounded-xl p-4 space-y-2">
                    <p className="text-dao-muted text-xs font-semibold uppercase tracking-wider">Execution will:</p>
                    {proposal.actions.map((a, i) => (
                      <p key={i} className="text-dao-text text-sm flex items-center gap-2">
                        <span className="text-dao-accent">→</span>
                        {a.description || `Call ${a.functionName || 'contract'} on ${formatAddress(a.target)}`}
                        {parseFloat(a.value) > 0 && <span className="text-dao-yes font-medium">({a.value} ETH)</span>}
                      </p>
                    ))}
                  </div>
                  <button
                    onClick={handleExecute}
                    disabled={executing}
                    className="w-full flex items-center justify-center gap-2 bg-dao-warn hover:bg-dao-warn/90 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-60"
                  >
                    {executing ? (
                      <><Loader2 size={17} className="animate-spin" /> Executing on-chain…</>
                    ) : (
                      <><PlayCircle size={17} /> Execute Proposal</>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Timer */}
          <div
            className="bg-dao-card border border-dao-border rounded-2xl p-6 animate-slide-up"
            style={{ animationDelay: '100ms', animationFillMode: 'both' }}
          >
            <h3 className="text-sm font-semibold text-dao-muted uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Clock size={13} />
              Voting Period
            </h3>
            {proposal.status === 'active' ? (
              <CountdownTimer endTime={proposal.endTime} />
            ) : (
              <div className="text-dao-muted text-sm">
                {timeLeft.isExpired ? 'Voting has ended' : 'Not yet started'}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-dao-border grid grid-cols-2 gap-3 text-xs text-dao-muted">
              <div>
                <p className="text-dao-subtle">Start</p>
                <p className="text-dao-text font-medium">{new Date(proposal.startTime).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-dao-subtle">End</p>
                <p className="text-dao-text font-medium">{new Date(proposal.endTime).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Voting section */}
          <div
            className="bg-dao-card border border-dao-border rounded-2xl p-6 animate-slide-up space-y-5"
            style={{ animationDelay: '180ms', animationFillMode: 'both' }}
          >
            <h3 className="text-sm font-semibold text-dao-muted uppercase tracking-wider flex items-center gap-1.5">
              <Users size={13} />
              Current Votes
            </h3>

            <VoteBar
              yesVotes={proposal.yesVotes}
              noVotes={proposal.noVotes}
              abstainVotes={proposal.abstainVotes}
              quorumRequired={proposal.quorumRequired}
              userVote={userVote}
            />

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-dao-border">
              <div className="bg-dao-surface rounded-xl p-3">
                <p className="text-dao-muted text-xs mb-1">Total Votes</p>
                <p className="text-dao-text font-bold text-base">{formatNumber(totalVotes)}</p>
              </div>
              <div className={cn('rounded-xl p-3', quorumMet ? 'bg-dao-yes/10' : 'bg-dao-surface')}>
                <p className="text-dao-muted text-xs mb-1 flex items-center gap-1">
                  <ShieldCheck size={11} />
                  Quorum
                </p>
                <p className={cn('font-bold text-base', quorumMet ? 'text-dao-yes' : 'text-dao-text')}>
                  {quorumMet ? '✓ Met' : `${quorumPct.toFixed(0)}%`}
                </p>
              </div>
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div
              className="space-y-2 animate-slide-up"
              style={{ animationDelay: '240ms', animationFillMode: 'both' }}
            >
              {warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-2.5 bg-dao-warn/5 border border-dao-warn/20 rounded-xl p-4 text-sm text-dao-warn">
                  <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Vote buttons */}
          {proposal.status === 'active' && (
            <div
              className="bg-dao-card border border-dao-border rounded-2xl p-6 animate-slide-up"
              style={{ animationDelay: '300ms', animationFillMode: 'both' }}
            >
              <h3 className="text-sm font-semibold text-dao-muted uppercase tracking-wider mb-4">Cast Your Vote</h3>
              <VoteButtons
                proposalId={proposal.id}
                canVote={canVote}
                hasVoted={hasVoted}
                userVote={userVote}
                isExpired={timeLeft.isExpired}
                onVote={vote}
                votingPower={votingPower}
              />

              {!isConnected && (
                <p className="text-dao-muted text-xs text-center mt-3">
                  Connect your wallet to vote
                </p>
              )}
            </div>
          )}

          {/* Recent votes */}
          {proposal.votes.length > 0 && (
            <div
              className="bg-dao-card border border-dao-border rounded-2xl p-6 animate-slide-up"
              style={{ animationDelay: '360ms', animationFillMode: 'both' }}
            >
              <h3 className="text-sm font-semibold text-dao-muted uppercase tracking-wider mb-4">Recent Votes</h3>
              <div className="space-y-3">
                {proposal.votes.slice(0, 5).map((v, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        v.support === 'yes' ? 'bg-dao-yes' :
                        v.support === 'no' ? 'bg-dao-no' : 'bg-dao-muted'
                      )} />
                      <span className="font-mono text-dao-muted text-xs">{formatAddress(v.voter)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        'text-xs font-semibold uppercase',
                        v.support === 'yes' ? 'text-dao-yes' :
                        v.support === 'no' ? 'text-dao-no' : 'text-dao-muted'
                      )}>
                        {v.support}
                      </span>
                      <span className="text-dao-muted text-xs">{formatNumber(v.weight)} GT</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
