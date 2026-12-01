# Krishi Sahayak — AI-Based Farmer Query Support and Advisory System

A full-stack web application built with **React, TypeScript, Vite, Tailwind CSS**, and a **Node.js back-end** (running both locally via Express and on **Vercel** via Serverless Functions).

## Modules Included
1. **Authentication & User Profile** — Registration, login, password reset, and farmer context preferences (location, main crop, season, preferred language, query storage consent). Supports Firebase Auth or zero-config local session mode.
2. **AI Chatbot** — Text and voice queries with intent/language detection, cosine-similarity retrieval from curated ICAR & KAU guidelines, Gemini API / Ollama integration, clearly marked offline fallback, source links, and farmer rating feedback.
3. **Voice Input & Spoken Output** — Browser-native Web Speech API (`SpeechRecognition` & `speechSynthesis`) for Hindi and English.
4. **Plant Disease Analysis** — Client-side image compression for low-bandwidth networks, Gemini Vision integration (when `GEMINI_API_KEY` is set), or simulated prototype diagnosis with confidence score, organic/chemical options, and prevention tips.
5. **Five-Day Weather Forecast** — WeatherAPI integration with 15-minute caching and farming spray/irrigation advisory (plus illustrative fallback when unconfigured).
6. **Market Prices & Government Schemes** — Filterable mandi crop prices (with `DATA_GOV_API_KEY` hook) and searchable government schemes (PM-KISAN, PMFBY, KCC, Soil Health Card, e-NAM, PMKSY).
7. **Farm Diary & My Queries** — Private activity log (sowing, irrigation, spraying, harvest) and query history.
8. **Community Forum & Chat Room** — Q&A discussions and group chat with voice notes (`MediaRecorder`) and Hindi translation toggle.

## Run Locally
```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY, WEATHER_API_KEY, Firebase/Supabase keys
npm run dev
```
- Frontend runs at `http://localhost:5173`
- Local Node.js API runs at `http://localhost:3001` (proxied automatically via `/api/*`)

## Deploy to Vercel
1. Push this directory to GitHub or run `vercel` from the project root.
2. Vercel automatically detects `vercel.json`, builds the Vite frontend to `dist/`, and deploys `api/*.ts` as Serverless Functions.
3. Add optional environment variables (`GEMINI_API_KEY`, `WEATHER_API_KEY`, `VITE_FIREBASE_*`, `VITE_SUPABASE_*`) in Vercel Project Settings -> Environment Variables.
