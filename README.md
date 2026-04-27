# ChainVote - Blockchain-Based Online Voting System

ChainVote is a full-stack portfolio project for secure digital elections. It showcases a polished React frontend, Node.js/Express API, Solidity smart contract, Ganache/Ethereum local chain workflow, JWT authentication, voter registration, organizer election creation, immutable vote receipts, and a built-in AI election assistant.

## Highlights

- Voter and election-organizer login/register flows
- Advanced React dashboard with live elections, candidates, turnout metrics, and audit trail
- Voter-only ballot casting with one-vote-per-election logic in the API and Solidity contract
- Organizer tools to create elections, close voting, and announce winners
- Solidity smart contract for election creation, voter eligibility, candidate management, voting, and events
- Ganache + Hardhat deployment script
- Node/Express backend with JWT, bcrypt, CORS, receipt tracking, and optional OpenAI-powered assistant
- Browser fallback demo so the frontend still looks complete without a running backend

## Tech Stack

- Frontend: React, Vite, JavaScript, HTML, CSS, lucide-react
- Backend: Node.js, Express.js, JWT, bcryptjs
- Blockchain: Solidity, Ethereum, Hardhat, Ganache
- AI: OpenAI API when `OPENAI_API_KEY` is configured, local assistant fallback otherwise

## Project Structure

```text
frontend/          React voting portal
backend-node/      Node.js/Express API for auth, elections, voting, receipts, AI assistant
smart-contracts/   Solidity contract, Hardhat config, Ganache deployment script
backend/           Existing Spring Boot project kept for reference
docs/              Deployment notes from the previous project
```

## Run Locally

### 1. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 2. Node/Express Backend

```powershell
cd backend-node
copy .env.example .env
npm install
npm run dev
```

API runs at `http://localhost:4000`.

Demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@chainvote.dev | Admin@123 |
| Organizer | officer@chainvote.dev | Officer@123 |
| Voter | voter@chainvote.dev | Voter@123 |

### 3. Smart Contract With Ganache

Start Ganache on `http://127.0.0.1:7545`, then:

```powershell
cd smart-contracts
npm install
npm run compile
npm run deploy:ganache
```

Copy the deployed contract address into `backend-node/.env` as `VOTING_CONTRACT_ADDRESS`.

## AI ChatBot

The homepage and dashboard include ChatBot with an "Ask About Voting" search box. Without an API key, it uses a platform-aware local fallback for realistic answers about voters, organizers, audit trails, winners, blockchain receipts, and deployment. To enable real LLM responses:

```text
OPENAI_API_KEY=your_key_here
```

Then restart the backend.

