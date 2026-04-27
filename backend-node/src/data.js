import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

const password = bcrypt.hashSync('Voter@123', 10);
const officerPassword = bcrypt.hashSync('Officer@123', 10);
const adminPassword = bcrypt.hashSync('Admin@123', 10);

export const db = {
  users: [
    {
      id: 'u-admin',
      name: 'SandeepGongati',
      email: 'admin@chainvote.dev',
      passwordHash: adminPassword,
      role: 'admin',
      wallet: '0xA1B2C3D4E5F60000000000000000000000009F40',
      verified: true,
    },
    {
      id: 'u-officer',
      name: 'Election Officer',
      email: 'officer@chainvote.dev',
      passwordHash: officerPassword,
      role: 'organizer',
      wallet: '0x7B84000000000000000000000000000000001CE2',
      verified: true,
    },
    {
      id: 'u-voter',
      name: 'Verified Voter',
      email: 'voter@chainvote.dev',
      passwordHash: password,
      role: 'voter',
      wallet: '0x91ED00000000000000000000000000000000A044',
      verified: true,
    },
  ],
  elections: [
    {
      id: 'el-2026',
      title: 'United States Presidential Election 2028',
      organizerId: 'u-officer',
      category: 'Presidential',
      status: 'live',
      startDate: '2026-04-27',
      endDate: '2026-05-02',
      contractAddress: '0x8F2c2e4dBa3aB66fB9108e7A4C8dF7e29C872F01',
      registeredVoters: 14820,
      candidates: [
        { id: 'c1', name: 'Avery Johnson', party: 'Democratic Alliance', manifesto: 'Digital public services, affordable education, and secure election infrastructure.', votes: 542918 },
        { id: 'c2', name: 'Morgan Reynolds', party: 'Republic Forward', manifesto: 'Economic growth, border security modernization, and transparent federal budgets.', votes: 516732 },
        { id: 'c3', name: 'Taylor Brooks', party: 'Independent Unity', manifesto: 'Anti-corruption reforms, civic technology, and nonpartisan public accountability.', votes: 198044 },
      ],
      audit: ['Election contract deployed', 'Voter registry committed', 'Ballot window opened'],
    },
  ],
  receipts: [],
};

export function sanitizeUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export function createReceipt({ voter, election, candidate }) {
  return {
    id: uuid(),
    voter,
    election,
    candidate,
    tx: `0x${uuid().replaceAll('-', '')}${uuid().replaceAll('-', '')}`,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };
}
