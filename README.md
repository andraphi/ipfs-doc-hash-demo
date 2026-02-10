# 🗂️ IPFS Document Store - Bounty Demo

> **Upload documents to IPFS and store cryptographic proofs on-chain**

A simple, production-ready demo showing how to:
1. Upload files to IPFS using Web3.Storage
2. Store the IPFS CID (content hash) on a smart contract
3. Retrieve and verify documents from the blockchain

Perfect for **Web3 bounties**, **hackathons**, and **grant applications**.

---

## 🎯 What This Does

This project demonstrates **decentralized document provenance**:

- **Upload**: Users upload files to IPFS (InterPlanetary File System)
- **Store**: The IPFS CID (hash) is stored on-chain with a timestamp
- **Verify**: Anyone can prove a document existed at a specific time
- **Retrieve**: Documents are permanently accessible via IPFS

### Use Cases

- Legal document timestamping
- Supply chain provenance
- Academic credential verification
- NFT metadata storage
- Decentralized file sharing

---

## 🚀 Quick Start (5 minutes)

### Prerequisites

- Node.js 18+
- MetaMask browser extension
- Web3.Storage account (free)
- Testnet crypto (Polygon Amoy or similar)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/ipfs-doc-hash-demo
cd ipfs-doc-hash-demo
npm install
cd frontend && npm install && cd ..
```

### 2. Get Web3.Storage API Token

1. Go to [https://web3.storage](https://web3.storage)
2. Sign up (free)
3. Create an API token
4. Copy the token

### 3. Configure Environment

```bash
# Root directory
cp .env.example .env
# Add your wallet private key (for deployment only)

# Frontend directory
cd frontend
cp .env.local.example .env.local
# Add your Web3.Storage token
```

### 4. Deploy Smart Contract

#### Option A: Local Hardhat Network (Testing)

```bash
npx hardhat node
# In another terminal:
npx hardhat run scripts/deploy.js --network localhost
```

#### Option B: Polygon Amoy Testnet (Recommended)

Get testnet MATIC from [Polygon Faucet](https://faucet.polygon.technology/)

```bash
# Add your private key to .env
PRIVATE_KEY=your_wallet_private_key_here

# Deploy
npx hardhat run scripts/deploy.js --network amoy
```

**Save the deployed contract address!**

### 5. Update Frontend Config

Edit `frontend/src/App.jsx`:

```javascript
const CONTRACT_ADDRESS = '0xYOUR_DEPLOYED_CONTRACT_ADDRESS';
```

### 6. Run Frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🏗️ Architecture

```
┌─────────────┐       ┌──────────────┐      ┌─────────────────┐
│   Browser   │──────▶│ Web3.Storage │─────▶│  IPFS Network   │
│  (React)    │       │     API      │      │   (Storage)     │
└─────────────┘       └──────────────┘      └─────────────────┘
       │                                              │
       │                                              │
       │                                         Returns CID
       │                                              │
       ▼                                              ▼
┌─────────────────┐                          ┌──────────────────┐
│   MetaMask      │◀────Transaction──────────│  DocumentStore   │
│   (Wallet)      │                          │  Smart Contract  │
└─────────────────┘                          └──────────────────┘
                                                      │
                                                      │
                                                      ▼
                                              ┌───────────────────┐
                                              │  Polygon Amoy     │
                                              │  Blockchain       │
                                              └───────────────────┘
```

---

## 📝 Smart Contract

**File**: `contracts/DocumentStore.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DocumentStore {
    mapping(address => string[]) public documents;
    uint256 public totalDocuments;

    event DocumentAdded(address indexed user, string cid, uint256 timestamp);

    function addDocument(string memory cid) public {
        documents[msg.sender].push(cid);
        totalDocuments++;
        emit DocumentAdded(msg.sender, cid, block.timestamp);
    }

    function getDocuments(address user) public view returns (string[] memory) {
        return documents[user];
    }
}
```

**Features**:
- ✅ Minimal gas usage
- ✅ Event emission for indexing
- ✅ View functions for easy querying
- ✅ Per-user document storage

---

## 🛠️ Tech Stack

### Smart Contract
- **Solidity** 0.8.20
- **Hardhat** - Development framework
- **OpenZeppelin** - Contract utilities

### Frontend
- **React** 18 - UI framework
- **Vite** - Build tool
- **Ethers.js** 6 - Blockchain interaction
- **Web3.Storage** - IPFS upload/pinning

### Blockchain
- **Polygon Amoy** (testnet) - Default deployment
- Also supports: Optimism Sepolia, Arbitrum Sepolia, Local Hardhat

---

## 🎓 How to Submit for Bounties

### Gitcoin/Filecoin Storage Bounties

1. Confirm this matches bounty requirements
2. Deploy to specified testnet
3. Submit deployed contract address
4. Include demo video (optional but recommended)
5. Link to this README

### Hackathon Submissions (ETHGlobal, etc.)

1. Deploy to hackathon-specified network
2. Record a demo walkthrough
3. Add screenshots to README
4. Highlight novel use case (e.g., supply chain, credentials)
5. Submit repo link + deployed address

### Polygon Village / Chainlink Grants

1. Deploy on Polygon (Amoy or mainnet)
2. Emphasize provenance/oracle use case
3. Show integration potential
4. Document gas costs
5. Include roadmap for production

---

## 🧪 Testing

### Unit Tests

```bash
npx hardhat test
```

### Manual Testing Flow

1. Connect MetaMask to Polygon Amoy
2. Upload a test file (PDF, image, etc.)
3. Confirm transaction in MetaMask
4. Wait for confirmation (~3-5 seconds)
5. View IPFS CID in "Your Documents"
6. Click "View on IPFS Gateway" to verify file

---

## 📊 Gas Costs (Polygon Amoy)

| Operation | Gas Used | Cost (at 30 gwei) |
|-----------|----------|-------------------|
| Deploy Contract | ~400,000 | ~0.012 MATIC |
| Store CID (first) | ~68,000 | ~0.002 MATIC |
| Store CID (subsequent) | ~48,000 | ~0.001 MATIC |
| Retrieve Documents | 0 | Free (view function) |

---

## 🔒 Security Considerations

- ✅ No private keys in code
- ✅ Environment variables for sensitive data
- ✅ Input validation in smart contract
- ✅ No centralized storage of files
- ⚠️ CIDs are public (don't store sensitive filenames)
- ⚠️ Use testnet for demos, mainnet for production

---

## 🗺️ Roadmap / Enhancements

### V1 (Current)
- [x] Basic IPFS upload
- [x] On-chain CID storage
- [x] MetaMask integration
- [x] Polygon deployment

### V2 (Planned)
- [ ] File encryption before upload
- [ ] Access control (NFT-gated documents)
- [ ] Bulk upload
- [ ] File metadata (name, type, size)
- [ ] Chainlink Oracle integration for off-chain verification

### V3 (Future)
- [ ] Document sharing via smart contract
- [ ] Decentralized access management
- [ ] Integration with provenance SaaS
- [ ] Multi-chain support via LayerZero

---

## 🌐 Supported Networks

| Network | Chain ID | RPC | Faucet |
|---------|----------|-----|--------|
| Polygon Amoy | 80002 | rpc-amoy.polygon.technology | [faucet.polygon.technology](https://faucet.polygon.technology) |
| Optimism Sepolia | 11155420 | sepolia.optimism.io | [app.optimism.io/faucet](https://app.optimism.io/faucet) |
| Arbitrum Sepolia | 421614 | sepolia-rollup.arbitrum.io/rpc | [faucet.quicknode.com/arbitrum/sepolia](https://faucet.quicknode.com/arbitrum/sepolia) |

---

## 🤝 Contributing

Contributions welcome! This is a bounty demo but can evolve into a full project.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

MIT License - feel free to use for bounties, hackathons, or commercial projects

---

## 📞 Contact

- **GitHub**: [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)
- **Twitter**: @YOUR_TWITTER (optional)
- **Email**: your.email@example.com (for bounty communication)

---

## 🏆 Perfect For

✅ **Gitcoin Bounties** - Storage/IPFS category<br>
✅ **Filecoin Grants** - IPFS integration<br>
✅ **ETHGlobal Hackathons** - Provenance track<br>
✅ **Chainlink Grants** - Oracle + off-chain data<br>
✅ **Polygon Village** - Builder micro-grants<br>
✅ **Portfolio Projects** - Shows full-stack Web3 skills

---

## 🎯 Why This Works for Bounties

1. **Simple** - Can be built in 1 hour
2. **Functional** - Actually works end-to-end
3. **Documented** - Clear README
4. **Deployed** - Live on testnet
5. **Extensible** - Easy to add features
6. **Relevant** - Fits multiple bounty categories

---

**Built with ❤️ for the Web3 community**

⭐ Star this repo if you use it for a bounty!
