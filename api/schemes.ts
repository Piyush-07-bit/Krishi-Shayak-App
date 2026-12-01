import type { VercelRequest, VercelResponse } from '@vercel/node';
import { searchSchemes } from '../server/lib/schemesData.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  res.status(200).json(searchSchemes(q, category));
}
