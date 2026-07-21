# 🤖 SmartSupport — AI-Powered Customer Support Platform

> An intelligent, multi-feature customer support triage system powered by **Google Gemini 2.0 Flash**, featuring real-time fraud risk detection, sentiment analysis, 2FA email OTP authentication, and a full admin dashboard.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-NeonDB-blue?logo=postgresql)](https://neon.tech)
[![Gemini AI](https://img.shields.io/badge/Gemini-2.0%20Flash-purple?logo=google)](https://ai.google.dev)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🤖 **AI Ticket Triage** | Gemini 2.0 Flash auto-categorizes, prioritizes, and responds to tickets |
| 🛡️ **Fraud Risk Engine** | Real-time 3-level fraud detection (Low/Medium/High) with reason analysis |
| 😊 **Sentiment Analysis** | Automatic detection of Frustrated / Satisfied / Neutral customers |
| 🔐 **2FA OTP Login** | 6-digit email OTP sent via Gmail SMTP for every login |
| 📧 **Real Email Delivery** | Ticket notifications, password resets, OTP codes via Gmail |
| 🔑 **Google OAuth** | One-click Google Sign-In with JWT session management |
| 📊 **Admin Dashboard** | AI analytics, charts, ticket ledger with search & filters |
| 📚 **RAG Knowledge Base** | AI answers grounded in your store's return/shipping policies |
| 👥 **RBAC** | Role-based access control (ADMIN / AGENT / CUSTOMER) |
| 🔄 **Password Reset** | Secure token-based password reset via email |

---

## 🏗️ Tech Stack

### Backend
- **Node.js** + **Express.js**
- **PostgreSQL** (NeonDB serverless)
- **Google Gemini 2.0 Flash** (AI core)
- **Nodemailer** + Gmail SMTP (emails)
- **JWT** (authentication)
- **bcryptjs** (password hashing)

### Frontend
- **React 18** + **Vite**
- **Tailwind CSS** (custom dark-mode design)
- **Lucide React** (icons)
- **React Router v6**
- **Axios** + **React Hot Toast**

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [NeonDB](https://neon.tech) PostgreSQL database
- A [Google AI Studio](https://aistudio.google.com) API Key (Gemini)
- A Gmail account with [App Password](https://support.google.com/accounts/answer/185833) enabled
- A [Google Cloud](https://console.cloud.google.com) OAuth 2.0 Client ID

### 1. Clone the Repository
```bash
git clone https://github.com/JatinKalda/SmartSupportAgent.git
cd SmartSupportAgent
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in your real values in .env
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Fill in your real values in .env
npm run dev
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | NeonDB PostgreSQL connection string |
| `JWT_SECRET` | Random 64-char secret for JWT signing |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `GEMINI_API_KEY` | Google AI Studio API key |
| `PORT` | Server port (default `8080`) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `GMAIL_USER` | Gmail address for sending emails |
| `GMAIL_PASS` | Gmail App Password (not your real password) |
| `RESEND_API_KEY` | Resend API key (fallback email) |
| `FRONTEND_URL` | Frontend URL for CORS (e.g. `http://localhost:5173`) |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API URL (e.g. `http://localhost:8080`) |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID (same as backend) |
| `VITE_DEMO_MODE` | Set `true` to disable real API calls |

> ⚠️ **Never commit `.env` files.** All real secrets are excluded by `.gitignore`.

---

## 🛡️ Fraud Detection Engine

SmartSupport uses a **dual-layer fraud detection system**:

1. **AI Layer (Gemini)**: Analyzes intent, tone, and language patterns to assign a risk score.
2. **Keyword Fallback Layer**: Regex-based safety net for critical threat keywords (e.g. `sue`, `police`, `bad review`).

| Risk Level | Badge | Example Behavior |
|---|---|---|
| 🟢 Low | `Low Risk` | Normal shipping/return inquiry |
| 🟡 Medium | `Medium Risk` | Unusual refund request without context |
| 🔴 High | `High Risk` | Threatening language, extortion, fake damage claims |

---

## 📁 Project Structure

```
SmartSupportAgent/
├── backend/
│   ├── src/
│   │   ├── config/          # DB init & migrations
│   │   ├── middleware/       # JWT auth middleware
│   │   ├── routes/           # auth, tickets, users
│   │   └── services/         # Gemini AI, email (Gmail SMTP)
│   ├── .env.example          # ← copy to .env and fill in
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # TicketTable, charts, UI components
│   │   ├── pages/            # Dashboard, AllTickets, TicketDetails, Login
│   │   └── services/         # API client, auth helpers
│   ├── .env.example          # ← copy to .env and fill in
│   └── package.json
├── .gitignore                # Blocks all .env files globally
└── README.md
```

---

## 📸 Screenshots

### 🖥️ Admin Dashboard — AI Analytics
Real-time charts showing ticket volume, sentiment trends, fraud risk distribution, and category breakdown.

### 🎫 Ticket Ledger — Fraud Badges
Every ticket displays Priority, Sentiment, and Fraud Risk badges at a glance.

### 🛡️ Ticket Details — AI Fraud Assessment Banner
Full AI reasoning displayed on the ticket detail page for auditor review.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

---

## 📄 License

[MIT](LICENSE)

---

> Built with ❤️ by **Jatin Kalda** — Powered by Google Gemini 2.0 Flash AI
