# Sepolia Deployment Guide

Step-by-step guide to deploy the DecodeToken (DCT) ERC-20 contract to the Sepolia testnet and verify it on Etherscan.

---

## Prerequisites

Before deploying, ensure you have:

1. **Node.js** >= 18.x installed
2. **MetaMask** wallet with Sepolia network configured
3. **Sepolia ETH** for gas fees (free from faucets)
4. **Alchemy or Infura** account for RPC access
5. **Etherscan** account for API key (contract verification)

---

## Step 1: Get Sepolia ETH

You need SepoliaETH to pay for gas fees during deployment. Use one of these faucets:

| Faucet                     | URL                                        |
| -------------------------- | ------------------------------------------ |
| Google Cloud Faucet        | https://cloud.google.com/application/web3/faucet/ethereum/sepolia |
| Alchemy Sepolia Faucet     | https://sepoliafaucet.com                  |
| Infura Sepolia Faucet      | https://www.infura.io/faucet/sepolia       |
| Chainlink Faucet           | https://faucets.chain.link/sepolia         |

You need at least **0.01 SepoliaETH** for the deployment.

---

## Step 2: Get API Keys

### Alchemy (RPC URL)

1. Go to [alchemy.com](https://alchemy.com) and create an account
2. Create a new app → Select **Ethereum** → **Sepolia**
3. Copy the HTTPS URL (e.g., `https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY`)

### Etherscan (Verification)

1. Go to [etherscan.io](https://etherscan.io) and create an account
2. Go to **API Keys** in your profile
3. Create a new API key and copy it

---

## Step 3: Configure Environment

Create a `.env` file in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

Fill in your credentials:

```env
# Alchemy Sepolia RPC URL
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Your wallet private key (the deployer account)
# ⚠️ NEVER share this or commit it to version control!
PRIVATE_KEY=your_wallet_private_key_here

# Etherscan API key for contract verification
ETHERSCAN_API_KEY=your_etherscan_api_key_here
```

### ⚠️ Security Warning

**NEVER** commit your `.env` file to version control. It contains your private key!

To export your private key from MetaMask:
1. Open MetaMask → Click the three dots
2. Account Details → Export Private Key
3. Enter your password → Copy the key (without 0x prefix)

---

## Step 4: Compile Contracts

```bash
npm run compile
```

Verify that compilation succeeds without errors.

---

## Step 5: Deploy to Sepolia

```bash
npm run deploy:sepolia
```

Expected output:

```
============================================================
  DecodeToken (DCT) - Deployment Script
============================================================

📋 Deployment Details:
   Deployer:  0xYourWalletAddress
   Balance:   0.05 ETH
   Network:   sepolia
   Chain ID:  11155111

🚀 Deploying DecodeToken...

✅ DecodeToken Deployed Successfully!
   Contract:  0xDeployedContractAddress
   Name:      DecodeToken
   Symbol:    DCT
   Decimals:  18
   Supply:    1000000.0 DCT
   Deployer:  1000000.0 DCT

💾 Addresses saved to: deployed-addresses.json

============================================================
  Deployment Complete!
============================================================
```

**Save the Contract Address** — you'll need it for the frontend and verification.

---

## Step 6: Verify on Etherscan

```bash
npm run verify:sepolia
```

This submits your contract source code to Etherscan for verification. Once verified, anyone can read the source code on Etherscan.

If verification succeeds:
```
✅ Contract verified successfully on Etherscan!
```

You can view your contract at: `https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS`

---

## Step 7: Configure Frontend

Update the frontend environment file:

```bash
cp frontend/.env.local.example frontend/.env.local
```

Edit `frontend/.env.local`:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourDeployedContractAddress
NEXT_PUBLIC_CHAIN_ID=11155111
```

---

## Step 8: Deploy Frontend (Vercel)

### Option A: Vercel CLI

```bash
cd frontend
npx vercel
```

Set the environment variables in Vercel:
- `NEXT_PUBLIC_CONTRACT_ADDRESS` → Your deployed contract address
- `NEXT_PUBLIC_CHAIN_ID` → `11155111`

### Option B: Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your repository
4. Set the root directory to `frontend`
5. Add environment variables
6. Deploy

---

## Step 9: Test on Sepolia

1. Open your deployed frontend URL
2. Connect MetaMask (ensure Sepolia network is selected)
3. You should see your DCT balance (1,000,000 DCT if you're the deployer)
4. Try a test transfer:
   - Use a second account address as recipient
   - Transfer a small amount (e.g., 100 DCT)
   - Confirm the transaction in MetaMask
   - Verify the transfer on Sepolia Etherscan

---

## Post-Deployment Checklist

- [ ] Contract deployed to Sepolia
- [ ] Contract verified on Etherscan
- [ ] `deployed-addresses.json` saved
- [ ] Frontend `.env.local` updated with contract address
- [ ] Frontend deployed to Vercel (or served locally)
- [ ] MetaMask connected to Sepolia
- [ ] Balance displays correctly
- [ ] Test transfer completed successfully
- [ ] Transaction visible in history
- [ ] Gas estimation working
- [ ] Explorer links working

---

## Troubleshooting

### "Insufficient funds for gas"
- Get more SepoliaETH from the faucets listed above.

### "Nonce too high" in MetaMask
- Go to MetaMask → Settings → Advanced → Clear Activity Tab Data

### Contract verification fails
- Wait 30-60 seconds after deployment, then retry.
- Ensure `ETHERSCAN_API_KEY` is correct.
- Try running `npx hardhat verify --network sepolia CONTRACT_ADDRESS` manually.

### Frontend shows "Contract not deployed"
- Verify `NEXT_PUBLIC_CONTRACT_ADDRESS` in `.env.local` is correct.
- Verify `NEXT_PUBLIC_CHAIN_ID` is `11155111`.
- Restart the Next.js dev server after changing `.env.local`.

---

## Network Details

| Property     | Value                              |
| ------------ | ---------------------------------- |
| Network      | Sepolia Testnet                    |
| Chain ID     | 11155111                           |
| Currency     | SepoliaETH                         |
| Explorer     | https://sepolia.etherscan.io       |
| RPC (public) | https://rpc.sepolia.org            |
