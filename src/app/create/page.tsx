'use client';
import { CreateProposalForm } from '@/components/dao/CreateProposalForm';
import { useTokenBalance } from '@/hooks';
import { formatNumber } from '@/lib/utils';
import { FileText, Info } from 'lucide-react';

export default function CreateProposalPage() {
  const { balance, canPropose, shortfall } = useTokenBalance();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-dao-accent/15 border border-dao-accent/30 flex items-center justify-center shrink-0">
            <FileText size={22} className="text-dao-accent" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-display text-dao-text">
              Create Proposal
            </h1>
            <p className="text-dao-muted mt-1.5 text-sm leading-relaxed max-w-xl">
              Submit a governance proposal for the DAO to vote on. Your proposal will be live for 7 days once submitted.
            </p>
          </div>
        </div>
      </div>

      {/* Info banner */}
      <div
        className="mb-8 bg-dao-accent/5 border border-dao-accent/20 rounded-2xl p-5 animate-slide-up"
        style={{ animationDelay: '100ms', animationFillMode: 'both' }}
      >
        <div className="flex items-start gap-3">
          <Info size={17} className="text-dao-accent shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="text-dao-text text-sm font-semibold">Before you submit</p>
            <ul className="text-dao-muted text-sm space-y-1 list-disc list-inside">
              <li>Proposals require a minimum of <strong className="text-dao-text">50 GT</strong> token balance to submit</li>
              <li>Once submitted, proposals cannot be edited or deleted</li>
              <li>Voting is open for <strong className="text-dao-text">7 days</strong> from submission</li>
              <li>A quorum of <strong className="text-dao-text">20% of total supply</strong> must participate for the vote to be valid</li>
              <li>Proposals with a majority YES vote can be executed after the voting period</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Form */}
      <div
        className="bg-dao-card border border-dao-border rounded-2xl p-7 animate-slide-up"
        style={{ animationDelay: '200ms', animationFillMode: 'both' }}
      >
        <CreateProposalForm />
      </div>
    </div>
  );
}
