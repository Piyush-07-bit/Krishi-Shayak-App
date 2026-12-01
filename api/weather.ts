import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getFiveDayWeather } from '../server/lib/weatherService.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const location = typeof req.query.location === 'string' ? req.query.location : undefined;
    const data = await getFiveDayWeather(location);
    res.status(200).json(data);
  } catch (err) {
    console.error('Weather handler error:', err);
    res.status(500).json({ error: 'Failed to fetch weather' });
  }
}
