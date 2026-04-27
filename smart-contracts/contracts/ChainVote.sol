// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ChainVote {
    enum ElectionStatus {
        Draft,
        Live,
        Closed
    }

    struct Candidate {
        uint256 id;
        string name;
        string party;
        string manifestoHash;
        uint256 voteCount;
    }

    struct Election {
        uint256 id;
        string title;
        string metadataHash;
        uint256 startTime;
        uint256 endTime;
        ElectionStatus status;
        uint256 candidateCount;
        uint256 totalVotes;
    }

    address public owner;
    uint256 public electionCount;

    mapping(address => bool) public organizers;
    mapping(uint256 => Election) public elections;
    mapping(uint256 => mapping(uint256 => Candidate)) public candidates;
    mapping(uint256 => mapping(address => bool)) public eligibleVoters;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event OrganizerUpdated(address indexed organizer, bool active);
    event ElectionCreated(uint256 indexed electionId, string title, uint256 startTime, uint256 endTime);
    event CandidateAdded(uint256 indexed electionId, uint256 indexed candidateId, string name);
    event VoterRegistered(uint256 indexed electionId, address indexed voter);
    event ElectionStatusChanged(uint256 indexed electionId, ElectionStatus status);
    event VoteCast(uint256 indexed electionId, uint256 indexed candidateId, address indexed voter);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyOrganizer() {
        require(msg.sender == owner || organizers[msg.sender], "Only organizer");
        _;
    }

    constructor() {
        owner = msg.sender;
        organizers[msg.sender] = true;
    }

    function setOrganizer(address organizer, bool active) external onlyOwner {
        organizers[organizer] = active;
        emit OrganizerUpdated(organizer, active);
    }

    function createElection(
        string calldata title,
        string calldata metadataHash,
        uint256 startTime,
        uint256 endTime
    ) external onlyOrganizer returns (uint256) {
        require(bytes(title).length > 0, "Missing title");
        require(endTime > startTime, "Invalid window");

        electionCount += 1;
        elections[electionCount] = Election({
            id: electionCount,
            title: title,
            metadataHash: metadataHash,
            startTime: startTime,
            endTime: endTime,
            status: ElectionStatus.Draft,
            candidateCount: 0,
            totalVotes: 0
        });

        emit ElectionCreated(electionCount, title, startTime, endTime);
        return electionCount;
    }

    function addCandidate(
        uint256 electionId,
        string calldata name,
        string calldata party,
        string calldata manifestoHash
    ) external onlyOrganizer {
        Election storage election = elections[electionId];
        require(election.id != 0, "Election not found");
        require(election.status == ElectionStatus.Draft, "Election locked");

        election.candidateCount += 1;
        candidates[electionId][election.candidateCount] = Candidate({
            id: election.candidateCount,
            name: name,
            party: party,
            manifestoHash: manifestoHash,
            voteCount: 0
        });

        emit CandidateAdded(electionId, election.candidateCount, name);
    }

    function registerVoters(uint256 electionId, address[] calldata voters) external onlyOrganizer {
        require(elections[electionId].id != 0, "Election not found");
        for (uint256 index = 0; index < voters.length; index += 1) {
            eligibleVoters[electionId][voters[index]] = true;
            emit VoterRegistered(electionId, voters[index]);
        }
    }

    function openElection(uint256 electionId) external onlyOrganizer {
        Election storage election = elections[electionId];
        require(election.candidateCount >= 2, "Need candidates");
        election.status = ElectionStatus.Live;
        emit ElectionStatusChanged(electionId, ElectionStatus.Live);
    }

    function closeElection(uint256 electionId) external onlyOrganizer {
        elections[electionId].status = ElectionStatus.Closed;
        emit ElectionStatusChanged(electionId, ElectionStatus.Closed);
    }

    function vote(uint256 electionId, uint256 candidateId) external {
        Election storage election = elections[electionId];
        require(election.status == ElectionStatus.Live, "Election not live");
        require(block.timestamp >= election.startTime && block.timestamp <= election.endTime, "Outside voting window");
        require(eligibleVoters[electionId][msg.sender], "Voter not eligible");
        require(!hasVoted[electionId][msg.sender], "Already voted");
        require(candidateId > 0 && candidateId <= election.candidateCount, "Invalid candidate");

        hasVoted[electionId][msg.sender] = true;
        candidates[electionId][candidateId].voteCount += 1;
        election.totalVotes += 1;

        emit VoteCast(electionId, candidateId, msg.sender);
    }

    function getCandidate(uint256 electionId, uint256 candidateId) external view returns (Candidate memory) {
        return candidates[electionId][candidateId];
    }
}
