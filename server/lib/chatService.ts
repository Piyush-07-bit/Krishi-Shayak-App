import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  detectIntent,
  detectLanguage,
  retrieveKnowledge,
  type QueryIntent,
} from './knowledge.js';

export interface ChatRequestPayload {
  message: string;
  language?: 'en' | 'hi';
  context?: {
    location?: string;
    mainCrop?: string;
    season?: string;
    weatherSummary?: string;
  };
}

export interface ChatResponsePayload {
  answer: string;
  detectedLanguage: 'en' | 'hi';
  intent: QueryIntent;
  keywords: string[];
  provider: 'gemini' | 'ollama' | 'fallback';
  isFallback: boolean;
  notice?: string;
  sources: Array<{
    title: string;
    source: string;
    sourceUrl: string;
    similarity: number;
  }>;
}

function buildPrompt(
  message: string,
  lang: 'en' | 'hi',
  intent: QueryIntent,
  context: ChatRequestPayload['context'],
  retrieved: ReturnType<typeof retrieveKnowledge>
): string {
  const langLabel = lang === 'hi' ? 'Hindi (Devanagari script, simple farmer-friendly wording)' : 'English (simple, plain wording)';
  const passagesText = retrieved
    .map((p, idx) => `[${idx + 1}] ${p.title} (${p.source}): ${p.content}`)
    .join('\n');

  return [
    'You are Krishi Sahayak, a helpful, humble agricultural advisory assistant for Indian farmers.',
    `Respond in ${langLabel}. Keep the advice practical, safe, concise (3-5 short sentences), and easy to understand.`,
    'Do not invent pesticide dosages not supported by agricultural guidelines; if unsure, advise consulting a local agriculture officer.',
    '',
    `Farmer Context:`,
    `- Location: ${context?.location || 'India'}`,
    `- Main Crop: ${context?.mainCrop || 'General'}`,
    `- Season: ${context?.season || 'Current'}`,
    `- Weather: ${context?.weatherSummary || 'Not specified'}`,
    `- Detected Intent: ${intent}`,
    '',
    'Retrieved Agricultural Guidelines:',
    passagesText || 'No specific guideline retrieved.',
    '',
    `Farmer Question: ${message}`,
  ].join('\n');
}

async function tryGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return text || null;
  } catch (err) {
    console.error('Gemini API error:', err);
    return null;
  }
}

async function tryOllama(prompt: string): Promise<string | null> {
  const baseUrl = process.env.OLLAMA_BASE_URL?.trim();
  if (!baseUrl) return null;

  const model = process.env.OLLAMA_MODEL?.trim() || 'llama3.2';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { response?: string };
    return data.response?.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function buildFallbackReply(
  lang: 'en' | 'hi',
  context: ChatRequestPayload['context'],
  retrieved: ReturnType<typeof retrieveKnowledge>
): string {
  const top = retrieved[0];
  const cropText = context?.mainCrop ? ` (${context.mainCrop})` : '';
  const locText = context?.location ? ` in ${context.location}` : '';

  if (lang === 'hi') {
    const body = top?.hindiSummary
      ? top.hindiSummary
      : 'कृपया अपनी फसल की स्थिति (मिट्टी की नमी, पत्तियों का रंग और मौसम) की जाँच करें।';
    return `${body}\n\n(संदर्भ: ${context?.mainCrop || 'सामान्य फसल'}, स्थान: ${context?.location || 'भारत'})। यदि लक्षण गंभीर हों तो नजदीकी कृषि अधिकारी से सलाह लें।`;
  }

  const body = top?.content
    ? top.content
    : 'Please inspect soil moisture, leaf undersides, and recent weather conditions before applying any treatment.';
  return `${body}\n\nContext applied${cropText}${locText}. If symptoms persist or spread rapidly, please consult your local agriculture officer before spraying.`;
}

export async function handleChatQuery(payload: ChatRequestPayload): Promise<ChatResponsePayload> {
  const message = (payload.message || '').trim();
  const detectedLanguage = payload.language ?? detectLanguage(message);
  const { intent, keywords } = detectIntent(message);
  const retrieved = retrieveKnowledge(message, payload.context?.mainCrop, intent, 2);

  const prompt = buildPrompt(message, detectedLanguage, intent, payload.context, retrieved);

  let answer = await tryGemini(prompt);
  let provider: ChatResponsePayload['provider'] = 'gemini';

  if (!answer) {
    answer = await tryOllama(prompt);
    provider = 'ollama';
  }

  const isFallback = !answer;
  if (!answer) {
    provider = 'fallback';
    answer = buildFallbackReply(detectedLanguage, payload.context, retrieved);
  }

  return {
    answer,
    detectedLanguage,
    intent,
    keywords,
    provider,
    isFallback,
    notice: isFallback
      ? 'Offline/Fallback Advisory: Live LLM service is not configured or unreachable. Showing grounded ICAR/KAU reference guidance.'
      : undefined,
    sources: retrieved.map((p) => ({
      title: p.title,
      source: p.source,
      sourceUrl: p.sourceUrl,
      similarity: p.score,
    })),
  };
}
