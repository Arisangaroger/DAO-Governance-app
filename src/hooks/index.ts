'use client';
import { useState, useEffect, useCallback } from 'react';
import { useDAOStore } from '@/lib/store';
import { getTimeRemaining } from '@/lib/utils';

export function useDAO() {
  const { daoStats, isLoading } = useDAOStore();
  return { daoStats, isLoading };
}

export function useProposals(filter?: string) {
  const proposals = useDAOStore((s) => s.proposals);
  
  const filtered = filter && filter !== 'all'
    ? proposals.filter((p) => p.status === filter)
    : proposals;

  return { proposals: filtered, total: proposals.length };
}

export function useProposal(id: string) {
  const proposals = useDAOStore((s) => s.proposals);
  return proposals.find((p) => p.id === id) || null;
}

export function useVoting(proposalId: string) {
  const { castVote, executeProposal, userState } = useDAOStore();
  const proposals = useDAOStore((s) => s.proposals);
  const proposal = proposals.find((p) => p.id === proposalId);

  const userVote = userState.proposalVotes[proposalId] || null;
  const hasVoted = !!userVote;
  const canVote = userState.isConnected && !hasVoted && proposal?.status === 'active';

  const vote = useCallback((support: 'yes' | 'no' | 'abstain') => {
    if (canVote) castVote(proposalId, support);
  }, [canVote, castVote, proposalId]);

  const execute = useCallback(() => {
    executeProposal(proposalId);
  }, [executeProposal, proposalId]);

  return { vote, execute, userVote, hasVoted, canVote };
}

export function useTokenBalance() {
  const userState = useDAOStore((s) => s.userState);
  const daoStats = useDAOStore((s) => s.daoStats);

  return {
    balance: userState.tokenBalance,
    votingPower: userState.votingPower,
    totalSupply: daoStats.totalTokenSupply,
    canPropose: userState.tokenBalance >= 50,
    shortfall: Math.max(0, 50 - userState.tokenBalance),
  };
}

export function useCountdown(endTime: number) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(endTime));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeRemaining(endTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  return timeLeft;
}

export function useNotifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDAOStore();
  const unreadCount = notifications.filter((n) => !n.read).length;
  return { notifications, unreadCount, markNotificationRead, markAllNotificationsRead };
}

export function useWallet() {
  const { userState, connectWallet, disconnectWallet } = useDAOStore();

  const connect = useCallback(async () => {
    // Simulate wallet connection
    const mockAddress = '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';
    connectWallet(mockAddress);
  }, [connectWallet]);

  return {
    ...userState,
    connect,
    disconnect: disconnectWallet,
  };
}
