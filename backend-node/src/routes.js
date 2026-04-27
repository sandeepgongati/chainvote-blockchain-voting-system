import bcrypt from 'bcryptjs';
import express from 'express';
import OpenAI from 'openai';
import { v4 as uuid } from 'uuid';
import { createReceipt, db, sanitizeUser } from './data.js';
import { requireAuth, requireRole, signUser } from './middleware.js';

export const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ChainVote Node/Express API',
    ganacheRpc: process.env.GANACHE_RPC_URL || 'http://127.0.0.1:7545',
  });
});

router.post('/auth/register', async (req, res) => {
  const { name, email, password, role = 'voter', wallet, voterId } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });
  if (!['voter', 'organizer'].includes(role)) return res.status(400).json({ message: 'Invalid role' });

  const normalizedEmail = email.toLowerCase();
  if (db.users.some((user) => user.email === normalizedEmail)) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const user = {
    id: uuid(),
    name,
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 10),
    role,
    wallet,
    voterId,
    verified: role === 'organizer' || String(voterId || '').length >= 6,
  };

  db.users.push(user);
  res.status(201).json({ token: signUser(user), user: sanitizeUser(user) });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find((item) => item.email === String(email || '').toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({ token: signUser(user), user: sanitizeUser(user) });
});

router.get('/users/me', requireAuth, (req, res) => {
  res.json(req.user);
});

router.get('/elections', requireAuth, (_req, res) => {
  res.json(db.elections);
});

router.post('/elections', requireAuth, requireRole('admin', 'organizer'), (req, res) => {
  const { title, category, startDate, endDate, registeredVoters, candidates = [] } = req.body;
  if (!title || candidates.length < 2) return res.status(400).json({ message: 'Election title and at least two candidates are required' });

  const election = {
    id: uuid(),
    title,
    category,
    startDate,
    endDate,
    registeredVoters: Number(registeredVoters || 0),
    organizerId: req.user.id,
    status: 'upcoming',
    contractAddress: process.env.VOTING_CONTRACT_ADDRESS || `0x${uuid().replaceAll('-', '').slice(0, 40)}`,
    candidates: candidates.map((candidate) => ({ ...candidate, id: uuid(), votes: 0 })),
    audit: ['Election created through Express API', 'Candidate list committed', 'Waiting for contract deployment'],
  };
  db.elections.unshift(election);
  res.status(201).json(election);
});

router.post('/elections/:id/vote', requireAuth, requireRole('voter'), (req, res) => {
  const election = db.elections.find((item) => item.id === req.params.id);
  if (!election) return res.status(404).json({ message: 'Election not found' });
  if (election.status !== 'live') return res.status(409).json({ message: 'Election is not open for voting' });
  if (!req.user.verified) return res.status(403).json({ message: 'Voter identity is not verified' });

  const candidate = election.candidates.find((item) => item.id === req.body.candidateId);
  if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

  const alreadyVoted = db.receipts.some((receipt) => receipt.voter === req.user.id && receipt.election === election.id);
  if (alreadyVoted) return res.status(409).json({ message: 'This voter has already voted in this election' });

  candidate.votes += 1;
  const receipt = createReceipt({ voter: req.user.id, election: election.id, candidate: candidate.id });
  db.receipts.unshift(receipt);
  election.audit.unshift('Vote accepted and receipt generated');
  res.status(201).json({ receipt, election });
});

router.post('/elections/:id/close', requireAuth, requireRole('admin', 'organizer'), (req, res) => {
  const election = db.elections.find((item) => item.id === req.params.id);
  if (!election) return res.status(404).json({ message: 'Election not found' });
  if (election.status === 'closed') return res.status(409).json({ message: 'Election is already closed' });

  const winner = [...election.candidates].sort((a, b) => b.votes - a.votes)[0];
  election.status = 'closed';
  election.audit.unshift(`Voting closed and winner announced: ${winner?.name || 'No winner yet'}`);
  election.audit.unshift('Final result snapshot sealed for public audit');

  res.json({ election, winner });
});

router.get('/elections/:id/winner', requireAuth, (req, res) => {
  const election = db.elections.find((item) => item.id === req.params.id);
  if (!election) return res.status(404).json({ message: 'Election not found' });
  if (election.status !== 'closed') return res.status(409).json({ message: 'Winner is announced after voting is closed' });

  const winner = [...election.candidates].sort((a, b) => b.votes - a.votes)[0];
  res.json({ winner, election });
});

router.get('/receipts', requireAuth, (_req, res) => {
  res.json(db.receipts);
});

router.post('/assistant', async (req, res) => {
  const { question, election } = req.body;
  if (!question) return res.status(400).json({ message: 'Question is required' });

  if (!process.env.OPENAI_API_KEY) {
    return res.json({ answer: fallbackAssistant(question, election) });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are ChainVote AI inside a blockchain voting portfolio app. Give concise, practical answers about election integrity, smart contracts, Ganache, React, Node/Express, and voter flow.',
      },
      {
        role: 'user',
        content: `Election context: ${JSON.stringify(election || {})}\nQuestion: ${question}`,
      },
    ],
    temperature: 0.4,
  });

  res.json({ answer: completion.choices[0]?.message?.content || fallbackAssistant(question, election) });
});

function fallbackAssistant(question, election = {}) {
  const lower = question.toLowerCase();
  const candidates = election.candidates || [];
  const totalVotes = candidates.reduce((sum, candidate) => sum + (candidate.votes || 0), 0);
  const leader = [...candidates].sort((a, b) => (b.votes || 0) - (a.votes || 0))[0];
  const turnout = election.registeredVoters ? Math.round((totalVotes / election.registeredVoters) * 100) : 0;

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('help')) {
    return 'Hi, I am ChatBot for this voting platform. I can explain voter flow, organizer actions, blockchain receipts, winner announcements, and GitHub deployment.';
  }
  if (lower.includes('organizer') || lower.includes('admin') || lower.includes('end') || lower.includes('close')) {
    return 'Organizers and admins can create an election, monitor turnout, close voting, and then publish the winning candidate. Closing the election also adds an audit event so the final result is traceable.';
  }
  if (lower.includes('contract') || lower.includes('solidity')) {
    return 'The Solidity contract stores election metadata, candidate vote totals, voter eligibility, and one-vote-per-wallet checks. Events create an auditable receipt stream.';
  }
  if (lower.includes('ganache') || lower.includes('deploy')) {
    return 'Run Ganache locally, deploy with Hardhat, set VOTING_CONTRACT_ADDRESS in backend-node/.env, deploy the frontend with GitHub Pages, and host the Express API on Render or another Node platform.';
  }
  if (lower.includes('winner') || lower.includes('result')) {
    if (!leader) return 'Results become available after candidates receive verified votes.';
    if (election.status === 'closed') return `${leader.name} is the announced winner with ${leader.votes.toLocaleString()} verified votes.`;
    return `${leader.name} is currently leading with ${leader.votes.toLocaleString()} votes. Turnout is about ${turnout}%, and the final winner appears after voting is closed.`;
  }
  if (lower.includes('security') || lower.includes('receipt') || lower.includes('audit')) {
    return 'The platform demonstrates real-world election trust patterns: verified voters, role-based organizer controls, one-vote checks, transaction-style receipts, result closing, and an audit trail.';
  }
  return 'ChainVote combines React, Node/Express, Solidity, Ganache, wallet identity, JWT auth, and AI support into a realistic full-stack blockchain voting system.';
}
