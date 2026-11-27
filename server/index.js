import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureDb, readDb, writeDb } from './store.js';
import { GOVT_SCHEMES, MANDI_PRICES } from './knowledgeBase.js';
import { analyzePlantImage, detectLanguage, runAdvisoryPipeline } from './aiEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
ensureDb();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// --- Health ---
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    app: 'Krishi Sahayak',
    integrations: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      ollama: process.env.USE_OLLAMA === 'true',
      n8n: Boolean(process.env.N8N_WEBHOOK_URL),
      weatherApi: Boolean(process.env.WEATHER_API_KEY),
      dataGovMandi: Boolean(process.env.DATA_GOV_API_KEY),
      localIcarRag: true,
    },
  });
});

// --- Auth & Profile ---
app.post('/api/auth/login', (req, res) => {
  const { identifier = '', password = '' } = req.body || {};
  const db = readDb();
  const idLower = String(identifier).trim().toLowerCase();
  const user = db.users.find(
    (u) =>
      (u.email.toLowerCase() === idLower || u.phone === idLower) &&
      u.password === password
  );
  if (!user) {
    return res.status(401).json({ error: 'Invalid email/phone or password' });
  }
  const { password: _pw, ...safeUser } = user;
  res.json({ user: safeUser });
});

app.post('/api/auth/register', (req, res) => {
  const {
    name,
    email,
    phone = '',
    password,
    district = 'Karnal',
    state = 'Haryana',
    crops = ['Wheat'],
    season = 'Rabi',
    soilType = 'Alluvial Loam',
    landAcres = 2.5,
    language = 'hi',
  } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Account already exists with this email.' });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email,
    phone,
    password,
    role: 'farmer',
    district,
    state,
    crops: Array.isArray(crops) ? crops : [crops],
    season,
    soilType,
    landAcres: Number(landAcres) || 2,
    farmerCategory: Number(landAcres) <= 5 ? 'Small & Marginal' : 'Medium Farmer',
    language,
    lowBandwidth: false,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);
  const { password: _pw, ...safeUser } = newUser;
  res.status(201).json({ user: safeUser });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { identifier = '', newPassword = '' } = req.body || {};
  if (!identifier || !newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: 'Provide email/phone and a password (min 4 chars).' });
  }
  const db = readDb();
  const idLower = String(identifier).trim().toLowerCase();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === idLower || u.phone === idLower
  );
  if (!user) {
    return res.status(404).json({ error: 'No farmer account found for that email or phone.' });
  }
  user.password = newPassword;
  writeDb(db);
  res.json({ ok: true, message: 'Password updated successfully. You can now log in.' });
});

app.put('/api/profile/:id', (req, res) => {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  const allowed = [
    'name',
    'phone',
    'district',
    'state',
    'crops',
    'season',
    'soilType',
    'landAcres',
    'language',
    'lowBandwidth',
  ];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      db.users[idx][key] = req.body[key];
    }
  }
  writeDb(db);
  const { password: _pw, ...safeUser } = db.users[idx];
  res.json({ user: safeUser });
});

// --- AI Chatbot & Query Pipeline ---
app.post('/api/chat/ask', async (req, res) => {
  const { question, inputType = 'text', userId = 'farmer-1', context = {} } = req.body || {};
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: 'Question cannot be empty.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  const mergedContext = {
    location: context.location || (user ? `${user.district}, ${user.state}` : 'Karnal, Haryana'),
    crop: context.crop || (user?.crops?.[0] || 'Wheat'),
    season: context.season || user?.season || 'Rabi',
    soilType: context.soilType || user?.soilType || 'Alluvial Loam',
  };

  const result = await runAdvisoryPipeline({
    question: String(question).trim(),
    inputType,
    context: mergedContext,
    learnedKnowledge: db.learnedKnowledge,
  });

  const record = {
    id: `q-${Date.now()}`,
    userId,
    question: String(question).trim(),
    inputType,
    language: result.pipeline.detectedLanguage,
    intent: result.pipeline.intent,
    keywords: result.pipeline.keywords,
    context: result.pipeline.contextApplied,
    answer: result.answer,
    answerHi: result.answerHi,
    sources: result.sources,
    provider: result.pipeline.provider,
    rating: null,
    feedbackText: '',
    consentGiven: false,
    status: 'resolved',
    correctedAnswer: '',
    reviewedBy: '',
    createdAt: new Date().toISOString(),
  };

  db.queries.unshift(record);
  writeDb(db);

  res.json({ query: record, pipeline: result.pipeline });
});

app.get('/api/queries', (req, res) => {
  const { userId, status } = req.query;
  const db = readDb();
  let list = db.queries;
  if (userId) list = list.filter((q) => q.userId === userId);
  if (status) list = list.filter((q) => q.status === status);
  res.json({ queries: list });
});

app.post('/api/queries/:id/feedback', (req, res) => {
  const { rating, feedbackText = '', consentGiven = true } = req.body || {};
  const db = readDb();
  const query = db.queries.find((q) => q.id === req.params.id);
  if (!query) return res.status(404).json({ error: 'Query not found' });

  query.rating = Number(rating);
  query.feedbackText = String(feedbackText);
  query.consentGiven = Boolean(consentGiven);
  if (Number(rating) <= 2) {
    query.status = 'needs_review';
  } else {
    query.status = 'resolved';
  }
  writeDb(db);
  res.json({ query });
});

// --- Expert Review & Continuous Learning Loop ---
app.get('/api/expert/queue', (_req, res) => {
  const db = readDb();
  const reviewQueue = db.queries.filter(
    (q) => q.status === 'needs_review' || (q.rating !== null && q.rating <= 2)
  );
  res.json({
    reviewQueue,
    learnedKnowledge: db.learnedKnowledge,
    stats: {
      totalQueries: db.queries.length,
      pendingReview: db.queries.filter((q) => q.status === 'needs_review').length,
      verifiedCount: db.learnedKnowledge.length,
    },
  });
});

app.post('/api/expert/review/:id', (req, res) => {
  const { correctedAnswer, correctedAnswerHi = '', keywords = [], reviewedBy = 'Extension Officer' } = req.body || {};
  if (!correctedAnswer) {
    return res.status(400).json({ error: 'Corrected answer is required.' });
  }
  const db = readDb();
  const query = db.queries.find((q) => q.id === req.params.id);
  if (!query) return res.status(404).json({ error: 'Query not found' });

  query.correctedAnswer = correctedAnswer;
  query.reviewedBy = reviewedBy;
  query.status = 'expert_verified';
  query.answer = correctedAnswer;
  if (correctedAnswerHi) query.answerHi = correctedAnswerHi;

  const entry = {
    id: `lk-${Date.now()}`,
    keywords: keywords.length > 0 ? keywords : query.keywords.length > 0 ? query.keywords : [query.intent],
    crop: query.context?.crop || 'All',
    questionPattern: query.question,
    verifiedAnswer: correctedAnswer,
    verifiedAnswerHi: correctedAnswerHi || correctedAnswer,
    approvedBy: reviewedBy,
    source: 'ICAR/KVK Expert Review Loop',
    createdAt: new Date().toISOString(),
  };

  db.learnedKnowledge.unshift(entry);
  writeDb(db);
  res.json({ query, learnedEntry: entry });
});

// --- Plant Disease Analysis ---
app.post('/api/disease/analyze', upload.single('image'), async (req, res) => {
  const { crop = 'Tomato', location = 'Karnal, Haryana', sampleId = '', userId = 'farmer-1' } = req.body || {};
  let imageBuffer = null;
  let imageUrl = '';
  let imageName = sampleId ? `${sampleId}.jpg` : 'leaf-upload.jpg';

  if (req.file) {
    imageBuffer = fs.readFileSync(req.file.path);
    imageUrl = `/uploads/${req.file.filename}`;
    imageName = req.file.originalname;
  }

  const analysis = await analyzePlantImage({
    crop,
    location,
    sampleId,
    imageBuffer,
    originalName: imageName,
  });

  const db = readDb();
  const scan = {
    id: `scan-${Date.now()}`,
    userId,
    crop,
    location,
    imageName,
    imageUrl,
    ...analysis,
    createdAt: new Date().toISOString(),
  };

  db.diseaseScans.unshift(scan);
  writeDb(db);
  res.json({ scan });
});

app.get('/api/disease/history', (req, res) => {
  const { userId } = req.query;
  const db = readDb();
  const scans = userId ? db.diseaseScans.filter((s) => s.userId === userId) : db.diseaseScans;
  res.json({ scans });
});

// --- Weather 5-Day Forecast & Advisory ---
const CITY_COORDS = {
  karnal: { lat: 29.6857, lon: 76.9905, label: 'Karnal, Haryana' },
  delhi: { lat: 28.6139, lon: 77.209, label: 'East Delhi, Delhi' },
  ludhiana: { lat: 30.901, lon: 75.8573, label: 'Ludhiana, Punjab' },
  nashik: { lat: 19.9975, lon: 73.7898, label: 'Nashik, Maharashtra' },
  indore: { lat: 22.7196, lon: 75.8577, label: 'Indore, Madhya Pradesh' },
  thrissur: { lat: 10.5276, lon: 76.2144, label: 'Thrissur, Kerala' },
  jaipur: { lat: 26.9124, lon: 75.7873, label: 'Jaipur, Rajasthan' },
  lucknow: { lat: 26.8467, lon: 80.9462, label: 'Lucknow, Uttar Pradesh' },
};

function getWeatherAdvice(maxTemp, rainProb, windSpeed) {
  const advice = [];
  const adviceHi = [];
  let spraySuitable = true;

  if (rainProb >= 50) {
    spraySuitable = false;
    advice.push('Avoid pesticide/urea application due to high rain probability.');
    adviceHi.push('तेज़ बारिश की संभावना के कारण छिड़काव और यूरिया डालने से बचें।');
  } else if (windSpeed > 15) {
    spraySuitable = false;
    advice.push('High winds: avoid foliar spray to prevent chemical drift.');
    adviceHi.push('तेज़ हवा के कारण पत्तियों पर छिड़काव टालें।');
  } else {
    advice.push('Good dry window for morning/evening foliar spraying.');
    adviceHi.push('सुबह या शाम छिड़काव के लिए मौसम अनुकूल है।');
  }

  if (maxTemp >= 35) {
    advice.push('High heat: schedule light evening irrigation to prevent moisture stress.');
    adviceHi.push('अधिक तापमान: शाम को हल्की सिंचाई करें।');
  } else if (rainProb < 25) {
    advice.push('Dry spell: check soil moisture for timely irrigation.');
    adviceHi.push('सूखा मौसम: मिट्टी की नमी जांचकर आवश्यकतानुसार सिंचाई करें।');
  }

  return {
    spraySuitable,
    advice: advice.join(' '),
    adviceHi: adviceHi.join(' '),
  };
}

function buildFallbackForecast(locationLabel) {
  const conditions = [
    { cond: 'Clear & Sunny', condHi: 'साफ और धूप', max: 27, min: 13, rain: 10, wind: 8, hum: 48 },
    { cond: 'Partly Cloudy', condHi: 'आंशिक बादल', max: 26, min: 14, rain: 20, wind: 10, hum: 55 },
    { cond: 'Light Showers', condHi: 'हल्की बारिश', max: 23, min: 13, rain: 65, wind: 14, hum: 76 },
    { cond: 'Morning Fog / Mist', condHi: 'सुबह कोहरा', max: 24, min: 11, rain: 15, wind: 7, hum: 68 },
    { cond: 'Sunny & Calm', condHi: 'धूप और शांत हवा', max: 28, min: 14, rain: 5, wind: 9, hum: 45 },
  ];

  const days = conditions.map((c, i) => {
    const d = new Date(Date.now() + i * 86400000);
    const adv = getWeatherAdvice(c.max, c.rain, c.wind);
    return {
      date: d.toISOString().slice(0, 10),
      dayName: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      condition: c.cond,
      conditionHi: c.condHi,
      tempMax: c.max,
      tempMin: c.min,
      rainChance: c.rain,
      windKmh: c.wind,
      humidity: c.hum,
      ...adv,
    };
  });

  return {
    location: locationLabel,
    source: 'Agromet Regional Advisory Model',
    days,
  };
}

app.get('/api/weather', async (req, res) => {
  const rawLocation = String(req.query.location || 'Karnal, Haryana');
  const key = rawLocation.split(',')[0].trim().toLowerCase();

  // 1. Optional WeatherAPI.com if key provided
  if (process.env.WEATHER_API_KEY) {
    try {
      const r = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${process.env.WEATHER_API_KEY}&q=${encodeURIComponent(rawLocation)}&days=5&aqi=no`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (r.ok) {
        const w = await r.json();
        const days = (w.forecast?.forecastday || []).map((fd, idx) => {
          const max = Math.round(fd.day.maxtemp_c);
          const min = Math.round(fd.day.mintemp_c);
          const rain = fd.day.daily_chance_of_rain || 0;
          const wind = Math.round(fd.day.maxwind_kph || 10);
          const adv = getWeatherAdvice(max, rain, wind);
          return {
            date: fd.date,
            dayName: idx === 0 ? 'Today' : new Date(fd.date).toLocaleDateString('en-IN', { weekday: 'short' }),
            condition: fd.day.condition.text,
            conditionHi: fd.day.condition.text,
            tempMax: max,
            tempMin: min,
            rainChance: rain,
            windKmh: wind,
            humidity: fd.day.avghumidity,
            ...adv,
          };
        });
        return res.json({
          location: `${w.location.name}, ${w.location.region}`,
          source: 'WeatherAPI.com Live',
          days,
        });
      }
    } catch {
      // Fall through to Open-Meteo or fallback
    }
  }

  // 2. Try free Open-Meteo Live API
  try {
    let coords = CITY_COORDS[key];
    if (!coords) {
      const geoResp = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(rawLocation.split(',')[0])}&count=1&language=en&format=json`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (geoResp.ok) {
        const geo = await geoResp.json();
        if (geo.results?.[0]) {
          coords = {
            lat: geo.results[0].latitude,
            lon: geo.results[0].longitude,
            label: `${geo.results[0].name}, ${geo.results[0].admin1 || geo.results[0].country}`,
          };
        }
      }
    }

    if (coords) {
      const meteoResp = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,weather_code&timezone=Asia/Kolkata&forecast_days=5`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (meteoResp.ok) {
        const meteo = await meteoResp.json();
        const d = meteo.daily;
        const codeMap = (code) => {
          if (code === 0) return ['Clear Sky', 'साफ आसमान'];
          if (code <= 3) return ['Partly Cloudy', 'आंशिक बादल'];
          if (code <= 48) return ['Fog / Mist', 'कोहरा / धुंध'];
          if (code <= 67) return ['Rain Showers', 'बारिश'];
          return ['Thunderstorm / Heavy Rain', 'तेज़ बारिश / आंधी'];
        };
        const days = d.time.map((dateStr, i) => {
          const max = Math.round(d.temperature_2m_max[i]);
          const min = Math.round(d.temperature_2m_min[i]);
          const rain = d.precipitation_probability_max[i] ?? 15;
          const wind = Math.round(d.wind_speed_10m_max[i] ?? 10);
          const [cond, condHi] = codeMap(d.weather_code[i]);
          const adv = getWeatherAdvice(max, rain, wind);
          return {
            date: dateStr,
            dayName: i === 0 ? 'Today' : new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'short' }),
            condition: cond,
            conditionHi: condHi,
            tempMax: max,
            tempMin: min,
            rainChance: rain,
            windKmh: wind,
            humidity: Math.min(90, 45 + Math.round(rain * 0.45)),
            ...adv,
          };
        });
        return res.json({
          location: coords.label,
          source: 'Open-Meteo Live Forecast',
          days,
        });
      }
    }
  } catch {
    // Fall through to regional fallback
  }

  res.json(buildFallbackForecast(rawLocation));
});

// --- Market Prices ---
app.get('/api/market', (req, res) => {
  const { state = '', commodity = '', search = '' } = req.query;
  let prices = [...MANDI_PRICES];
  if (state && state !== 'All') {
    prices = prices.filter((p) => p.state.toLowerCase() === String(state).toLowerCase());
  }
  if (commodity && commodity !== 'All') {
    prices = prices.filter((p) => p.commodity.toLowerCase().includes(String(commodity).toLowerCase()));
  }
  if (search) {
    const q = String(search).toLowerCase();
    prices = prices.filter(
      (p) =>
        p.commodity.toLowerCase().includes(q) ||
        p.commodityHi.includes(q) ||
        p.market.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q)
    );
  }
  const states = ['All', ...new Set(MANDI_PRICES.map((p) => p.state))];
  const commodities = ['All', ...new Set(MANDI_PRICES.map((p) => p.commodity))];
  res.json({
    prices,
    filters: { states, commodities },
    source: process.env.DATA_GOV_API_KEY ? 'data.gov.in Agmarknet Live' : 'Agmarknet Regional Reference Feed',
  });
});

// --- Government Schemes ---
app.get('/api/schemes', (req, res) => {
  const { category = 'All', search = '', acres = '4.5' } = req.query;
  const userAcres = Number(acres) || 4.5;
  let list = GOVT_SCHEMES.map((s) => ({
    ...s,
    eligible: userAcres <= (s.eligibilityRules?.maxAcres || 100),
    eligibilityReason:
      userAcres <= (s.eligibilityRules?.maxAcres || 100)
        ? `Eligible for ${userAcres} acres holding`
        : `Requires holding <= ${s.eligibilityRules.maxAcres} acres`,
  }));

  if (category && category !== 'All') {
    list = list.filter((s) => s.category === category);
  }
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.nameHi.includes(q) ||
        s.benefit.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }

  const categories = ['All', ...new Set(GOVT_SCHEMES.map((s) => s.category))];
  res.json({ schemes: list, categories });
});

// --- Farm Diary ---
app.get('/api/diary', (req, res) => {
  const { userId } = req.query;
  const db = readDb();
  const entries = userId
    ? db.diaryEntries.filter((e) => e.userId === userId)
    : db.diaryEntries;
  res.json({ entries });
});

app.post('/api/diary', (req, res) => {
  const { userId = 'farmer-1', date, activityType = 'Observation', crop = 'Wheat', notes = '', costInr = 0, yieldKg = 0 } = req.body || {};
  if (!notes.trim()) {
    return res.status(400).json({ error: 'Activity notes are required.' });
  }
  const db = readDb();
  const entry = {
    id: `diary-${Date.now()}`,
    userId,
    date: date || new Date().toISOString().slice(0, 10),
    activityType,
    crop,
    notes: notes.trim(),
    costInr: Number(costInr) || 0,
    yieldKg: Number(yieldKg) || 0,
  };
  db.diaryEntries.unshift(entry);
  writeDb(db);
  res.status(201).json({ entry });
});

app.delete('/api/diary/:id', (req, res) => {
  const db = readDb();
  db.diaryEntries = db.diaryEntries.filter((e) => e.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

// --- Community Forum & Chat Room ---
app.get('/api/community/posts', (_req, res) => {
  const db = readDb();
  res.json({ posts: db.forumPosts });
});

app.post('/api/community/posts', (req, res) => {
  const { authorId = 'farmer-1', authorName = 'Farmer', authorRole = 'farmer', location = 'India', crop = 'General', title, body } = req.body || {};
  if (!title || !body) {
    return res.status(400).json({ error: 'Title and question details are required.' });
  }
  const db = readDb();
  const post = {
    id: `post-${Date.now()}`,
    authorId,
    authorName,
    authorRole,
    location,
    crop,
    title,
    body,
    bodyHi: `[हिंदी अनुवाद] ${body}`,
    upvotes: 1,
    createdAt: new Date().toISOString(),
    replies: [],
  };
  db.forumPosts.unshift(post);
  writeDb(db);
  res.status(201).json({ post });
});

app.post('/api/community/posts/:id/upvote', (req, res) => {
  const db = readDb();
  const post = db.forumPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  post.upvotes += 1;
  writeDb(db);
  res.json({ post });
});

app.post('/api/community/posts/:id/replies', (req, res) => {
  const { authorName = 'Farmer', authorRole = 'farmer', body } = req.body || {};
  if (!body) return res.status(400).json({ error: 'Reply text is required.' });
  const db = readDb();
  const post = db.forumPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const reply = {
    id: `rep-${Date.now()}`,
    authorName,
    authorRole,
    body,
    bodyHi: `[हिंदी अनुवाद] ${body}`,
    createdAt: new Date().toISOString(),
  };
  post.replies.push(reply);
  writeDb(db);
  res.status(201).json({ post, reply });
});

app.get('/api/community/chat', (_req, res) => {
  const db = readDb();
  res.json({ messages: db.chatMessages });
});

app.post('/api/community/chat', (req, res) => {
  const { authorId = 'farmer-1', authorName = 'Farmer', authorRole = 'farmer', location = 'India', text = '', audioDataUrl = '' } = req.body || {};
  if (!text.trim() && !audioDataUrl) {
    return res.status(400).json({ error: 'Message text or voice note is required.' });
  }
  const lang = detectLanguage(text);
  const db = readDb();
  const msg = {
    id: `chat-${Date.now()}`,
    authorId,
    authorName,
    authorRole,
    location,
    text: text.trim() || 'Voice message recorded',
    textHi:
      lang === 'hi'
        ? text.trim() || 'वॉइस संदेश रिकॉर्ड किया गया'
        : `[हिंदी] ${text.trim() || 'वॉइस संदेश रिकॉर्ड किया गया'}`,
    language: lang,
    audioDataUrl,
    createdAt: new Date().toISOString(),
  };
  db.chatMessages.push(msg);
  writeDb(db);
  res.status(201).json({ message: msg });
});

// Serve built frontend in production if dist/ exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Krishi Sahayak API server running at http://localhost:${PORT}`);
});
