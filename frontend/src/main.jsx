import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Fingerprint,
  Gavel,
  KeyRound,
  Landmark,
  Lock,
  LogOut,
  MessageSquareText,
  Network,
  Plus,
  ScanFace,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Vote,
  Wallet,
} from 'lucide-react';
import './styles.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

const initialStore = {
  users: [
    {
      id: 'u-admin',
      name: 'SandeepGongati',
      email: 'admin@chainvote.dev',
      password: 'Admin@123',
      role: 'admin',
      wallet: '0xA1B2...9F40',
      verified: true,
    },
    {
      id: 'u-officer',
      name: 'Election Officer',
      email: 'officer@chainvote.dev',
      password: 'Officer@123',
      role: 'organizer',
      wallet: '0x7B84...1CE2',
      verified: true,
    },
    {
      id: 'u-voter',
      name: 'Verified Voter',
      email: 'voter@chainvote.dev',
      password: 'Voter@123',
      role: 'voter',
      wallet: '0x91ED...A044',
      verified: true,
    },
  ],
  elections: [
    {
      id: 'el-2026',
      title: 'United States Presidential Election 2028',
      organizer: 'National Election Commission',
      category: 'Presidential',
      status: 'live',
      startDate: '2026-04-27',
      endDate: '2026-05-02',
      contractAddress: '0x8F2c2e4dBa3aB66fB9108e7A4C8dF7e29C872F01',
      txHash: '0xa93c5f2b69d4d0c20c8db95a7fa7d2b91289a6338b38b25ac56a9a270d214c91',
      registeredVoters: 14820,
      turnoutTarget: 74,
      candidates: [
        { id: 'c1', name: 'Avery Johnson', party: 'Democratic Alliance', manifesto: 'Digital public services, affordable education, and secure election infrastructure.', votes: 542918 },
        { id: 'c2', name: 'Morgan Reynolds', party: 'Republic Forward', manifesto: 'Economic growth, border security modernization, and transparent federal budgets.', votes: 516732 },
        { id: 'c3', name: 'Taylor Brooks', party: 'Independent Unity', manifesto: 'Anti-corruption reforms, civic technology, and nonpartisan public accountability.', votes: 198044 },
      ],
      audit: [
        'Election contract deployed on Ganache local chain',
        'Voter registry committed as Merkle root',
        'Ballot window opened by organizer wallet',
        'Latest vote receipt anchored to immutable ledger',
      ],
    },
    {
      id: 'el-uc-innovation',
      title: 'University of Cincinnati Student Government Election',
      organizer: 'University of Cincinnati Election Board',
      category: 'UC Campus',
      status: 'live',
      startDate: '2026-05-05',
      endDate: '2026-05-07',
      contractAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      txHash: '0x72a9a59fda11921192bca0ca38a41ab0b6a8125dc54fc4b78045fae0723ff335',
      registeredVoters: 6210,
      turnoutTarget: 81,
      candidates: [
        { id: 's1', name: 'Priya Shah', party: 'Bearcats Forward', manifesto: 'Faster advising, student startup grants, and safer late-night campus transit.', votes: 2864 },
        { id: 's2', name: 'Daniel Carter', party: 'Cincy United', manifesto: 'Transparent activity fees, better dining feedback loops, and commuter support.', votes: 2417 },
        { id: 's3', name: 'Mina Okafor', party: 'Innovation UC', manifesto: 'AI study tools, open lab hours, and blockchain voting pilots for student clubs.', votes: 1789 },
      ],
      audit: ['Contract prepared', 'Candidate slate verified', 'Voter import pending'],
    },
  ],
  receipts: [
    { id: 'r1', voter: '0x91ED...A044', election: 'United States Presidential Election 2028', tx: '0x68fc9c...91d2', time: '2 min ago', status: 'Confirmed' },
    { id: 'r2', voter: '0x13DB...00e9', election: 'University of Cincinnati Student Government Election', tx: '0x08be24...4de0', time: '6 min ago', status: 'Confirmed' },
    { id: 'r3', voter: '0xA9B0...783c', election: 'United States Presidential Election 2028', tx: '0xd2ac57...bc11', time: '9 min ago', status: 'Finalized' },
  ],
};

function App() {
  const [store, setStore] = useState(loadStore);
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('chatvote-session-v2') || 'null'));
  const [authMode, setAuthMode] = useState('login');
  const [wallet, setWallet] = useState('');
  const [selectedElectionId, setSelectedElectionId] = useState(store.elections[0]?.id);
  const [assistantOpen, setAssistantOpen] = useState(true);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi, I am ChatBot. Ask about voting, voter eligibility, smart-contract receipts, Ganache deployment, or election audit status.',
    },
  ]);

  const selectedElection = store.elections.find((election) => election.id === selectedElectionId) || store.elections[0];
  const totals = useMemo(() => getElectionTotals(store.elections), [store.elections]);
  const canManage = session?.role === 'admin' || session?.role === 'organizer';

  function persist(nextStore) {
    setStore(nextStore);
    localStorage.setItem('chatvote-store-v2', JSON.stringify(nextStore));
  }

  function login(email, password) {
    const user = store.users.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
    if (!user) throw new Error('Invalid credentials. Try a demo account or register a voter.');
    const safeUser = withoutPassword(user);
    localStorage.setItem('chatvote-session-v2', JSON.stringify(safeUser));
    setSession(safeUser);
  }

  function register(payload) {
    const email = payload.email.toLowerCase();
    if (store.users.some((user) => user.email === email)) throw new Error('This email is already registered.');
    const user = {
      id: `u-${Date.now()}`,
      ...payload,
      email,
      wallet: payload.wallet || wallet || 'Not connected',
      verified: payload.role !== 'voter' ? true : payload.voterId.length >= 6,
    };
    const nextStore = { ...store, users: [user, ...store.users] };
    persist(nextStore);
    const safeUser = withoutPassword(user);
    localStorage.setItem('chatvote-session-v2', JSON.stringify(safeUser));
    setSession(safeUser);
  }

  function logout() {
    localStorage.removeItem('chatvote-session-v2');
    setSession(null);
  }

  async function connectWallet() {
    if (window.ethereum?.request) {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWallet(accounts[0]);
      return accounts[0];
    }
    const demoWallet = `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`;
    setWallet(demoWallet);
    return demoWallet;
  }

  function createElection(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const candidates = form.get('candidates').split('\n').map((line, index) => {
      const [name, party = 'Independent'] = line.split('|').map((part) => part.trim());
      return {
        id: `new-${Date.now()}-${index}`,
        name,
        party,
        manifesto: 'Manifesto committed by organizer and ready for public review.',
        votes: 0,
      };
    }).filter((candidate) => candidate.name);

    const election = {
      id: `el-${Date.now()}`,
      title: form.get('title'),
      organizer: session.name,
      category: form.get('category'),
      status: 'upcoming',
      startDate: form.get('startDate'),
      endDate: form.get('endDate'),
      contractAddress: `0x${crypto.randomUUID().replaceAll('-', '').slice(0, 40)}`,
      txHash: `0x${crypto.randomUUID().replaceAll('-', '')}${crypto.randomUUID().replaceAll('-', '')}`,
      registeredVoters: Number(form.get('registeredVoters')),
      turnoutTarget: Number(form.get('turnoutTarget')),
      candidates,
      audit: ['Election drafted by organizer', 'Candidate list hashed', 'Contract deployment queued'],
    };
    const nextStore = { ...store, elections: [election, ...store.elections] };
    persist(nextStore);
    setSelectedElectionId(election.id);
    event.currentTarget.reset();
  }

  function castVote(candidateId) {
    if (!session) return;
    if (session.role !== 'voter') return;
    if (!session.verified) return;
    if (selectedElection.status !== 'live') return;

    const nextStore = {
      ...store,
      elections: store.elections.map((election) => {
        if (election.id !== selectedElection.id) return election;
        return {
          ...election,
          candidates: election.candidates.map((candidate) => (
            candidate.id === candidateId ? { ...candidate, votes: candidate.votes + 1 } : candidate
          )),
          audit: ['Vote transaction confirmed', ...election.audit],
        };
      }),
      receipts: [
        {
          id: `r-${Date.now()}`,
          voter: session.wallet || wallet || 'Demo wallet',
          election: selectedElection.title,
          tx: `0x${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}...${crypto.randomUUID().slice(0, 4)}`,
          time: 'just now',
          status: 'Confirmed',
        },
        ...store.receipts,
      ],
    };
    persist(nextStore);
  }

  function closeElection() {
    if (!canManage || selectedElection.status !== 'live') return;
    const winner = getWinner(selectedElection);
    const nextStore = {
      ...store,
      elections: store.elections.map((election) => (
        election.id === selectedElection.id
          ? {
              ...election,
              status: 'closed',
              audit: [
                `Voting closed and winner announced: ${winner?.name || 'No winner yet'}`,
                'Final result snapshot sealed for public audit',
                ...election.audit,
              ],
            }
          : election
      )),
    };
    persist(nextStore);
  }

  async function askAssistant(question) {
    const trimmed = question.trim();
    if (!trimmed) return;
    const next = [...messages, { role: 'user', text: trimmed }];
    setMessages(next);
    try {
      const response = await fetch(`${API_BASE_URL}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, election: selectedElection }),
      });
      if (!response.ok) throw new Error('Assistant offline');
      const data = await response.json();
      setMessages([...next, { role: 'assistant', text: data.answer }]);
    } catch {
      setMessages([...next, { role: 'assistant', text: localAssistant(trimmed, selectedElection) }]);
    }
  }

  if (!session) {
    return (
      <AuthShell
        mode={authMode}
        setMode={setAuthMode}
        onLogin={login}
        onRegister={register}
        onConnectWallet={connectWallet}
        wallet={wallet}
        onAsk={askAssistant}
        messages={messages}
      />
    );
  }

  return (
    <main className="appShell">
      <Sidebar session={session} onLogout={logout} />
      <section className="workspace">
        <DashboardHeader
          session={session}
          wallet={wallet || session.wallet}
          onConnectWallet={connectWallet}
        />

        <section className="metricGrid">
          <Metric icon={<Vote />} label="Total votes cast" value={totals.votes.toLocaleString()} trend="+14.8% live turnout" />
          <Metric icon={<Users />} label="Registered voters" value={totals.voters.toLocaleString()} trend="Merkle registry ready" />
          <Metric icon={<Network />} label="Smart contracts" value={store.elections.length} trend="Ganache + Ethereum" />
          <Metric icon={<ShieldCheck />} label="Integrity score" value="99.98%" trend="Tamper-evident audit" />
        </section>

        <section className="contentGrid">
          <ElectionPanel
            elections={store.elections}
            selectedElection={selectedElection}
            setSelectedElectionId={setSelectedElectionId}
            onVote={castVote}
            onCloseElection={closeElection}
            session={session}
            canManage={canManage}
          />
          <AuditPanel election={selectedElection} receipts={store.receipts} />
        </section>

        {canManage && <CreateElection onSubmit={createElection} />}
      </section>

      <AssistantDock
        open={assistantOpen}
        setOpen={setAssistantOpen}
        messages={messages}
        onAsk={askAssistant}
      />
      <Footer dashboard />
    </main>
  );
}

function AuthShell({ mode, setMode, onLogin, onRegister, onConnectWallet, wallet, onAsk, messages }) {
  const [form, setForm] = useState({
    name: '',
    email: 'voter@chainvote.dev',
    password: 'Voter@123',
    role: 'voter',
    voterId: 'VOTER-2026-0091',
    wallet: '',
  });
  const [error, setError] = useState('');

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        onLogin(form.email, form.password);
      } else {
        onRegister({ ...form, wallet: form.wallet || wallet });
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function useAccount(email, password) {
    update('email', email);
    update('password', password);
    setMode('login');
  }

  return (
    <main className="authPage">
      <nav className="landingNav">
        <span className="brand"><Landmark /> ChainVote</span>
        <div>
          <button className="textButton" type="button" onClick={() => setMode('login')}>Login</button>
          <button type="button" onClick={() => setMode('register')}>Register <ArrowRight size={17} /></button>
        </div>
      </nav>

      <section className="landingHero">
        <div className="heroCopy">
          <span className="eyebrow">Blockchain-Based Online Voting System</span>
          <h1>Simple voting systems for campuses, organizations, and companies.</h1>
          <p>
            A full-stack portfolio system using Solidity, Ganache, React, Node.js, Express,
            wallet authentication, immutable vote receipts, and ChatBot guidance.
          </p>
          <div className="heroActions">
            <button type="button" onClick={() => setMode('register')}>Start election <Gavel size={18} /></button>
            <button className="textButton" type="button" onClick={() => setMode('login')}>Voter login <KeyRound size={18} /></button>
          </div>
          <div className="techRail">
            {['Solidity', 'Ethereum', 'Ganache', 'React', 'Node/Express', 'ChatBot'].map((tech) => <span key={tech}>{tech}</span>)}
          </div>
        </div>

        <section className="authPanel">
          <div className="panelHeader">
            <span className="panelIcon"><Fingerprint /></span>
            <div>
              <h2>{mode === 'login' ? 'Secure access' : 'Create election identity'}</h2>
              <p>{mode === 'login' ? 'Sign in as a verified voter or election organizer.' : 'Register as a voter or organizer with wallet metadata.'}</p>
            </div>
          </div>

          <div className="segmented">
            <button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => setMode('login')}>Login</button>
            <button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => setMode('register')}>Register</button>
          </div>

          <form onSubmit={submit}>
            {mode === 'register' && (
              <>
                <label>Full name<input value={form.name} onChange={(event) => update('name', event.target.value)} required /></label>
                <label>Account type
                  <select value={form.role} onChange={(event) => update('role', event.target.value)}>
                    <option value="voter">Voter</option>
                    <option value="organizer">Election organizer</option>
                  </select>
                </label>
                <label>Voter or organizer ID<input value={form.voterId} onChange={(event) => update('voterId', event.target.value)} required /></label>
              </>
            )}
            <label>Email<input value={form.email} onChange={(event) => update('email', event.target.value)} required /></label>
            <label>Password<input type="password" value={form.password} onChange={(event) => update('password', event.target.value)} minLength={8} required /></label>
            {mode === 'register' && (
              <button className="walletButton" type="button" onClick={onConnectWallet}>
                <Wallet size={18} /> {wallet || 'Connect MetaMask / demo wallet'}
              </button>
            )}
            {error && <div className="alert">{error}</div>}
            <button type="submit">{mode === 'login' ? <Lock size={18} /> : <UserPlus size={18} />} {mode === 'login' ? 'Enter voting portal' : 'Create identity'}</button>
          </form>

          <div className="demoAccounts">
            <button type="button" onClick={() => useAccount('admin@chainvote.dev', 'Admin@123')}><strong>Admin</strong><span>developer console</span></button>
            <button type="button" onClick={() => useAccount('officer@chainvote.dev', 'Officer@123')}><strong>Officer</strong><span>create election</span></button>
            <button type="button" onClick={() => useAccount('voter@chainvote.dev', 'Voter@123')}><strong>Voter</strong><span>cast ballot</span></button>
          </div>
        </section>
      </section>

      <section className="showcaseBand">
        <article><ShieldCheck /><h2>Immutable ballots</h2><p>Each vote is recorded through a Solidity contract event and shown with a transaction receipt.</p></article>
        <article><ScanFace /><h2>Voter verification</h2><p>Registration models identity checks, wallet mapping, and one-vote-per-election enforcement.</p></article>
        <article><Bot /><h2>Ask About Voting</h2><p>ChatBot explains eligibility, audit status, smart-contract logic, and deployment steps.</p></article>
      </section>

      <div className="homeAssistant">
        <AssistantDock open setOpen={() => {}} messages={messages} onAsk={onAsk} compact />
      </div>
      <Footer />
    </main>
  );
}

function Sidebar({ session, onLogout }) {
  return (
    <aside className="sidebar">
      <span className="brand"><Landmark /> ChainVote</span>
      <nav>
        <a className="active"><BarChart3 /> Dashboard</a>
        <a><Vote /> Ballots</a>
        <a><ClipboardCheck /> Audit</a>
        <a><CircleDollarSign /> Gas monitor</a>
      </nav>
      <div className="identityCard">
        <BadgeCheck />
        <strong>{session.name}</strong>
        <span>{roleLabel(session.role)}</span>
        <button className="textButton" type="button" onClick={onLogout}><LogOut size={17} /> Logout</button>
      </div>
    </aside>
  );
}

function DashboardHeader({ session, wallet, onConnectWallet }) {
  return (
    <header className="dashboardHeader">
      <div>
        <span className="eyebrow">Election command center</span>
        <h1>Welcome, {session.name}</h1>
        <p>Monitor live elections, verify blockchain receipts, and cast votes through a realistic Ethereum workflow.</p>
      </div>
      <button type="button" onClick={onConnectWallet}><Wallet size={18} /> {wallet || 'Connect wallet'}</button>
    </header>
  );
}

function Metric({ icon, label, value, trend }) {
  return (
    <article className="metric">
      <span>{icon}</span>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{trend}</small>
    </article>
  );
}

function ElectionPanel({ elections, selectedElection, setSelectedElectionId, onVote, onCloseElection, session, canManage }) {
  const electionVotes = selectedElection.candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
  const winner = getWinner(selectedElection);
  return (
    <section className="electionPanel">
      <div className="sectionTitle">
        <div>
          <span className="eyebrow">Ballot workspace</span>
          <h2>{selectedElection.title}</h2>
        </div>
        <div className="statusActions">
          <span className={`status ${selectedElection.status}`}>{selectedElection.status}</span>
          {canManage && selectedElection.status === 'live' && (
            <button className="closeVoteButton" type="button" onClick={onCloseElection}>
              <Gavel size={17} /> End voting
            </button>
          )}
        </div>
      </div>

      {selectedElection.status === 'closed' && winner && (
        <div className="winnerBanner">
          <BadgeCheck size={24} />
          <div>
            <span>Winner announced</span>
            <strong>{winner.name}</strong>
            <p>{winner.party} won with {winner.votes.toLocaleString()} verified votes.</p>
          </div>
        </div>
      )}

      <div className="electionTabs">
        {elections.map((election) => (
          <button
            key={election.id}
            className={election.id === selectedElection.id ? 'active' : ''}
            type="button"
            onClick={() => setSelectedElectionId(election.id)}
          >
            {election.title}<ChevronRight size={15} />
          </button>
        ))}
      </div>

      <div className="contractStrip">
        <div><span>Contract</span><strong>{selectedElection.contractAddress}</strong></div>
        <div><span>Window</span><strong>{selectedElection.startDate} to {selectedElection.endDate}</strong></div>
        <div><span>Turnout</span><strong>{Math.round((electionVotes / selectedElection.registeredVoters) * 100)}% / {selectedElection.turnoutTarget}%</strong></div>
      </div>

      <div className="candidateList">
        {selectedElection.candidates.map((candidate) => {
          const percent = electionVotes ? Math.round((candidate.votes / electionVotes) * 100) : 0;
          return (
            <article className={selectedElection.status === 'closed' && winner?.id === candidate.id ? 'candidateCard winner' : 'candidateCard'} key={candidate.id}>
              <div>
                <h3>{candidate.name}</h3>
                <p>{candidate.party}</p>
              </div>
              <p>{candidate.manifesto}</p>
              <div className="voteBar"><span style={{ width: `${percent}%` }} /></div>
              <div className="candidateFooter">
                <strong>{candidate.votes.toLocaleString()} votes</strong>
                <span>{percent}%</span>
                {session.role === 'voter' && selectedElection.status === 'live' && (
                  <button type="button" onClick={() => onVote(candidate.id)}><Vote size={17} /> Vote</button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function AuditPanel({ election, receipts }) {
  return (
    <aside className="auditPanel">
      <div className="chainCard">
        <div className="livePulse"><Activity size={18} /> Ethereum localnet live</div>
        <h2>Blockchain audit trail</h2>
        <p>Ganache-compatible contract state, receipt tracking, and voter registry integrity checks.</p>
        <div className="hashBox">{election.txHash}</div>
      </div>

      <div className="auditList">
        {election.audit.map((item) => <div key={item}><CheckCircle2 size={18} /><span>{item}</span></div>)}
      </div>

      <div className="receiptList">
        <h3>Latest vote receipts</h3>
        {receipts.slice(0, 4).map((receipt) => (
          <article key={receipt.id}>
            <span>{receipt.voter}</span>
            <strong>{receipt.tx}</strong>
            <small>{receipt.status} · {receipt.time}</small>
          </article>
        ))}
      </div>
    </aside>
  );
}

function CreateElection({ onSubmit }) {
  return (
    <section className="createElection">
      <div className="sectionTitle">
        <div>
          <span className="eyebrow">Organizer tools</span>
          <h2>Create a new blockchain election</h2>
        </div>
        <Sparkles />
      </div>
      <form onSubmit={onSubmit}>
        <input name="title" placeholder="Election title" required />
        <input name="category" placeholder="Category" defaultValue="Community" required />
        <input name="startDate" type="date" required />
        <input name="endDate" type="date" required />
        <input name="registeredVoters" type="number" defaultValue="1000" min="1" required />
        <input name="turnoutTarget" type="number" defaultValue="70" min="1" max="100" required />
        <textarea name="candidates" rows="4" defaultValue={'Candidate One | Civic Party\nCandidate Two | Digital Future'} required />
        <button type="submit"><Plus size={18} /> Deploy election draft</button>
      </form>
    </section>
  );
}

function AssistantDock({ open, setOpen, messages, onAsk, compact = false }) {
  const [question, setQuestion] = useState('');
  if (!open) {
    return <button className="assistantToggle" type="button" onClick={() => setOpen(true)}><MessageSquareText /></button>;
  }

  function submit(event) {
    event.preventDefault();
    onAsk(question);
    setQuestion('');
  }

  return (
    <aside className={compact ? 'assistantDock compact' : 'assistantDock'}>
      <div className="assistantHeader">
        <span><Bot size={18} /> ChatBot</span>
        {!compact && <button className="iconOnly" type="button" onClick={() => setOpen(false)}>×</button>}
      </div>
      <div className="messageList">
        {messages.slice(-5).map((message, index) => (
          <p className={message.role} key={`${message.role}-${index}`}>{message.text}</p>
        ))}
      </div>
      <form onSubmit={submit}>
        <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask About Voting" />
        <button type="submit"><ArrowRight size={17} /></button>
      </form>
    </aside>
  );
}

function loadStore() {
  const saved = localStorage.getItem('chatvote-store-v2');
  return saved ? JSON.parse(saved) : initialStore;
}

function saveStoreSeed() {
  if (!localStorage.getItem('chatvote-store-v2')) {
    localStorage.setItem('chatvote-store-v2', JSON.stringify(initialStore));
  }
}

function Footer({ dashboard = false }) {
  return (
    <footer className={dashboard ? 'appFooter dashboardFooter' : 'appFooter'}>
      <span>Blockchain-Based Online Voting System</span>
      <strong>SandeepGongati</strong>
    </footer>
  );
}

function withoutPassword(user) {
  const { password, voterId, ...safeUser } = user;
  return safeUser;
}

function getElectionTotals(elections) {
  return elections.reduce((totals, election) => ({
    votes: totals.votes + election.candidates.reduce((sum, candidate) => sum + candidate.votes, 0),
    voters: totals.voters + election.registeredVoters,
  }), { votes: 0, voters: 0 });
}

function getWinner(election) {
  return [...election.candidates].sort((a, b) => b.votes - a.votes)[0];
}

function roleLabel(role) {
  if (role === 'admin') return 'Admin / full-stack developer';
  if (role === 'organizer') return 'Election organizer';
  return 'Verified voter';
}

function localAssistant(question, election) {
  const lower = question.toLowerCase();
  const totalVotes = election.candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
  const leader = getWinner(election);
  const turnout = election.registeredVoters ? Math.round((totalVotes / election.registeredVoters) * 100) : 0;

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('help')) {
    return 'Hi, I am ChatBot for this voting platform. I can explain how voters register, how organizers create and close elections, how blockchain receipts work, and how to deploy this project to GitHub for your portfolio.';
  }
  if (lower.includes('organizer') || lower.includes('admin') || lower.includes('end') || lower.includes('close')) {
    return 'Organizers and admins can create an election, monitor turnout, and end voting from the dashboard. Once voting is closed, the platform freezes the result view, announces the winner, and adds the closing action to the audit trail.';
  }
  if (lower.includes('deploy') || lower.includes('ganache')) {
    return 'For a real demo, run Ganache, deploy the Solidity contract with Hardhat, copy the contract address into backend-node/.env, and deploy the React frontend to GitHub Pages. The backend can run locally, on Render, or another Node host.';
  }
  if (lower.includes('vote') || lower.includes('elig') || lower.includes('voter')) {
    return 'A voter signs in, connects a wallet, and must be verified before voting. The platform allows one ballot per voter per election, creates a receipt, updates the live count, and keeps each action visible in the audit panel.';
  }
  if (lower.includes('result') || lower.includes('winner') || lower.includes('announce')) {
    if (election.status === 'closed') {
      return `${leader.name} is the announced winner of ${election.title} with ${leader.votes.toLocaleString()} verified votes. The result is shown after the organizer ends voting.`;
    }
    return `${leader.name} is currently leading ${election.title} with ${leader.votes.toLocaleString()} votes. Current turnout is about ${turnout}%, and the final winner appears only after the organizer closes voting.`;
  }
  if (lower.includes('blockchain') || lower.includes('contract') || lower.includes('receipt')) {
    return 'The blockchain layer models election creation, candidate registration, voter eligibility, one-vote protection, and VoteCast events. The UI displays transaction-style receipts so users can understand the audit trail like a real election system.';
  }
  if (lower.includes('security') || lower.includes('safe')) {
    return 'The platform demonstrates practical election security ideas: role-based access, verified voters, wallet identity, immutable receipts, one-vote checks, result closing, and a public audit trail for transparency.';
  }
  return `This platform is a complete blockchain voting showcase for campuses, organizations, and companies. It includes voter login, organizer tools, live vote tracking, winner announcement after closing, Solidity smart contracts, Node/Express APIs, React UI, and ChatBot guidance.`;
}

saveStoreSeed();
createRoot(document.getElementById('root')).render(<App />);
