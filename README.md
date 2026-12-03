# PrepCampus — College Placement Preparation Platform (MERN Stack)

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application built to help college students systematically prepare for campus placements and help Placement Cell coordinators manage recruitment drives.

## Live Deployment (Render)

- **App URL:** https://prepcampus-mern.onrender.com
- **API Health Check:** https://prepcampus-mern.onrender.com/api/health
- **1-Click Render Blueprint:** [render.yaml](./render.yaml)

## Key Features

- **JWT Authentication & Role-Based Access**: Student and Placement Cell Coordinator (`admin`) roles with hashed passwords (`bcryptjs`) and protected API routes.
- **Placement Readiness Dashboard**: Weighted readiness score combining DSA completion, mock test accuracy, and HR prep progress, plus topic-wise mastery bars and upcoming campus drives.
- **DSA Practice Sheet**: 20+ curated placement coding problems tagged by topic, difficulty, and hiring companies, with status tracking (`Todo`, `Attempted`, `Solved`), bookmarks, hints, optimal approaches, and persistent personal notes.
- **Timed Aptitude & Core CS Mock Tests**: Interactive exam interface with countdown timer, question navigator, server-side grading, detailed solution explanations, and persistent attempt history.
- **Campus Drives & Eligibility Portal**: Automatic eligibility evaluation against student CGPA and branch, hiring round breakdowns, preparation tips, and application stage tracking (`Interested` → `Selected`).
- **Interview Experiences Hub**: Peer-shared campus interview reviews with verdict filters, upvotes, and Q&A comments.
- **HR & STAR Prep Workspace**: Structured behavioral prompts where students draft and save answers.
- **Placement Cell Admin Panel**: Coordinator-only view to publish new campus drives, add DSA problems, and track platform metrics.

## Project Structure

```text
placement-prep-platform/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios client with JWT interceptor
│   │   ├── components/      # Layout & navigation shell
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Dashboard, DSA, MockTests, Drives, Experiences, HR, Profile, Admin
│   │   └── styles/          # Global responsive CSS design system
│   └── vite.config.js       # /api proxy to Express server
├── server/                  # Node.js + Express + Mongoose backend
│   ├── src/
│   │   ├── config/          # MongoDB connection (with optional in-memory dev fallback)
│   │   ├── middleware/      # JWT auth & admin guard
│   │   ├── models/          # User, Problem, MockTest, TestAttempt, Company, InterviewExperience
│   │   ├── routes/          # REST API endpoints
│   │   ├── seed/            # Database seed script
│   │   ├── app.js
│   │   └── server.js
│   └── tests/               # Supertest + node:test API integration suite
└── package.json
```

## Quick Start

1. **Install dependencies**
   ```bash
   npm run install:all
   ```
2. **Configure environment (`server/.env`)**
   - Set `MONGO_URI` to your local MongoDB or MongoDB Atlas connection string (default: `mongodb://127.0.0.1:27017/prepcampus`).
   - If local MongoDB is not running, `ALLOW_MEMORY_DB_FALLBACK=true` automatically starts an in-memory MongoDB instance and seeds demo data for effortless testing.
3. **Seed database manually (optional; auto-seeds when empty)**
   ```bash
   npm run seed
   ```
4. **Run Backend & Frontend (in two terminals)**
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`

## Demo Credentials

- **Student**: `student@prepcampus.edu` / `password123`
- **Placement Coordinator (Admin)**: `admin@prepcampus.edu` / `password123`

## Running Tests & Production Build

```bash
npm test --prefix server
npm run build:client
```
