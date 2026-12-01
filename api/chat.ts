import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleChatQuery, type ChatRequestPayload } from '../server/lib/chatService.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = (req.body || {}) as ChatRequestPayload;
    if (!body.message || !body.message.trim()) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }
    const result = await handleChatQuery(body);
    res.status(200).json(result);
  } catch (err) {
    console.error('Chat handler error:', err);
    res.status(500).json({ error: 'Failed to process query' });
  }
}
