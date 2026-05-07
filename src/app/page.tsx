'use client';
import Link from 'next/link';
import { useDAO, useProposals, useWallet, useTokenBalance } from '@/hooks';
import { ProposalCard } from '@/components/dao/ProposalCard';
import { VoteBar } from '@/components/dao/VoteBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatETH, formatNumber, formatPercentage, formatAddress } from '@/lib/utils';
import {
  Wallet, TrendingUp, Users, CheckSquare, Clock, ArrowRight,
  Zap, ShieldCheck, BarChart3, Activity, ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';

function StatCard({
  label, value, sub, icon: Icon, color = 'blue', delay = 0
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  color?: 'blue' | 'green' | 'red' | 'purple' | 'yellow';
  delay?: number;
}) {
  const colors = {
    blue: 'text-dao-accent bg-dao-accent/10 border-dao-accent/20',
    green: 'text-dao-yes bg-dao-yes/10 border-dao-yes/20',
    red: 'text-dao-no bg-dao-no/10 border-dao-no/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    yellow: 'text-dao-warn bg-dao-warn/10 border-dao-warn/20',
  };

  return (
    <div
      className="bg-dao-card border border-dao-border rounded-2xl p-5 animate-slide-up hover:border-dao-border-light hover:shadow-dao transition-all"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-xl border flex items-center justify-center', colors[color])}>
          <Icon size={18} />
        </div>
      </div>
      <div className="text-2xl font-bold text-dao-text mb-1 font-display">{value}</div>
      <div className="text-dao-muted text-sm">{label}</div>
      {sub && <div className="text-xs text-dao-subtle mt-1">{sub}</div>}
    </div>
  );
}

function TreasuryCard({ balance }: { balance: string }) {
  return (
    <div className="bg-dao-card border border-dao-border rounded-2xl p-6 animate-slide-up col-span-full lg:col-span-2"
      style={{ animationDelay: '0ms', animationFillMode: 'both' }}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dao-accent/20 to-purple-500/20 border border-dao-accent/20 flex items-center justify-center">
            <Wallet size={18} className="text-dao-accent" />
          </div>
          <div>
            <h3 className="text-dao-text font-bold text-base">DAO Treasury</h3>
            <p className="text-dao-muted text-xs">Total assets under management</p>
          </div>
        </div>
        <a
          href="https://etherscan.io"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-dao-muted hover:text-dao-accent transition-colors"
        >
          View on chain
          <ExternalLink size={11} />
        </a>
      </div>

      <div className="flex items-end gap-2 mb-6">
        <span className="text-5xl font-bold text-gradient-blue font-display">{balance}</span>
        <span className="text-dao-muted text-xl mb-1.5">ETH</span>
      </div>

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-dao-border">
        {[
          { label: 'In Protocols', value: '15.0 ETH', sub: 'Aave V3' },
          { label: 'Idle', value: `${(parseFloat(balance) - 15).toFixed(2)} ETH`, sub: 'Available' },
          { label: 'Committed', value: '0 ETH', sub: 'Pending execution' },
        ].map(item => (
          <div key={item.label} className="text-center">
            <p className="text-dao-text font-bold text-sm">{item.value}</p>
            <p className="text-dao-muted text-xs">{item.label}</p>
            <p className="text-dao-subtle text-xs">{item.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { daoStats } = useDAO();
  const { proposals } = useProposals('active');
  const allProposals = useProposals();
  const { isConnected, votingPower, address } = useWallet();
  const { balance } = useTokenBalance();

  const recentProposals = allProposals.proposals.slice(0, 3);
  const activeProposals = proposals.slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-10 animate-fade-in">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold font-display text-dao-text leading-tight">
              Governance <span className="text-gradient-blue">Dashboard</span>
            </h1>
            <p className="text-dao-muted mt-2 text-base">
              Shape the future of {daoStats.name} — every vote matters.
            </p>
          </div>
          {isConnected && (
            <div className="flex items-center gap-3 bg-dao-card border border-dao-border rounded-2xl px-5 py-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-dao-accent to-purple-500 flex items-center justify-center">
                <Zap size={16} className="text-white" fill="currentColor" />
              </div>
              <div>
                <p className="text-dao-muted text-xs">Your voting power</p>
                <p className="text-dao-text font-bold text-lg">
                  {votingPower} <span className="text-dao-accent text-sm font-semibold">GT</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <TreasuryCard balance={daoStats.treasuryBalance} />
        <StatCard
          label="Total Proposals"
          value={daoStats.totalProposals}
          icon={CheckSquare}
          color="blue"
          delay={100}
        />
        <StatCard
          label="Active Now"
          value={daoStats.activeProposals}
          sub="Voting open"
          icon={Activity}
          color="yellow"
          delay={150}
        />
        <StatCard
          label="Passed"
          value={daoStats.passedProposals}
          sub={`${daoStats.executedProposals} executed`}
          icon={TrendingUp}
          color="green"
          delay={200}
        />
        <StatCard
          label="Participation Rate"
          value={formatPercentage(daoStats.participationRate)}
          sub="Last 30 days"
          icon={Users}
          color="purple"
          delay={250}
        />
        <StatCard
          label="Quorum Threshold"
          value={formatPercentage(daoStats.quorumThreshold)}
          sub="Required to pass"
          icon={ShieldCheck}
          color="blue"
          delay={300}
        />
        <StatCard
          label="Token Supply"
          value={formatNumber(daoStats.totalTokenSupply)}
          sub="GT total"
          icon={BarChart3}
          color="purple"
          delay={350}
        />
        <StatCard
          label="Rejected"
          value={daoStats.rejectedProposals}
          icon={Clock}
          color="red"
          delay={400}
        />
      </div>

      {/* Voting power card (if connected) */}
      {isConnected && (
        <div
          className="mb-8 bg-gradient-to-r from-dao-accent/5 via-dao-accent/10 to-purple-500/5 border border-dao-accent/20 rounded-2xl p-6 animate-slide-up"
          style={{ animationDelay: '450ms', animationFillMode: 'both' }}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-dao-accent/20 border border-dao-accent/30 flex items-center justify-center">
                <Zap size={22} className="text-dao-accent" fill="currentColor" />
              </div>
              <div>
                <h3 className="text-dao-text font-bold text-base">Your Governance Presence</h3>
                <p className="text-dao-muted text-sm">{address ? formatAddress(address, 10) : ''}</p>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="text-center">
                <p className="text-2xl font-bold text-dao-accent font-display">{votingPower}</p>
                <p className="text-dao-muted text-xs">Voting Power (GT)</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-dao-text font-display">
                  {((votingPower / daoStats.totalTokenSupply) * 100).toFixed(3)}%
                </p>
                <p className="text-dao-muted text-xs">of Total Supply</p>
              </div>
              <Link
                href="/proposals"
                className="flex items-center gap-2 bg-dao-accent hover:bg-dao-accent/90 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-all shadow-accent"
              >
                Vote Now
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Active proposals */}
      {activeProposals.length > 0 && (
        <div
          className="mb-10 animate-slide-up"
          style={{ animationDelay: '500ms', animationFillMode: 'both' }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-dao-accent animate-pulse" />
              <h2 className="text-xl font-bold text-dao-text font-display">Active Voting</h2>
            </div>
            <Link
              href="/proposals?filter=active"
              className="text-sm text-dao-accent hover:text-dao-text transition-colors flex items-center gap-1"
            >
              All active <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {activeProposals.map((p, i) => (
              <ProposalCard key={p.id} proposal={p} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div
        className="animate-slide-up"
        style={{ animationDelay: '600ms', animationFillMode: 'both' }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-dao-text font-display">Recent Proposals</h2>
          <Link
            href="/proposals"
            className="text-sm text-dao-accent hover:text-dao-text transition-colors flex items-center gap-1"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="bg-dao-card border border-dao-border rounded-2xl divide-y divide-dao-border overflow-hidden">
          {recentProposals.map((p) => (
            <Link
              key={p.id}
              href={`/proposal/${p.id}`}
              className="flex items-center gap-4 px-6 py-4 hover:bg-dao-surface transition-colors group"
            >
              <StatusBadge status={p.status} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-dao-text text-sm font-medium truncate group-hover:text-white transition-colors">
                  {p.title}
                </p>
                <p className="text-dao-muted text-xs mt-0.5">
                  by {formatAddress(p.proposer)}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-dao-yes text-xs font-semibold">{formatNumber(p.yesVotes)} yes</p>
                <p className="text-dao-no text-xs">{formatNumber(p.noVotes)} no</p>
              </div>
              <ArrowRight size={15} className="text-dao-muted group-hover:text-dao-accent group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      </div>

      {/* CTA if not connected */}
      {!isConnected && (
        <div
          className="mt-10 bg-gradient-to-br from-dao-card to-dao-surface border border-dao-border rounded-2xl p-8 text-center animate-slide-up"
          style={{ animationDelay: '700ms', animationFillMode: 'both' }}
        >
          <div className="w-14 h-14 rounded-2xl bg-dao-accent/15 border border-dao-accent/30 flex items-center justify-center mx-auto mb-4">
            <Zap size={24} className="text-dao-accent" fill="currentColor" />
          </div>
          <h3 className="text-xl font-bold text-dao-text mb-2 font-display">
            Join the Governance Process
          </h3>
          <p className="text-dao-muted text-sm mb-6 max-w-md mx-auto">
            Connect your wallet to vote on proposals, create new governance actions, and help shape the future of Nexus DAO.
          </p>
          <Link
            href="/proposals"
            className="inline-flex items-center gap-2 bg-dao-accent hover:bg-dao-accent/90 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-accent"
          >
            Explore Proposals
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
