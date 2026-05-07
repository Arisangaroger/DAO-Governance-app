export type ProposalStatus = 'active' | 'passed' | 'rejected' | 'executed' | 'pending' | 'queued';

export interface ProposalAction {
  target: string;
  value: string; // ETH value as string
  calldata: string;
  // Decoded info
  contractName?: string;
  functionName?: string;
  functionParams?: { name: string; type: string; value: string }[];
  description?: string;
}

export interface Vote {
  voter: string;
  support: 'yes' | 'no' | 'abstain';
  weight: number;
  reason?: string;
  timestamp: number;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  proposer: string;
  status: ProposalStatus;
  yesVotes: number;
  noVotes: number;
  abstainVotes: number;
  quorumRequired: number;
  startTime: number;
  endTime: number;
  executedAt?: number;
  actions: ProposalAction[];
  votes: Vote[];
  tags?: string[];
  snapshot?: number; // block number
}

export interface DAOStats {
  name: string;
  treasuryBalance: string; // in ETH
  totalProposals: number;
  activeProposals: number;
  passedProposals: number;
  rejectedProposals: number;
  executedProposals: number;
  totalTokenSupply: number;
  participationRate: number;
  quorumThreshold: number;
}

export interface UserState {
  address: string | null;
  votingPower: number;
  tokenBalance: number;
  delegatedTo: string | null;
  proposalVotes: Record<string, 'yes' | 'no' | 'abstain'>; // proposalId -> vote
  isConnected: boolean;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  proposalId?: string;
}

export interface CreateProposalForm {
  title: string;
  description: string;
  actions: {
    contractName: string;
    target: string;
    value: string;
    functionName: string;
    params: { name: string; type: string; value: string }[];
    rawCalldata?: string;
    useRaw: boolean;
  }[];
}
