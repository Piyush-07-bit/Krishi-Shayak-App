import type { VercelRequest, VercelResponse } from '@vercel/node';
import { analyzePlantDisease, type DiseaseRequestPayload } from '../server/lib/diseaseService.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = (req.body || {}) as DiseaseRequestPayload;
    if (!body.crop || !body.crop.trim()) {
      res.status(400).json({ error: 'Crop name is required' });
      return;
    }
    const result = await analyzePlantDisease(body);
    res.status(200).json(result);
  } catch (err) {
    console.error('Disease handler error:', err);
    res.status(500).json({ error: 'Failed to analyze plant image' });
  }
}
