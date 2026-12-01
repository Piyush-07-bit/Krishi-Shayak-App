import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getMarketPrices } from '../server/lib/marketData.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const crop = typeof req.query.crop === 'string' ? req.query.crop : undefined;
  const market = typeof req.query.market === 'string' ? req.query.market : undefined;
  const data = await getMarketPrices(crop, market);
  res.status(200).json(data);
}
