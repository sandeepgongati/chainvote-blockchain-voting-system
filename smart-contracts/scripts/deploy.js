import { ethers } from 'hardhat';

async function main() {
  const ChainVote = await ethers.getContractFactory('ChainVote');
  const chainVote = await ChainVote.deploy();
  await chainVote.waitForDeployment();

  const address = await chainVote.getAddress();
  console.log(`ChainVote deployed to ${address}`);

  const now = Math.floor(Date.now() / 1000);
  const tx = await chainVote.createElection(
    'City Council Digital Ballot 2026',
    'ipfs://demo-election-metadata',
    now - 60,
    now + 7 * 24 * 60 * 60,
  );
  await tx.wait();

  await (await chainVote.addCandidate(1, 'Maya Patel', 'Civic Forward', 'ipfs://maya-patel')).wait();
  await (await chainVote.addCandidate(1, 'Jordan Ellis', 'Green District', 'ipfs://jordan-ellis')).wait();
  await (await chainVote.openElection(1)).wait();

  console.log('Seed election created and opened');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
