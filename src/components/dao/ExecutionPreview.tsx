'use client';
import { ProposalAction } from '@/types';
import { formatAddress } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Terminal, ArrowRight, Coins, Code2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface ExecutionPreviewProps {
  actions: ProposalAction[];
}

function ActionCard({ action, index }: { action: ProposalAction; index: number }) {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <div className="border border-dao-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-dao-card px-4 py-3 flex items-center justify-between border-b border-dao-border">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-dao-accent/15 border border-dao-accent/30 flex items-center justify-center">
            <span className="text-dao-accent text-xs font-bold">{index + 1}</span>
          </div>
          <div>
            <div className="text-dao-text font-semibold text-sm">
              {action.contractName || formatAddress(action.target)}
            </div>
            <div className="text-dao-muted text-xs">
              {formatAddress(action.target)}
            </div>
          </div>
        </div>
        {parseFloat(action.value) > 0 && (
          <div className="flex items-center gap-1.5 bg-dao-yes/10 border border-dao-yes/20 rounded-lg px-3 py-1.5">
            <Coins size={13} className="text-dao-yes" />
            <span className="text-dao-yes font-semibold text-sm">{action.value} ETH</span>
          </div>
        )}
      </div>

      {/* Decoded Action */}
      <div className="p-4 space-y-3">
        {action.description && (
          <div className="flex items-start gap-2 text-sm">
            <ArrowRight size={14} className="text-dao-accent mt-0.5 shrink-0" />
            <span className="text-dao-text">{action.description}</span>
          </div>
        )}

        {action.functionName && (
          <div className="bg-dao-surface rounded-lg border border-dao-border p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs text-dao-muted mb-2">
              <Terminal size={12} />
              <span>Function Call</span>
            </div>
            <div className="font-mono text-sm">
              <span className="text-purple-400">{action.contractName || 'Contract'}</span>
              <span className="text-dao-muted">.</span>
              <span className="text-dao-accent font-semibold">{action.functionName}</span>
              <span className="text-dao-muted">(</span>
            </div>

            {action.functionParams && action.functionParams.length > 0 && (
              <div className="pl-4 space-y-1.5">
                {action.functionParams.map((param, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs font-mono">
                    <span className="text-dao-muted shrink-0">{param.type}</span>
                    <span className="text-dao-warn shrink-0">{param.name}</span>
                    <span className="text-dao-muted">=</span>
                    <span className="text-dao-yes break-all">
                      {param.type === 'address' ? formatAddress(param.value, 10) : param.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="font-mono text-sm text-dao-muted">)</div>
          </div>
        )}

        {/* Raw calldata toggle */}
        <button
          onClick={() => setShowRaw(!showRaw)}
          className="flex items-center gap-1.5 text-xs text-dao-muted hover:text-dao-accent transition-colors"
        >
          <Code2 size={12} />
          {showRaw ? 'Hide' : 'Show'} raw calldata
          {showRaw ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {showRaw && (
          <div className="bg-dao-bg rounded-lg border border-dao-border p-3">
            <p className="font-mono text-xs text-dao-muted break-all leading-relaxed">
              {action.calldata}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function ExecutionPreview({ actions }: ExecutionPreviewProps) {
  const totalETH = actions.reduce((sum, a) => sum + parseFloat(a.value || '0'), 0);

  return (
    <div className="space-y-4">
      {/* Summary banner */}
      <div className="bg-dao-accent/5 border border-dao-accent/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-dao-accent/20 flex items-center justify-center shrink-0 mt-0.5">
            <Terminal size={16} className="text-dao-accent" />
          </div>
          <div>
            <h4 className="text-dao-text font-semibold mb-1">
              This proposal will execute {actions.length} on-chain action{actions.length !== 1 ? 's' : ''}
            </h4>
            <p className="text-dao-muted text-sm">
              {totalETH > 0
                ? `Sending a total of ${totalETH} ETH across ${actions.length} transaction${actions.length !== 1 ? 's' : ''}`
                : 'No ETH value will be transferred — contract state changes only'}
            </p>
          </div>
        </div>
      </div>

      {/* Action cards */}
      <div className="space-y-3">
        {actions.map((action, i) => (
          <ActionCard key={i} action={action} index={i} />
        ))}
      </div>
    </div>
  );
}
