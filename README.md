# ⚡ DevTrackr — AI Developer Productivity Dashboard

An AI-powered MERN stack web application that connects to GitHub and generates intelligent productivity insights, commit analytics, and sprint health summaries.

---

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js v18+** — [Download here](https://nodejs.org/)
- **MongoDB** — Running locally on port 27017 ([Install guide](https://www.mongodb.com/docs/manual/installation/))
- **GitHub Account** — With a Personal Access Token (classic) with `repo` scope
- **OpenAI API Key** — [Get one here](https://platform.openai.com/api-keys)

---

## 🚀 Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

```bash
# Copy the example env file
cd backend
copy .env.example .env
```

Then open `backend/.env` and fill in your values:

```env
MONGO_URI=mongodb://localhost:27017/devtrackr
JWT_SECRET=your_super_secret_jwt_key_here
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=5000
```

### 3. Run the Application

Open **two terminal windows**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App opens on http://localhost:5173
```

---

## 📖 Usage Flow

1. **Register / Login** — Create an account or sign in at `http://localhost:5173`

2. **Connect GitHub** — Go to "Connect GitHub" page:
   - Enter your GitHub username
   - Paste your Personal Access Token ([Get one here](https://github.com/settings/tokens))
   - Click "Connect GitHub"

3. **Analyze a Repository** — On the same page:
   - Enter a repository owner (e.g., `facebook`)
   - Enter the repository name (e.g., `react`)
   - Click "Fetch & Analyze"

4. **View Dashboard** — See your analytics:
   - Commit activity bar chart (last 12 weeks)
   - Pull request status donut chart
   - Open issues count with health indicator
   - AI-powered productivity analysis

5. **Generate AI Summary** — Click the **"Generate AI Summary"** button on the dashboard to get GPT-powered insights about your repo's health.

6. **Export Reports** — Go to "Reports" page to see all analyzed repos and download PDF summaries.

---

## 📂 Project Structure

```
devtrackr/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Login, register, getMe
│   │   ├── githubController.js   # Connect GitHub, analyze repo
│   │   └── aiController.js       # Generate AI summary
│   ├── middleware/authMiddleware.js  # JWT verification
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── RepoInsight.js        # Repo analytics schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── githubRoutes.js
│   │   └── aiRoutes.js
│   ├── utils/
│   │   ├── githubHelper.js       # GitHub API calls
│   │   └── aiHelper.js           # OpenAI API calls
│   ├── server.js                 # Express app entry point
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/axios.js           # Axios with auth interceptor
    │   ├── components/            # Reusable UI components
    │   ├── context/AuthContext.jsx
    │   ├── pages/                 # Full page views
    │   ├── App.jsx                # Routes
    │   └── main.jsx               # Entry point
    └── index.html
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| APIs | GitHub REST API v3, OpenAI GPT-3.5 |
| HTTP Client | Axios |

---

## 🔒 Security Notes

- Never commit your `.env` file — it's gitignored
- GitHub tokens are stored in MongoDB — use tokens with minimum required scopes
- JWT tokens expire after 7 days

---

*Built with ❤️ using the MERN stack*
