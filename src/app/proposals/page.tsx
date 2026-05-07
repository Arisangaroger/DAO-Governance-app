'use client';
import { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useProposals } from '@/hooks';
import { ProposalCard } from '@/components/dao/ProposalCard';
import { ProposalStatus } from '@/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Plus, Search, SlidersHorizontal, FileText } from 'lucide-react';

const FILTERS: { label: string; value: string; dot?: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active', dot: 'bg-dao-accent' },
  { label: 'Passed', value: 'passed', dot: 'bg-dao-yes' },
  { label: 'Rejected', value: 'rejected', dot: 'bg-dao-no' },
  { label: 'Executed', value: 'executed', dot: 'bg-purple-400' },
];

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Most Votes', value: 'votes' },
  { label: 'Ending Soon', value: 'ending' },
];

export default function ProposalsPage() {
  const { proposals: allProposals } = useProposals();
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [showSort, setShowSort] = useState(false);

  const filtered = useMemo(() => {
    let list = [...allProposals];

    // Filter by status
    if (filter !== 'all') {
      list = list.filter(p => p.status === filter);
    }

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.proposer.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (sort) {
      case 'votes':
        list.sort((a, b) => (b.yesVotes + b.noVotes) - (a.yesVotes + a.noVotes));
        break;
      case 'ending':
        list = list.filter(p => p.status === 'active').sort((a, b) => a.endTime - b.endTime)
          .concat(list.filter(p => p.status !== 'active'));
        break;
      default: // newest
        list.sort((a, b) => b.startTime - a.startTime);
    }

    return list;
  }, [allProposals, filter, sort, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: allProposals.length };
    for (const p of allProposals) {
      c[p.status] = (c[p.status] || 0) + 1;
    }
    return c;
  }, [allProposals]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8 animate-fade-in">
        <div>
          <h1 className="text-4xl font-bold font-display text-dao-text">
            Proposals
          </h1>
          <p className="text-dao-muted mt-1.5">
            {allProposals.length} total · {counts.active || 0} active
          </p>
        </div>
        <Link
          href="/create"
          className="flex items-center gap-2 bg-dao-accent hover:bg-dao-accent/90 text-white font-bold px-5 py-2.5 rounded-xl transition-all shadow-accent hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus size={17} />
          New Proposal
        </Link>
      </div>

      {/* Controls bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-slide-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
        {/* Search */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dao-muted" />
          <input
            type="text"
            placeholder="Search proposals, addresses, tags…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-dao-card border border-dao-border rounded-xl pl-10 pr-4 py-2.5 text-dao-text text-sm placeholder:text-dao-subtle focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50 transition-colors"
          />
        </div>

        {/* Sort */}
        <div className="relative">
          <button
            onClick={() => setShowSort(!showSort)}
            className="flex items-center gap-2 bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text text-sm hover:border-dao-border-light transition-colors"
          >
            <SlidersHorizontal size={14} className="text-dao-muted" />
            {SORT_OPTIONS.find(s => s.value === sort)?.label}
          </button>
          {showSort && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowSort(false)} />
              <div className="absolute right-0 top-full mt-1 bg-dao-card border border-dao-border rounded-xl shadow-dao z-20 overflow-hidden w-40">
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { setSort(opt.value); setShowSort(false); }}
                    className={cn(
                      'w-full px-4 py-2.5 text-sm text-left hover:bg-dao-surface transition-colors',
                      sort === opt.value ? 'text-dao-accent font-semibold' : 'text-dao-muted'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div
        className="flex gap-1.5 mb-6 overflow-x-auto pb-1 animate-slide-up"
        style={{ animationDelay: '150ms', animationFillMode: 'both' }}
      >
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border',
              filter === f.value
                ? 'bg-dao-accent/15 text-dao-accent border-dao-accent/30'
                : 'text-dao-muted border-dao-border hover:border-dao-border-light hover:text-dao-text'
            )}
          >
            {f.dot && (
              <span className={cn('w-1.5 h-1.5 rounded-full', f.dot, filter === f.value && f.value === 'active' && 'animate-pulse')} />
            )}
            {f.label}
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded-md',
              filter === f.value ? 'bg-dao-accent/20 text-dao-accent' : 'bg-dao-border text-dao-muted'
            )}>
              {counts[f.value] || 0}
            </span>
          </button>
        ))}
      </div>

      {/* Proposal grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-dao-card border border-dao-border flex items-center justify-center">
            <FileText size={28} className="text-dao-muted" />
          </div>
          <h3 className="text-dao-text font-semibold">No proposals found</h3>
          <p className="text-dao-muted text-sm text-center max-w-xs">
            {search ? `No results for "${search}"` : 'There are no proposals with this filter yet.'}
          </p>
          {filter !== 'all' && (
            <button
              onClick={() => { setFilter('all'); setSearch(''); }}
              className="text-dao-accent text-sm hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => (
            <ProposalCard key={p.id} proposal={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
