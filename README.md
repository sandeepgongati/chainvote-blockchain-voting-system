# Blockchain-Based Online Voting System

ChainVote is a full-stack blockchain-based voting application designed to provide a secure, transparent, and tamper-proof digital election experience. It combines a modern React frontend with a Node.js/Express backend and Ethereum smart contracts to ensure that every vote is recorded immutably.

The system also includes an integrated AI-powered assistant that helps users understand voting workflows, election details, and system features in a simple and interactive way.

Overview

ChainVote supports different user roles such as Admin, Organizer, and Voter, each with specific permissions. Organizers can create and manage elections, while voters can securely cast their votes.

The application ensures that each voter can vote only once per election, and all votes are recorded on the blockchain, making them transparent and impossible to modify.

A dynamic dashboard provides real-time insights into elections, including candidate details, participation metrics, and audit trails.

Key Features
Secure login and registration with role-based access (Admin, Organizer, Voter)
Blockchain-based voting with one-vote-per-user enforcement
Smart contract implementation for election creation, voting, and result tracking
Real-time React dashboard with elections, candidates, and analytics
Immutable vote records stored on the Ethereum blockchain
Node.js/Express backend with JWT authentication and secure APIs
Integrated AI chatbot for assisting users with voting and system queries
Fallback demo mode to showcase UI without a running backend
Technologies Used and How They Work Together

ChainVote is built using a layered architecture where each technology plays a specific role:

React (Frontend):
Provides the user interface for login, dashboards, voting, and election management. It dynamically updates data and interacts with backend APIs.
Node.js & Express (Backend):
Handles authentication, user roles, election management, and communication between the frontend and blockchain.
JWT & bcrypt:
Secure user authentication and password encryption to protect user data.
Solidity & Ethereum (Blockchain):
Smart contracts manage elections, verify voter eligibility, enforce voting rules, and store votes immutably.
Ganache & Hardhat:
Used for local blockchain development, testing, and deploying smart contracts.
AI Chatbot (OpenAI Integration):
Provides an in-app assistant that helps users understand voting processes, election status, and system features.
If an API key is available, it uses OpenAI for intelligent responses. Otherwise, it falls back to a local assistant that delivers predefined, context-aware answers.
How the system works

When a user logs in, the backend authenticates them using JWT and assigns access based on their role.

Organizers can create elections, define candidates, and control voting status. When a voter casts a vote, the request is validated by the backend and then recorded through the smart contract on the blockchain. This ensures that the vote is secure, transparent, and cannot be altered.

The frontend continuously fetches and displays updated election data, including participation and results. At the same time, the AI chatbot assists users by answering questions about voting, system usage, and election processes, making the platform easier to understand and use.
