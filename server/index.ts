import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { handleChatQuery, type ChatRequestPayload } from './lib/chatService.js';
import { getFiveDayWeather } from './lib/weatherService.js';
import { analyzePlantDisease, type DiseaseRequestPayload } from './lib/diseaseService.js';
import { getMarketPrices } from './lib/marketData.js';
import { searchSchemes } from './lib/schemesData.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'krishi-sahayak-local-api',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    weatherConfigured: Boolean(process.env.WEATHER_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const body = (req.body || {}) as ChatRequestPayload;
    if (!body.message || !body.message.trim()) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }
    const result = await handleChatQuery(body);
    res.json(result);
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to process query' });
  }
});

app.get('/api/weather', async (req, res) => {
  try {
    const location = typeof req.query.location === 'string' ? req.query.location : undefined;
    const data = await getFiveDayWeather(location);
    res.json(data);
  } catch (err) {
    console.error('Weather error:', err);
    res.status(500).json({ error: 'Failed to fetch weather' });
  }
});

app.post('/api/disease', async (req, res) => {
  try {
    const body = (req.body || {}) as DiseaseRequestPayload;
    if (!body.crop || !body.crop.trim()) {
      res.status(400).json({ error: 'Crop name is required' });
      return;
    }
    const result = await analyzePlantDisease(body);
    res.json(result);
  } catch (err) {
    console.error('Disease error:', err);
    res.status(500).json({ error: 'Failed to analyze plant image' });
  }
});

app.get('/api/market', async (req, res) => {
  const crop = typeof req.query.crop === 'string' ? req.query.crop : undefined;
  const market = typeof req.query.market === 'string' ? req.query.market : undefined;
  const data = await getMarketPrices(crop, market);
  res.json(data);
});

app.get('/api/schemes', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  res.json(searchSchemes(q, category));
});

app.listen(PORT, () => {
  console.log(`Krishi Sahayak API server running at http://localhost:${PORT}`);
});
