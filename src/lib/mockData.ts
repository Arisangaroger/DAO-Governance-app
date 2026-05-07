import { Proposal, DAOStats, UserState, Notification } from '@/types';

const now = Date.now();
const day = 86400000;

export const mockDAOStats: DAOStats = {
  name: 'Nexus DAO',
  treasuryBalance: '142.87',
  totalProposals: 47,
  activeProposals: 3,
  passedProposals: 28,
  rejectedProposals: 12,
  executedProposals: 25,
  totalTokenSupply: 1000000,
  participationRate: 67.4,
  quorumThreshold: 20,
};

export const mockUserState: UserState = {
  address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
  votingPower: 120,
  tokenBalance: 120,
  delegatedTo: null,
  proposalVotes: {
    'prop-1': 'yes',
    'prop-3': 'no',
  },
  isConnected: true,
};

export const mockProposals: Proposal[] = [
  {
    id: 'prop-1',
    title: 'Deploy 15 ETH to Yield Optimization Protocol',
    description: `## Summary
This proposal seeks approval to deploy 15 ETH from the DAO treasury into the Aave v3 lending protocol to generate yield for the DAO.

## Motivation
The DAO treasury currently holds 142 ETH sitting idle. By deploying 15 ETH into a battle-tested, audited yield protocol, we can generate approximately 3.2% APY (~0.48 ETH/year) for the DAO.

## Specification
- Amount: 15 ETH
- Protocol: Aave v3 (Ethereum Mainnet)
- Expected APY: 3.2%
- Risk Level: Low (established, audited protocol with $8B+ TVL)
- Duration: Indefinite (can be withdrawn via governance vote)

## Security Considerations
Aave v3 has been audited by Trail of Bits, OpenZeppelin, and ABDK. The protocol has operated without exploits for over 3 years.

## Implementation
If passed, the Nexus DAO Treasury contract will call the Aave lending pool's \`supply()\` function with 15 ETH to receive aETH tokens.`,
    proposer: '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
    status: 'active',
    yesVotes: 85420,
    noVotes: 12300,
    abstainVotes: 3200,
    quorumRequired: 200000,
    startTime: now - day * 3,
    endTime: now + day * 2,
    actions: [
      {
        target: '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2',
        value: '15',
        calldata: '0x617ba0370000000000000000000000000000000000000000000000000de0b6b3a7640000000000000000000000000000742d35cc6634c0532925a3b844bc454e4438f44e0000000000000000000000000000000000000000000000000000000000000000',
        contractName: 'Aave V3 Lending Pool',
        functionName: 'supply',
        functionParams: [
          { name: 'asset', type: 'address', value: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' },
          { name: 'amount', type: 'uint256', value: '15000000000000000000' },
          { name: 'onBehalfOf', type: 'address', value: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e' },
          { name: 'referralCode', type: 'uint16', value: '0' },
        ],
        description: 'Supply 15 ETH to Aave V3 lending pool for yield generation',
      },
    ],
    votes: [
      { voter: '0x1234...', support: 'yes', weight: 25000, timestamp: now - day * 2 },
      { voter: '0x5678...', support: 'yes', weight: 18000, timestamp: now - day * 2 },
      { voter: '0x9abc...', support: 'no', weight: 12300, timestamp: now - day * 1 },
    ],
    tags: ['treasury', 'defi', 'yield'],
  },
  {
    id: 'prop-2',
    title: 'Increase Proposal Threshold to 100 GT',
    description: `## Summary
Raise the minimum token requirement for creating proposals from 50 GT to 100 GT to reduce spam proposals.

## Motivation
Since the DAO launched, we've seen an increase in low-quality proposals that waste community time. Raising the threshold ensures only committed members can create proposals.

## Impact
This change will affect approximately 23% of current token holders who fall below the new threshold, but these wallets collectively hold less than 2% of total voting power.`,
    proposer: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    status: 'active',
    yesVotes: 145000,
    noVotes: 89000,
    abstainVotes: 12000,
    quorumRequired: 200000,
    startTime: now - day * 5,
    endTime: now + day * 1,
    actions: [
      {
        target: '0xNexusGovernorAddress',
        value: '0',
        calldata: '0x4e721a31000000000000000000000000000000000000000000000000000000000000006400',
        contractName: 'Nexus Governor',
        functionName: 'setProposalThreshold',
        functionParams: [
          { name: 'newThreshold', type: 'uint256', value: '100000000000000000000' },
        ],
        description: 'Update proposal threshold to 100 GT',
      },
    ],
    votes: [],
    tags: ['governance', 'parameters'],
  },
  {
    id: 'prop-3',
    title: 'Fund Core Developer Grants Q3 2024',
    description: `## Summary
Allocate 8 ETH from treasury to fund 4 core developer grants for Q3 2024.

## Grantees
1. @alice.eth – Frontend improvements (2 ETH)
2. @bob.eth – Smart contract security audit tools (2 ETH)
3. @carol.eth – Subgraph & indexing infrastructure (2 ETH)
4. @dave.eth – Mobile app development (2 ETH)`,
    proposer: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    status: 'passed',
    yesVotes: 312000,
    noVotes: 45000,
    abstainVotes: 8000,
    quorumRequired: 200000,
    startTime: now - day * 14,
    endTime: now - day * 7,
    actions: [
      {
        target: '0xTreasuryAddress',
        value: '2',
        calldata: '0xa9059cbb000000000000000000000000aliceaddress0000000000000000000000001bc16d674ec80000',
        contractName: 'Nexus Treasury',
        functionName: 'transfer',
        functionParams: [
          { name: 'to', type: 'address', value: '0xAliceAddress' },
          { name: 'amount', type: 'uint256', value: '2000000000000000000' },
        ],
        description: 'Transfer 2 ETH to alice.eth for frontend development',
      },
    ],
    votes: [],
    tags: ['grants', 'development'],
  },
  {
    id: 'prop-4',
    title: 'Integrate Chainlink Price Feeds',
    description: `## Summary
Add Chainlink price feed oracles to enable price-aware treasury management and improve the accuracy of yield calculations.`,
    proposer: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    status: 'executed',
    yesVotes: 425000,
    noVotes: 23000,
    abstainVotes: 5000,
    quorumRequired: 200000,
    startTime: now - day * 30,
    endTime: now - day * 23,
    executedAt: now - day * 22,
    actions: [
      {
        target: '0xChainlinkRegistryAddress',
        value: '0',
        calldata: '0x...',
        contractName: 'Price Feed Registry',
        functionName: 'registerPriceFeed',
        functionParams: [
          { name: 'base', type: 'address', value: '0xETHAddress' },
          { name: 'quote', type: 'address', value: '0xUSDCAddress' },
          { name: 'feed', type: 'address', value: '0xChainlinkFeed' },
        ],
        description: 'Register ETH/USD price feed',
      },
    ],
    votes: [],
    tags: ['infrastructure', 'oracle'],
  },
  {
    id: 'prop-5',
    title: 'Burn 50,000 GT Treasury Tokens',
    description: `## Summary
Burn 50,000 GT tokens held by the treasury to reduce circulating supply and increase per-token voting power.

## Motivation
The treasury currently holds 120,000 GT (12% of supply) which will never be used for voting. Burning these tokens improves decentralization.`,
    proposer: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    status: 'rejected',
    yesVotes: 88000,
    noVotes: 195000,
    abstainVotes: 22000,
    quorumRequired: 200000,
    startTime: now - day * 20,
    endTime: now - day * 13,
    actions: [
      {
        target: '0xTokenAddress',
        value: '0',
        calldata: '0x42966c68000000000000000000000000000000000000000000000a968163f0a57b400000',
        contractName: 'Nexus Token',
        functionName: 'burn',
        functionParams: [
          { name: 'amount', type: 'uint256', value: '50000000000000000000000' },
        ],
        description: 'Burn 50,000 GT tokens from treasury',
      },
    ],
    votes: [],
    tags: ['tokenomics', 'burn'],
  },
  {
    id: 'prop-6',
    title: 'Add Multi-Sig Backup for Emergency Response',
    description: `## Summary
Establish a 3-of-5 multi-sig wallet as an emergency circuit breaker for the DAO's treasury during security incidents.`,
    proposer: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    status: 'active',
    yesVotes: 52000,
    noVotes: 18000,
    abstainVotes: 4000,
    quorumRequired: 200000,
    startTime: now - day * 1,
    endTime: now + day * 5,
    actions: [
      {
        target: '0xNexusGovernorAddress',
        value: '0',
        calldata: '0x...',
        contractName: 'Nexus Governor',
        functionName: 'setEmergencyCouncil',
        functionParams: [
          { name: 'council', type: 'address', value: '0xMultiSigAddress' },
        ],
        description: 'Set emergency council to 3-of-5 multi-sig',
      },
    ],
    votes: [],
    tags: ['security', 'governance'],
  },
];

export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    type: 'success',
    title: 'Proposal Executed',
    message: 'Chainlink Price Feeds proposal has been successfully executed.',
    timestamp: now - day * 22,
    read: false,
    proposalId: 'prop-4',
  },
  {
    id: 'notif-2',
    type: 'warning',
    title: 'Voting Ending Soon',
    message: 'Increase Proposal Threshold ends in less than 24 hours.',
    timestamp: now - 3600000,
    read: false,
    proposalId: 'prop-2',
  },
  {
    id: 'notif-3',
    type: 'info',
    title: 'New Proposal Created',
    message: 'A new proposal has been created: Add Multi-Sig Backup for Emergency Response.',
    timestamp: now - day * 1,
    read: true,
    proposalId: 'prop-6',
  },
  {
    id: 'notif-4',
    type: 'success',
    title: 'Proposal Passed',
    message: 'Fund Core Developer Grants Q3 2024 has passed with 87% approval.',
    timestamp: now - day * 7,
    read: true,
    proposalId: 'prop-3',
  },
];
