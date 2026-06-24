# DecodeToken (DCT) — ERC-20 Token Wallet & Value Transfer DApp

A production-grade decentralized application for deploying, managing, and transferring a custom ERC-20 token (**DecodeToken / DCT**). Built with Solidity, Hardhat, Next.js 15, and Ethers.js v6.

![Solidity](https://img.shields.io/badge/Solidity-0.8.24-363636?logo=solidity)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 🚀 Features

### Smart Contract
- **ERC-20 Standard** — Full compliance with transfer, approve, transferFrom, allowance, balanceOf
- **Burnable** — Token holders can burn their own tokens
- **Mintable** — Owner-restricted minting with max supply cap (10M DCT)
- **Custom Errors** — Gas-efficient error handling
- **OpenZeppelin** — Built on audited, battle-tested contracts

### Frontend Dashboard
- **Wallet Connection** — MetaMask integration with real-time state tracking
- **Balance Display** — DCT token balance + native ETH balance
- **Token Transfer** — Validated transfer form with recipient, amount, and MAX button
- **Gas Estimation** — Real-time gas cost estimation before confirming
- **Transaction Status** — Live tracking: Pending → Confirmed / Failed
- **Transaction History** — On-chain events + localStorage merge
- **Network Validation** — Wrong network detection with switch button
- **Copy Address** — One-click wallet address copy with tooltip feedback

### UI/UX
- 🌙 Dark theme with glassmorphism
- 🎨 Custom fintech color palette
- ✨ Framer Motion animations
- 📱 Responsive mobile-first design
- 🔔 Toast notifications
- 💀 Loading skeletons
- 🔗 Block explorer links

---

## 🛠 Tech Stack

| Layer       | Technology                                |
| ----------- | ----------------------------------------- |
| Smart Contract | Solidity ^0.8.24, OpenZeppelin 5.x     |
| Blockchain  | Hardhat, Ethers.js v6                     |
| Frontend    | Next.js 15, React 19, TypeScript          |
| Styling     | TailwindCSS 3.x, Framer Motion           |
| Wallet      | MetaMask, Ethers.js v6 BrowserProvider    |
| Testing     | Chai, Hardhat Toolbox, Solidity Coverage  |

---

## 📁 Project Structure

```
├── contracts/
│   └── DecodeToken.sol          # ERC-20 token contract
├── scripts/
│   ├── deploy.ts                # Deployment script
│   └── verify.ts                # Etherscan verification
├── test/
│   └── DecodeToken.test.ts      # Comprehensive test suite (45+ tests)
├── frontend/
│   ├── app/
│   │   ├── globals.css          # Global styles + Tailwind
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Main page
│   ├── components/
│   │   ├── ui/                  # Reusable UI primitives
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   └── Tooltip.tsx
│   │   ├── Dashboard.tsx        # Stats grid
│   │   ├── GasEstimator.tsx     # Gas cost display
│   │   ├── Header.tsx           # App header
│   │   ├── TransactionHistory.tsx
│   │   ├── TransactionStatus.tsx
│   │   ├── TransferPanel.tsx    # Token transfer form
│   │   └── WalletModal.tsx      # Wallet connection dialog
│   ├── hooks/
│   │   ├── useGasEstimation.ts
│   │   ├── useTokenBalance.ts
│   │   ├── useTokenTransfer.ts
│   │   ├── useTransactionHistory.ts
│   │   └── useWallet.ts
│   └── lib/
│       ├── constants.ts         # Chain config, token metadata
│       ├── contract.ts          # ABI, contract factories
│       └── utils.ts             # Formatting, validation helpers
├── hardhat.config.ts
├── package.json
├── DEPLOYMENT.md                # Sepolia deployment guide
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

- **Node.js** >= 18.x
- **MetaMask** browser extension
- **Git**

### 1. Clone & Install

```bash
git clone <repo-url>
cd erc20-token-wallet

# Install blockchain dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Set Up Environment

```bash
# Root .env (for Hardhat)
cp .env.example .env

# Frontend .env
cp frontend/.env.local.example frontend/.env.local
```

### 3. Compile & Test

```bash
# Compile contracts
npm run compile

# Run tests
npm run test

# Run with coverage
npm run coverage
```

### 4. Deploy Locally

```bash
# Terminal 1: Start local blockchain
npm run node

# Terminal 2: Deploy contract
npm run deploy:local
```

After deployment, copy the contract address from the console output and update `frontend/.env.local`:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourDeployedAddress
NEXT_PUBLIC_CHAIN_ID=31337
```

### 5. Start Frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Configure MetaMask

1. Open MetaMask
2. Add network: **Localhost 8545** (Chain ID: 31337, RPC: http://127.0.0.1:8545)
3. Import the first Hardhat account using its private key (from `npx hardhat node` output)
4. Connect your wallet on the DApp

---

## 🧪 Smart Contract Details

### DecodeToken (DCT)

| Property       | Value                |
| -------------- | -------------------- |
| Name           | DecodeToken          |
| Symbol         | DCT                  |
| Decimals       | 18                   |
| Initial Supply | 1,000,000 DCT        |
| Max Supply     | 10,000,000 DCT       |
| Standard       | ERC-20               |
| Burnable       | ✅                   |
| Mintable       | ✅ (Owner only)      |
| Ownable        | ✅                   |

### Functions

| Function       | Access    | Description                           |
| -------------- | --------- | ------------------------------------- |
| `transfer`     | Public    | Transfer tokens to another address    |
| `approve`      | Public    | Approve spender allowance             |
| `transferFrom` | Public    | Transfer using allowance              |
| `balanceOf`    | View      | Get token balance of an address       |
| `allowance`    | View      | Get spender allowance                 |
| `mint`         | Owner     | Mint new tokens (up to MAX_SUPPLY)    |
| `burn`         | Public    | Burn caller's tokens                  |
| `burnFrom`     | Public    | Burn from approved account            |

---

## 🧪 Testing

The test suite includes **45+ tests** covering:

- ✅ Deployment verification
- ✅ Token transfers (valid, sequential, chain)
- ✅ Transfer failure cases (zero amount, insufficient balance, zero address)
- ✅ Approvals (set, overwrite, zero, max uint256)
- ✅ TransferFrom with allowance management
- ✅ Minting (owner, non-owner, max supply cap)
- ✅ Burning (burn, burnFrom, insufficient balance)
- ✅ Edge cases (1 wei transfer, full balance transfer, self-transfer)
- ✅ Ownership (transfer, renounce, post-renounce restrictions)

```bash
npm run test          # Run all tests
npm run coverage      # Generate coverage report
```

---

## 🌍 Environment Variables

### Root `.env` (Hardhat)

| Variable           | Description                    | Required |
| ------------------ | ------------------------------ | -------- |
| `SEPOLIA_RPC_URL`  | Sepolia RPC endpoint           | Sepolia  |
| `PRIVATE_KEY`      | Deployer wallet private key    | Sepolia  |
| `ETHERSCAN_API_KEY` | Etherscan API for verification | Sepolia  |
| `REPORT_GAS`       | Enable gas reporting in tests  | No       |

### Frontend `.env.local`

| Variable                        | Description               | Required |
| ------------------------------- | ------------------------- | -------- |
| `NEXT_PUBLIC_CONTRACT_ADDRESS`  | Deployed contract address | Yes      |
| `NEXT_PUBLIC_CHAIN_ID`          | Target chain ID           | Yes      |

---

## 📦 Scripts

| Script              | Description                          |
| ------------------- | ------------------------------------ |
| `npm run compile`   | Compile Solidity contracts           |
| `npm run test`      | Run Hardhat test suite               |
| `npm run coverage`  | Generate coverage report             |
| `npm run node`      | Start local Hardhat node             |
| `npm run deploy:local` | Deploy to localhost              |
| `npm run deploy:sepolia` | Deploy to Sepolia testnet     |
| `npm run verify:sepolia` | Verify contract on Etherscan  |
| `npm run clean`     | Clean Hardhat artifacts              |

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
