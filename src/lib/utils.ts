import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ProposalStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAddress(address: string, chars = 6): string {
  if (!address) return '';
  return `${address.slice(0, chars)}...${address.slice(-4)}`;
}

export function formatETH(value: string | number, decimals = 3): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return `${num.toFixed(decimals)} ETH`;
}

export function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function getTimeRemaining(endTime: number): {
  total: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  label: string;
} {
  const now = Date.now();
  const total = endTime - now;
  
  if (total <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true, label: 'Ended' };
  }

  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((total % (1000 * 60)) / 1000);

  let label = '';
  if (days > 0) label = `${days}d ${hours}h`;
  else if (hours > 0) label = `${hours}h ${minutes}m`;
  else label = `${minutes}m ${seconds}s`;

  return { total, days, hours, minutes, seconds, isExpired: false, label };
}

export function getStatusConfig(status: ProposalStatus) {
  const configs = {
    active: {
      label: 'Active',
      color: 'text-dao-accent',
      bg: 'bg-dao-accent/10',
      border: 'border-dao-accent/30',
      dot: 'bg-dao-accent',
      pulse: true,
    },
    passed: {
      label: 'Passed',
      color: 'text-dao-yes',
      bg: 'bg-dao-yes/10',
      border: 'border-dao-yes/30',
      dot: 'bg-dao-yes',
      pulse: false,
    },
    rejected: {
      label: 'Rejected',
      color: 'text-dao-no',
      bg: 'bg-dao-no/10',
      border: 'border-dao-no/30',
      dot: 'bg-dao-no',
      pulse: false,
    },
    executed: {
      label: 'Executed',
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
      border: 'border-purple-400/30',
      dot: 'bg-purple-400',
      pulse: false,
    },
    pending: {
      label: 'Pending',
      color: 'text-dao-warn',
      bg: 'bg-dao-warn/10',
      border: 'border-dao-warn/30',
      dot: 'bg-dao-warn',
      pulse: false,
    },
    queued: {
      label: 'Queued',
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10',
      border: 'border-cyan-400/30',
      dot: 'bg-cyan-400',
      pulse: false,
    },
  };
  return configs[status] || configs.pending;
}

export function calculateVotePercentages(yesVotes: number, noVotes: number, abstainVotes: number) {
  const total = yesVotes + noVotes + abstainVotes;
  if (total === 0) return { yes: 0, no: 0, abstain: 0, total: 0 };
  return {
    yes: (yesVotes / total) * 100,
    no: (noVotes / total) * 100,
    abstain: (abstainVotes / total) * 100,
    total,
  };
}

export function getQuorumProgress(currentVotes: number, quorumRequired: number): number {
  return Math.min((currentVotes / quorumRequired) * 100, 100);
}

export function isQuorumMet(yesVotes: number, noVotes: number, abstainVotes: number, quorumRequired: number): boolean {
  return (yesVotes + noVotes + abstainVotes) >= quorumRequired;
}

export function canExecute(proposal: { status: ProposalStatus; endTime: number; yesVotes: number; noVotes: number; abstainVotes: number; quorumRequired: number }): boolean {
  const { status, endTime, yesVotes, noVotes, abstainVotes, quorumRequired } = proposal;
  const now = Date.now();
  return (
    status === 'passed' &&
    now > endTime &&
    isQuorumMet(yesVotes, noVotes, abstainVotes, quorumRequired)
  );
}

export function getWarnings(proposal: { status: ProposalStatus; endTime: number; yesVotes: number; noVotes: number; abstainVotes: number; quorumRequired: number }): string[] {
  const warnings: string[] = [];
  const { yesVotes, noVotes, abstainVotes, quorumRequired, status } = proposal;
  
  if (status !== 'active') return warnings;

  const totalVotes = yesVotes + noVotes + abstainVotes;
  const quorumProgress = (totalVotes / quorumRequired) * 100;

  if (quorumProgress < 40) warnings.push('⚠️ Low quorum risk — proposal may fail due to insufficient participation');
  
  const yes = yesVotes;
  const no = noVotes;
  if (yes + no > 0) {
    const yesPercent = (yes / (yes + no)) * 100;
    if (yesPercent < 40) warnings.push('📉 Proposal currently trending toward rejection');
    if (yesPercent > 85) warnings.push('✅ Strong support — proposal likely to pass');
  }

  const timeLeft = getTimeRemaining(proposal.endTime);
  if (!timeLeft.isExpired && timeLeft.days === 0 && timeLeft.hours < 24) {
    warnings.push('⏰ Voting ends in less than 24 hours');
  }

  return warnings;
}
