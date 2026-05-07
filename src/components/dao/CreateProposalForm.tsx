'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useTokenBalance } from '@/hooks';
import { useDAOStore } from '@/lib/store';
import {
  Plus, Trash2, ChevronDown, ChevronUp, Code2, AlertTriangle,
  CheckCircle2, Zap, Info
} from 'lucide-react';

const KNOWN_CONTRACTS = [
  { name: 'Nexus Treasury', address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e' },
  { name: 'Nexus Governor', address: '0xNexusGovernorAddress' },
  { name: 'Nexus Token (GT)', address: '0xTokenAddress' },
  { name: 'Aave V3 Lending Pool', address: '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2' },
  { name: 'Custom Address', address: '' },
];

const FUNCTIONS_BY_CONTRACT: Record<string, { name: string; params: { name: string; type: string }[] }[]> = {
  '0x742d35Cc6634C0532925a3b844Bc454e4438f44e': [
    { name: 'transfer', params: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }] },
    { name: 'approve', params: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }] },
  ],
  '0xNexusGovernorAddress': [
    { name: 'setVotingPeriod', params: [{ name: 'newVotingPeriod', type: 'uint256' }] },
    { name: 'setQuorumNumerator', params: [{ name: 'newQuorumNumerator', type: 'uint256' }] },
    { name: 'setProposalThreshold', params: [{ name: 'newThreshold', type: 'uint256' }] },
    { name: 'setEmergencyCouncil', params: [{ name: 'council', type: 'address' }] },
  ],
  '0xTokenAddress': [
    { name: 'burn', params: [{ name: 'amount', type: 'uint256' }] },
    { name: 'mint', params: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }] },
  ],
  '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2': [
    { name: 'supply', params: [{ name: 'asset', type: 'address' }, { name: 'amount', type: 'uint256' }, { name: 'onBehalfOf', type: 'address' }, { name: 'referralCode', type: 'uint16' }] },
    { name: 'withdraw', params: [{ name: 'asset', type: 'address' }, { name: 'amount', type: 'uint256' }, { name: 'to', type: 'address' }] },
  ],
};

interface ActionState {
  id: string;
  contractName: string;
  target: string;
  customTarget: string;
  value: string;
  functionName: string;
  params: { name: string; type: string; value: string }[];
  useRaw: boolean;
  rawCalldata: string;
  expanded: boolean;
}

const defaultAction = (): ActionState => ({
  id: Math.random().toString(36).slice(2),
  contractName: '',
  target: '',
  customTarget: '',
  value: '0',
  functionName: '',
  params: [],
  useRaw: false,
  rawCalldata: '0x',
  expanded: true,
});

export function CreateProposalForm() {
  const router = useRouter();
  const { balance, votingPower, canPropose, shortfall } = useTokenBalance();
  const { createProposal } = useDAOStore();
  const userState = useDAOStore(s => s.userState);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [actions, setActions] = useState<ActionState[]>([defaultAction()]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateAction = (id: string, update: Partial<ActionState>) => {
    setActions(prev => prev.map(a => a.id === id ? { ...a, ...update } : a));
  };

  const selectContract = (id: string, contractName: string, address: string) => {
    const fns = FUNCTIONS_BY_CONTRACT[address] || [];
    updateAction(id, {
      contractName,
      target: address,
      customTarget: '',
      functionName: '',
      params: [],
    });
  };

  const selectFunction = (actionId: string, fnName: string, target: string) => {
    const fns = FUNCTIONS_BY_CONTRACT[target] || [];
    const fn = fns.find(f => f.name === fnName);
    if (!fn) return;
    updateAction(actionId, {
      functionName: fnName,
      params: fn.params.map(p => ({ ...p, value: '' })),
    });
  };

  const updateParam = (actionId: string, paramIndex: number, value: string) => {
    setActions(prev => prev.map(a => {
      if (a.id !== actionId) return a;
      const newParams = [...a.params];
      newParams[paramIndex] = { ...newParams[paramIndex], value };
      return { ...a, params: newParams };
    }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Title is required';
    if (title.trim().length < 10) errs.title = 'Title must be at least 10 characters';
    if (!description.trim()) errs.description = 'Description is required';
    if (description.trim().length < 50) errs.description = 'Please provide a more detailed description (min 50 chars)';
    actions.forEach((a, i) => {
      const addr = a.target || a.customTarget;
      if (!addr) errs[`action-${i}-target`] = 'Target address required';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));

    const now = Date.now();
    createProposal({
      title,
      description,
      proposer: userState.address || '0x0',
      quorumRequired: 200000,
      startTime: now,
      endTime: now + 7 * 86400000,
      actions: actions.map(a => ({
        target: a.target || a.customTarget,
        value: a.value,
        calldata: a.useRaw ? a.rawCalldata : '0x',
        contractName: a.contractName,
        functionName: a.functionName,
        functionParams: a.params,
        description: a.functionName
          ? `Call ${a.functionName} on ${a.contractName || a.target}`
          : undefined,
      })),
      tags: [],
    });

    setSubmitting(false);
    setSubmitted(true);
    setTimeout(() => router.push('/proposals'), 1500);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-dao-yes/15 border border-dao-yes/30 flex items-center justify-center">
          <CheckCircle2 size={32} className="text-dao-yes" />
        </div>
        <h2 className="text-2xl font-bold text-dao-text">Proposal Created!</h2>
        <p className="text-dao-muted text-center">Your proposal is now live. Redirecting to proposals…</p>
      </div>
    );
  }

  if (!userState.isConnected) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-dao-warn/15 border border-dao-warn/30 flex items-center justify-center">
          <AlertTriangle size={32} className="text-dao-warn" />
        </div>
        <h2 className="text-xl font-bold text-dao-text">Wallet Not Connected</h2>
        <p className="text-dao-muted">Connect your wallet to create a proposal.</p>
      </div>
    );
  }

  if (!canPropose) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-dao-no/15 border border-dao-no/30 flex items-center justify-center">
          <AlertTriangle size={32} className="text-dao-no" />
        </div>
        <h2 className="text-xl font-bold text-dao-text">Insufficient Voting Power</h2>
        <p className="text-dao-muted max-w-md">
          You need at least <span className="text-dao-text font-semibold">50 GT</span> to create a proposal.
          You currently have <span className="text-dao-text font-semibold">{balance} GT</span>.
          You need <span className="text-dao-no font-semibold">{shortfall} more GT</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Token balance bar */}
      <div className="flex items-center gap-3 bg-dao-yes/5 border border-dao-yes/20 rounded-xl p-4">
        <CheckCircle2 size={18} className="text-dao-yes shrink-0" />
        <div className="flex-1">
          <p className="text-dao-text text-sm font-medium">
            You have <span className="text-dao-yes font-bold">{votingPower} GT</span> voting power
          </p>
          <p className="text-dao-muted text-xs">Proposal threshold: 50 GT — you&apos;re eligible to propose</p>
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <label className="block text-dao-text font-semibold text-sm">
          Proposal Title <span className="text-dao-no">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="A clear, concise title for your proposal"
          className={cn(
            'w-full bg-dao-card border rounded-xl px-4 py-3 text-dao-text placeholder:text-dao-subtle',
            'focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50',
            'transition-colors text-sm',
            errors.title ? 'border-dao-no' : 'border-dao-border hover:border-dao-border-light'
          )}
        />
        {errors.title && <p className="text-dao-no text-xs flex items-center gap-1"><AlertTriangle size={11} />{errors.title}</p>}
        <p className="text-dao-muted text-xs">{title.length} / 100 characters</p>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="block text-dao-text font-semibold text-sm">
          Description <span className="text-dao-no">*</span>
        </label>
        <div className="text-xs text-dao-muted mb-1 flex items-center gap-1">
          <Info size={11} />
          Markdown is supported. Include Summary, Motivation, and Specification sections.
        </div>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={10}
          placeholder={`## Summary\nBriefly describe what this proposal aims to achieve.\n\n## Motivation\nWhy is this change needed?\n\n## Specification\nDetailed technical description of the proposed changes.`}
          className={cn(
            'w-full bg-dao-card border rounded-xl px-4 py-3 text-dao-text placeholder:text-dao-subtle',
            'focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50',
            'transition-colors text-sm font-mono resize-y leading-relaxed',
            errors.description ? 'border-dao-no' : 'border-dao-border hover:border-dao-border-light'
          )}
        />
        {errors.description && <p className="text-dao-no text-xs flex items-center gap-1"><AlertTriangle size={11} />{errors.description}</p>}
        <p className="text-dao-muted text-xs">{description.length} characters</p>
      </div>

      {/* Actions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-dao-text font-bold text-base">On-chain Actions</h3>
            <p className="text-dao-muted text-xs mt-0.5">Define what this proposal will execute if passed</p>
          </div>
          <button
            onClick={() => setActions(prev => [...prev, defaultAction()])}
            className="flex items-center gap-1.5 bg-dao-accent/10 border border-dao-accent/30 text-dao-accent hover:bg-dao-accent/20 rounded-xl px-3 py-2 text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            Add Action
          </button>
        </div>

        {actions.map((action, idx) => {
          const availableFns = FUNCTIONS_BY_CONTRACT[action.target] || [];
          const isCustom = action.contractName === 'Custom Address' || !action.target;

          return (
            <div key={action.id} className="border border-dao-border rounded-2xl overflow-hidden">
              {/* Action header */}
              <div
                className="flex items-center justify-between px-4 py-3 bg-dao-card cursor-pointer"
                onClick={() => updateAction(action.id, { expanded: !action.expanded })}
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-dao-accent/15 border border-dao-accent/30 flex items-center justify-center">
                    <span className="text-dao-accent text-xs font-bold">{idx + 1}</span>
                  </div>
                  <div>
                    <span className="text-dao-text font-semibold text-sm">
                      {action.functionName
                        ? `${action.contractName}.${action.functionName}()`
                        : action.contractName || 'Unconfigured Action'}
                    </span>
                    {parseFloat(action.value) > 0 && (
                      <span className="ml-2 text-dao-yes text-xs font-medium">+{action.value} ETH</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {actions.length > 1 && (
                    <button
                      onClick={e => { e.stopPropagation(); setActions(prev => prev.filter(a => a.id !== action.id)); }}
                      className="text-dao-no/60 hover:text-dao-no p-1 rounded transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                  {action.expanded ? <ChevronUp size={16} className="text-dao-muted" /> : <ChevronDown size={16} className="text-dao-muted" />}
                </div>
              </div>

              {action.expanded && (
                <div className="p-5 space-y-5 border-t border-dao-border">
                  {/* Mode toggle */}
                  <div className="flex gap-2">
                    {['visual', 'raw'].map(mode => (
                      <button
                        key={mode}
                        onClick={() => updateAction(action.id, { useRaw: mode === 'raw' })}
                        className={cn(
                          'flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors',
                          (mode === 'raw') === action.useRaw
                            ? 'bg-dao-accent/15 border-dao-accent/40 text-dao-accent'
                            : 'bg-dao-surface border-dao-border text-dao-muted hover:text-dao-text'
                        )}
                      >
                        {mode === 'raw' ? <Code2 size={12} /> : <Zap size={12} />}
                        {mode === 'visual' ? 'Visual Builder' : 'Raw Calldata'}
                      </button>
                    ))}
                  </div>

                  {!action.useRaw ? (
                    <div className="space-y-4">
                      {/* Contract selector */}
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-dao-text">Target Contract</label>
                        <select
                          value={action.contractName}
                          onChange={e => {
                            const contract = KNOWN_CONTRACTS.find(c => c.name === e.target.value);
                            if (contract) selectContract(action.id, contract.name, contract.address);
                          }}
                          className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50"
                        >
                          <option value="">Select a contract…</option>
                          {KNOWN_CONTRACTS.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Custom address */}
                      {(isCustom || action.contractName === 'Custom Address') && (
                        <div className="space-y-1.5">
                          <label className="text-sm font-semibold text-dao-text">Contract Address</label>
                          <input
                            type="text"
                            value={action.customTarget}
                            onChange={e => updateAction(action.id, { customTarget: e.target.value, target: e.target.value })}
                            placeholder="0x..."
                            className={cn(
                              'w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text font-mono text-sm',
                              'focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50',
                              errors[`action-${idx}-target`] ? 'border-dao-no' : ''
                            )}
                          />
                          {errors[`action-${idx}-target`] && (
                            <p className="text-dao-no text-xs">{errors[`action-${idx}-target`]}</p>
                          )}
                        </div>
                      )}

                      {/* ETH Value */}
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-dao-text">ETH Value</label>
                        <div className="relative">
                          <input
                            type="number"
                            step="0.001"
                            min="0"
                            value={action.value}
                            onChange={e => updateAction(action.id, { value: e.target.value })}
                            className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-dao-muted text-sm font-medium">ETH</span>
                        </div>
                      </div>

                      {/* Function selector */}
                      {availableFns.length > 0 && (
                        <div className="space-y-1.5">
                          <label className="text-sm font-semibold text-dao-text">Function</label>
                          <select
                            value={action.functionName}
                            onChange={e => selectFunction(action.id, e.target.value, action.target)}
                            className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50 font-mono"
                          >
                            <option value="">Select function…</option>
                            {availableFns.map(fn => (
                              <option key={fn.name} value={fn.name}>
                                {fn.name}({fn.params.map(p => p.type).join(', ')})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Function params */}
                      {action.params.length > 0 && (
                        <div className="space-y-3 bg-dao-surface border border-dao-border rounded-xl p-4">
                          <p className="text-xs font-semibold text-dao-muted uppercase tracking-wider">Parameters</p>
                          {action.params.map((param, pi) => (
                            <div key={pi} className="space-y-1.5">
                              <label className="text-sm text-dao-text font-medium flex items-center gap-2">
                                {param.name}
                                <span className="text-xs text-dao-muted font-mono bg-dao-card px-1.5 py-0.5 rounded">{param.type}</span>
                              </label>
                              <input
                                type="text"
                                value={param.value}
                                onChange={e => updateParam(action.id, pi, e.target.value)}
                                placeholder={param.type === 'address' ? '0x...' : param.type === 'uint256' ? '0' : ''}
                                className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text font-mono text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50 placeholder:text-dao-subtle"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-dao-text">Target Address</label>
                        <input
                          type="text"
                          value={action.customTarget || action.target}
                          onChange={e => updateAction(action.id, { customTarget: e.target.value, target: e.target.value })}
                          placeholder="0x..."
                          className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text font-mono text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-dao-text">ETH Value</label>
                        <input
                          type="number"
                          step="0.001"
                          min="0"
                          value={action.value}
                          onChange={e => updateAction(action.id, { value: e.target.value })}
                          className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-dao-text">Raw Calldata</label>
                        <textarea
                          rows={3}
                          value={action.rawCalldata}
                          onChange={e => updateAction(action.id, { rawCalldata: e.target.value })}
                          placeholder="0x..."
                          className="w-full bg-dao-card border border-dao-border rounded-xl px-4 py-2.5 text-dao-text font-mono text-sm focus:outline-none focus:ring-2 focus:ring-dao-accent/40 focus:border-dao-accent/50 resize-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit */}
      <div className="pt-4 border-t border-dao-border flex gap-4">
        <button
          onClick={() => router.push('/proposals')}
          className="px-6 py-3 rounded-xl border border-dao-border text-dao-muted hover:text-dao-text hover:border-dao-border-light transition-colors font-medium text-sm"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 bg-dao-accent hover:bg-dao-accent/90',
            'text-white font-bold py-3 rounded-xl transition-all shadow-accent',
            'hover:shadow-accent hover:scale-[1.01] active:scale-[0.99]',
            'disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100'
          )}
        >
          {submitting ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting Proposal…
            </>
          ) : (
            <>
              <Zap size={16} fill="currentColor" />
              Submit Proposal
            </>
          )}
        </button>
      </div>
    </div>
  );
}
