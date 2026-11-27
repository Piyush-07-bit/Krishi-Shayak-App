# Krishi Sahayak — AI-Based Farmer Query Support & Advisory System

**Krishi Sahayak** is a voice-first, multilingual agricultural advisory web platform designed for Indian farmers. It brings together an AI chatbot, plant disease analysis, 5-day weather advisories, mandi market prices, government scheme eligibility matching, a personal farm diary, a farmer community forum & chat room, and an expert continuous-learning loop.

## Key Modules & Application Pages

1. **Home (`/`)** — Quick voice/text ask bar, core module cards, and pipeline overview.
2. **Authentication (`/login`, `/register`, `/forgot-password`)** — Farmer & Extension Officer login, registration with farm context (district, state, crops, season, landholding), and password reset. Includes 1-click Demo Farmer and Demo Extension Officer login.
3. **Farmer Dashboard (`/dashboard`)** — Personalized active context (location, crop, season), today's agromet alert, mandi snapshot, recent queries, and farm diary summary.
4. **24x7 AI Chatbot (`/chat`)** — Text & browser Speech-to-Text voice queries, Text-to-Speech Read Aloud, 8-step query pipeline (language detection, intent & keywords, context layer, ICAR/KAU retrieval, tailored bilingual response), clickable source citations, and feedback ratings.
5. **Plant Disease Analysis (`/disease`)** — Upload or capture a crop leaf photo (or test sample presets) to view disease diagnosis, confidence, severity, organic & chemical treatments, prevention steps, and scan history.
6. **Weather Forecast (`/weather`)** — 5-day forecast (Open-Meteo live / WeatherAPI / regional fallback) with spray suitability and crop-aware advice.
7. **Mandi Market Prices (`/market`)** — Filterable crop prices (min, max, modal ₹/Quintal), MSP comparison, and trend indicators.
8. **Government Schemes (`/schemes`)** — Searchable central schemes (PM-KISAN, PMFBY, KCC, Soil Health Card, PMKSY, PKVY, PM-KUSUM) with landholding eligibility check and required documents.
9. **Farm Diary & My Queries (`/diary`)** — Log sowing, irrigation, fertilizer, pesticide, cost, and yield records alongside past AI queries.
10. **Community Forum & Chat Room (`/community`)** — Q&A forum with verified expert replies + real-time chat room with voice note recording and 1-click Hindi translation.
11. **Expert Learning Loop (`/learning-loop`)** — Low-rated AI answers enter an Extension Officer review queue; approved corrections are promoted to the Verified Knowledge Base.
12. **Settings (`/settings`)** — Update farm profile context, language (`EN` / `हिंदी`), Low-Bandwidth (`2G/3G`) mode, and inspect backend integrations.

## Running Locally

```bash
npm install
npm run dev
```

- Frontend (Vite + React + Tailwind CSS): `http://localhost:5173`
- Backend API (Node.js + Express): `http://localhost:5000`

### Optional Environment Variables (`.env`)
Copy `.env.example` to `.env` if you want to connect external providers (`GEMINI_API_KEY`, `OLLAMA_URL`, `N8N_WEBHOOK_URL`, `WEATHER_API_KEY`, `DATA_GOV_API_KEY`). Without keys, all modules work out-of-the-box using the built-in ICAR/KAU RAG engine and free Open-Meteo / regional datasets.
