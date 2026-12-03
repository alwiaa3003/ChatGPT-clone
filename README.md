# ChatGPT Clone

**Live demo:** https://chatgpt-clone-gamma-nine.vercel.app

A chat app with saved conversations, powered by Google Gemini.

- Sign up and log in with email and password (optional Google sign-in through Firebase)
- Conversations are saved as threads you can reopen or delete
- Voice input and read-aloud replies in the browser

## Stack

- **Frontend** (`frontend/`): React, Vite, React Router
- **Backend** (`backend/`): Node.js, Express, MongoDB with Mongoose, JWT auth, Gemini API

## Run locally

```bash
cd backend && cp .env.example .env   # fill in MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npm install && npm run dev            # http://localhost:8080

cd frontend && cp .env.example .env
npm install && npm run dev            # http://localhost:5173
```
