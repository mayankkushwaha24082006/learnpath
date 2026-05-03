# LearnPath — Adaptive Learning Platform v3.0
## Now powered by MongoDB (no MySQL needed!)

## File Structure

```
LearnPath/
├── index.html     ← 3D dynamic frontend
├── server.js      ← Express + MongoDB API
├── seed.js        ← Seeds all courses, assessments & questions
├── package.json   ← Dependencies
└── README.md      ← This file
```

---

## Setup (4 simple steps)

### 1. Install MongoDB on Mac

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

Verify it's running:
```bash
mongosh
```
You should see a `>` prompt. Type `exit` to leave.

---

### 2. Install Node dependencies

```bash
npm install
```

---

### 3. Seed the database

```bash
npm run seed
# or: node seed.js
```

This creates the `adaptive_learning` database with:
- 15 courses (Basic / Intermediate / Advanced)
- 15 assessments (one per course)
- 25 questions (5 fully seeded assessments)
- All MongoDB indexes

---

### 4. Start the server

```bash
node server.js
# or for auto-restart during development:
npm run dev
```

Open **http://localhost:3001** in your browser 🎉

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/courses` | All courses with avg scores |
| GET | `/api/students` | All student profiles |
| GET | `/api/students/:id` | Single student + history |
| POST | `/api/students` | Register new student |
| POST | `/api/login` | Login |
| GET | `/api/leaderboard` | Top 10 by XP |
| GET | `/api/assessments` | All assessments |
| GET | `/api/questions/:id` | Questions for an assessment |
| POST | `/api/results` | Submit quiz result |
| GET | `/api/recommendations/:id` | Personalized course recs |
| GET | `/api/progress` | Admin analytics |

---

## Environment Variables (optional)

Create a `.env` file and install dotenv (`npm i dotenv`):

```
MONGO_URI=mongodb://127.0.0.1:27017
DB_NAME=adaptive_learning
PORT=3001
```

Then add `require('dotenv').config()` to the top of `server.js`.

---

## Common Issues

**`mongod` not running**
```bash
brew services start mongodb-community
```

**Port 3001 in use**
```bash
kill $(lsof -t -i:3001)
```

**Re-seed from scratch**
```bash
node seed.js
```
(safe to run multiple times — it clears and re-creates all data)