'use client';
import { create } from 'zustand';
import { Proposal, DAOStats, UserState, Notification } from '@/types';
import { mockProposals, mockDAOStats, mockUserState, mockNotifications } from '@/lib/mockData';

interface DAOStore {
  // State
  proposals: Proposal[];
  daoStats: DAOStats;
  userState: UserState;
  notifications: Notification[];
  isLoading: boolean;

  // Actions
  castVote: (proposalId: string, support: 'yes' | 'no' | 'abstain') => void;
  executeProposal: (proposalId: string) => void;
  createProposal: (proposal: Omit<Proposal, 'id' | 'yesVotes' | 'noVotes' | 'abstainVotes' | 'votes' | 'status'>) => void;
  connectWallet: (address: string) => void;
  disconnectWallet: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
}

export const useDAOStore = create<DAOStore>((set, get) => ({
  proposals: mockProposals,
  daoStats: mockDAOStats,
  userState: mockUserState,
  notifications: mockNotifications,
  isLoading: false,

  castVote: (proposalId, support) => {
    const { userState, proposals } = get();
    if (!userState.isConnected || userState.proposalVotes[proposalId]) return;

    set((state) => ({
      proposals: state.proposals.map((p) => {
        if (p.id !== proposalId) return p;
        return {
          ...p,
          yesVotes: support === 'yes' ? p.yesVotes + userState.votingPower : p.yesVotes,
          noVotes: support === 'no' ? p.noVotes + userState.votingPower : p.noVotes,
          abstainVotes: support === 'abstain' ? p.abstainVotes + userState.votingPower : p.abstainVotes,
          votes: [...p.votes, {
            voter: userState.address!,
            support,
            weight: userState.votingPower,
            timestamp: Date.now(),
          }],
        };
      }),
      userState: {
        ...state.userState,
        proposalVotes: {
          ...state.userState.proposalVotes,
          [proposalId]: support,
        },
      },
    }));

    const proposal = proposals.find(p => p.id === proposalId);
    get().addNotification({
      type: 'success',
      title: 'Vote Recorded',
      message: `You voted ${support.toUpperCase()} on "${proposal?.title}"`,
      proposalId,
    });
  },

  executeProposal: (proposalId) => {
    set((state) => ({
      proposals: state.proposals.map((p) =>
        p.id === proposalId ? { ...p, status: 'executed', executedAt: Date.now() } : p
      ),
      daoStats: {
        ...state.daoStats,
        executedProposals: state.daoStats.executedProposals + 1,
      },
    }));

    const proposal = get().proposals.find(p => p.id === proposalId);
    get().addNotification({
      type: 'success',
      title: 'Proposal Executed ✅',
      message: `"${proposal?.title}" has been successfully executed on-chain.`,
      proposalId,
    });
  },

  createProposal: (proposal) => {
    const newProposal: Proposal = {
      ...proposal,
      id: `prop-${Date.now()}`,
      yesVotes: 0,
      noVotes: 0,
      abstainVotes: 0,
      votes: [],
      status: 'active',
    };

    set((state) => ({
      proposals: [newProposal, ...state.proposals],
      daoStats: {
        ...state.daoStats,
        totalProposals: state.daoStats.totalProposals + 1,
        activeProposals: state.daoStats.activeProposals + 1,
      },
    }));

    get().addNotification({
      type: 'info',
      title: 'Proposal Created',
      message: `Your proposal "${proposal.title}" is now live for voting.`,
      proposalId: newProposal.id,
    });
  },

  connectWallet: (address) => {
    set((state) => ({
      userState: { ...state.userState, address, isConnected: true },
    }));
  },

  disconnectWallet: () => {
    set((state) => ({
      userState: { ...state.userState, address: null, isConnected: false },
    }));
  },

  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  addNotification: (notif) => {
    const newNotification: Notification = {
      ...notif,
      id: `notif-${Date.now()}`,
      timestamp: Date.now(),
      read: false,
    };
    set((state) => ({
      notifications: [newNotification, ...state.notifications],
    }));
  },
}));
