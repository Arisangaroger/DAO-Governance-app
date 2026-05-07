# Nexus DAO — Governance Frontend

A production-grade DAO governance interface built with **Next.js 14**, **Tailwind CSS**, **Zustand**, and **Framer Motion**. Designed to surpass existing DAO frontends in clarity, trust, and user experience.

---

## ✨ Features

### 🏠 Governance Dashboard
- Treasury balance & DAO stats at a glance
- Your personal voting power display
- Active proposals with live countdown timers
- Recent proposal activity feed

### 🗳️ Proposals Page
- Filter by status: Active, Passed, Rejected, Executed
- Full-text search across titles, descriptions, tags, and addresses
- Sort by: Newest, Most Votes, Ending Soon
- Smart warnings (low quorum risk, trending to fail, ending soon)

### 📄 Proposal Details
- Full markdown description rendering
- **Human-readable execution preview** — no raw calldata confusion
  - Decoded contract calls, function names, and parameters
  - ETH value display
  - Raw calldata toggle for power users
- Live vote bar with yes/no/abstain breakdown
- Quorum progress indicator
- Countdown timer with day/hour/minute/second display
- One-click vote (Yes / Abstain / No) with visual confirmation
- Your vote indicator persists in the UI
- Execute button with confirmation preview for passed proposals

### ✍️ Create Proposal
- Visual action builder — select contract, function, and fill parameters
- Auto-encoding (no need to write raw calldata)
- Raw calldata mode for advanced users
- Multiple actions per proposal
- Token balance gate — shows exactly how many tokens you need
- Input validation with clear error messages

### 🔔 Notifications
- In-app notification panel
- Types: success, warning, info, error
- Mark individual or all as read

### 🔗 Wallet Integration
- Connect/disconnect simulation
- Address display with copy & Etherscan link
- Voting power always visible

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local with your contract addresses and RPC URL
```

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Build for production

```bash
npm run build
npm start
```

---

## 🏗️ Architecture

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Dashboard (/)
│   ├── proposals/page.tsx  # Proposals list (/proposals)
│   ├── proposal/[id]/      # Proposal detail (/proposal/:id)
│   └── create/page.tsx     # Create proposal (/create)
│
├── components/
│   ├── dao/
│   │   ├── Header.tsx          # Navigation with wallet + notifications
│   │   ├── ProposalCard.tsx    # Proposal summary card
│   │   ├── VoteBar.tsx         # Vote progress visualization
│   │   ├── VoteButtons.tsx     # Yes/Abstain/No voting UI
│   │   ├── CountdownTimer.tsx  # Live countdown display
│   │   ├── ExecutionPreview.tsx # Human-readable action decoder
│   │   └── CreateProposalForm.tsx # Full proposal creation form
│   └── ui/
│       └── StatusBadge.tsx     # Status indicator badge
│
├── hooks/
│   └── index.ts            # useDAO, useProposals, useVoting, useTokenBalance, etc.
│
├── lib/
│   ├── store.ts            # Zustand state management
│   ├── mockData.ts         # Demo proposals and DAO data
│   └── utils.ts            # Formatting, calculations, helpers
│
└── types/
    └── index.ts            # TypeScript interfaces
```

---

## 🔌 Connecting to a Real DAO

This frontend ships with mock data. To connect to a real DAO:

1. **Update `.env.local`** with your contract addresses and RPC URL
2. **Replace `mockData.ts`** with real on-chain calls (ethers.js or viem)
3. **Update `store.ts`** actions to call your smart contracts
4. **Optionally integrate** with a subgraph for indexed data

### Recommended libraries for production
- [`viem`](https://viem.sh/) — lightweight Ethereum client
- [`wagmi`](https://wagmi.sh/) — React hooks for Ethereum
- [`@rainbow-me/rainbowkit`](https://www.rainbowkit.com/) — wallet connection UI
- [`@graphprotocol/client-react`](https://github.com/graphprotocol/graph-client) — subgraph queries

---

## 🎨 Design System

| Color | Usage |
|-------|-------|
| `#4F8EF7` (Blue) | Accent, info, links |
| `#22C55E` (Green) | Yes votes, success |
| `#EF4444` (Red) | No votes, errors |
| `#F59E0B` (Amber) | Warnings, timers |
| `#0A0B0F` | Background |
| `#161921` | Cards |

**Fonts:** Playfair Display (headings) · DM Sans (body) · DM Mono (code/addresses)

---

## 📝 Environment Variables

See `.env.example` for all available configuration options.

---

## License

MIT
