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

## GitHub Showcase Deployment

### 1. Create a GitHub repository

1. Go to GitHub and create a new repository, for example `chainvote-blockchain-voting-system`.
2. Keep it public for portfolio visibility.
3. Do not initialize it with a README if this local project already has one.

### 2. Push this project

```powershell
git init
git add .
git commit -m "Build ChainVote blockchain voting system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chainvote-blockchain-voting-system.git
git push -u origin main
```

If the repository already exists locally with Git history, only run:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/chainvote-blockchain-voting-system.git
git push -u origin main
```

### 3. Deploy the frontend on GitHub Pages

This project already includes the `gh-pages` package and deploy scripts in `frontend/package.json`.

Then deploy:

```powershell
cd frontend
$env:VITE_BASE_PATH="/chainvote-blockchain-voting-system/"
npm run deploy
```

In GitHub, open **Settings > Pages** and choose the `gh-pages` branch.

### 4. Backend showcase option

For a portfolio demo, the frontend already includes browser demo data. For a live API demo:

1. Push `backend-node/` to the same repo.
2. Deploy it to Render, Railway, Fly.io, or another Node.js host.
3. Set environment variables from `backend-node/.env.example`.
4. Set `VITE_API_BASE_URL` in the frontend deployment to your backend URL.

### 5. Smart contract showcase option

For local blockchain proof:

```powershell
cd smart-contracts
npm install
npm run compile
npm run deploy:ganache
```

Add the deployed contract address to the README or your portfolio project description.

## Portfolio Talking Points

- Smart-contract design: immutable vote events, voter eligibility, candidate registry, status transitions
- Backend design: JWT auth, role-based routes, verified voters, organizer-only election creation and closing
- Frontend design: realistic election UI, wallet interaction, live audit panel, winner announcements, responsive layout
- AI integration: in-product assistant for election workflow and deployment guidance
