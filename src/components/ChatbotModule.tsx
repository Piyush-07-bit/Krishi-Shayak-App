import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  Sparkles,
  Leaf,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from '../services/speech';
import { saveQueryRecord, updateQueryRating } from '../services/storage';
import type { QueryRecord } from '../types';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: 'en' | 'hi';
  intent?: string;
  provider?: 'gemini' | 'ollama' | 'fallback';
  isFallback?: boolean;
  notice?: string;
  sources?: Array<{
    title: string;
    source: string;
    sourceUrl: string;
    similarity: number;
  }>;
  rating?: 'good' | 'needs_review' | null;
}

const SAMPLE_PROMPTS = [
  'मेरे गेहूँ की पत्तियाँ पीली हो रही हैं, क्या करूँ?',
  'When should I irrigate wheat after sowing?',
  'How to control aphids in mustard organically?',
  'Am I eligible for PM-KISAN ₹6,000 benefit?',
];

export function ChatbotModule() {
  const { user } = useAuth();
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        user?.language === 'hi'
          ? `नमस्ते ${user.name}! मैं कृषि सहायक हूँ। आप अपनी फसल (${user.mainCrop}), मौसम, मंडी भाव या सरकारी योजनाओं के बारे में लिखकर या बोलकर पूछ सकते हैं।`
          : `Namaste ${user?.name || 'Farmer'}! I am Krishi Sahayak. Ask me anything about your ${user?.mainCrop || 'crop'}, pests, weather, mandi prices, or government schemes by typing or speaking.`,
      language: user?.language || 'en',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState('');
  const recognizerRef = useRef<SpeechRecognitionLike | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, loading]);

  useEffect(() => {
    return () => {
      recognizerRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  async function sendMessage(rawText: string, inputType: 'text' | 'voice' = 'text') {
    const text = rawText.trim();
    if (!text || loading) return;

    setSpeechError('');
    setInput('');
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      language: user?.language || 'en',
    };
    setTurns((prev) => [...prev, userTurn]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          context: {
            location: user?.location,
            mainCrop: user?.mainCrop,
            season: user?.season,
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = (await res.json()) as {
        answer: string;
        detectedLanguage: 'en' | 'hi';
        intent: string;
        provider: 'gemini' | 'ollama' | 'fallback';
        isFallback: boolean;
        notice?: string;
        sources: ChatTurn['sources'];
      };

      const queryId = `q-${Date.now()}`;
      const assistantTurn: ChatTurn = {
        id: queryId,
        role: 'assistant',
        text: data.answer,
        language: data.detectedLanguage,
        intent: data.intent,
        provider: data.provider,
        isFallback: data.isFallback,
        notice: data.notice,
        sources: data.sources,
        rating: null,
      };
      setTurns((prev) => [...prev, assistantTurn]);

      if (user?.consentToStore) {
        const record: QueryRecord = {
          id: queryId,
          userId: user.uid,
          inputType,
          questionText: text,
          createdAt: new Date().toLocaleString('en-IN'),
          answerText: data.answer,
          intent: data.intent,
          provider: data.provider,
          isFallback: data.isFallback,
          sources: data.sources ?? [],
          rating: null,
        };
        saveQueryRecord(record);
      }
    } catch {
      const fallbackTurn: ChatTurn = {
        id: `fb-${Date.now()}`,
        role: 'assistant',
        text: 'Unable to reach the advisory back-end right now. Please check your connection, inspect soil moisture and leaf undersides, and consult your local agriculture officer for urgent pest issues.',
        language: 'en',
        provider: 'fallback',
        isFallback: true,
        notice: 'Back-end service unavailable — showing offline fallback guidance.',
      };
      setTurns((prev) => [...prev, fallbackTurn]);
    } finally {
      setLoading(false);
    }
  }

  function toggleVoiceInput() {
    setSpeechError('');
    if (listening) {
      recognizerRef.current?.stop();
      setListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setSpeechError('Voice input is not supported in this browser. Please type your question.');
      return;
    }

    const recognizer = createSpeechRecognizer(user?.language || 'hi');
    if (!recognizer) return;

    recognizer.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript.trim()) {
        void sendMessage(transcript, 'voice');
      }
    };
    recognizer.onerror = (ev) => {
      setListening(false);
      setSpeechError(`Microphone error: ${ev.error}. Please try again or type.`);
    };
    recognizer.onend = () => setListening(false);

    recognizerRef.current = recognizer;
    setListening(true);
    recognizer.start();
  }

  function handleSpeak(turn: ChatTurn) {
    if (!isSpeechSynthesisSupported()) {
      setSpeechError('Text-to-speech is not supported in this browser.');
      return;
    }
    if (speakingId === turn.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(turn.id);
    speakText(turn.text, turn.language, () => setSpeakingId(null));
  }

  function handleRate(turnId: string, rating: 'good' | 'needs_review') {
    setTurns((prev) => prev.map((t) => (t.id === turnId ? { ...t, rating } : t)));
    updateQueryRating(turnId, rating);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] md:h-[calc(100vh-7.5rem)] bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      {/* Context Bar */}
      <div className="px-4 py-3 bg-brand-50 border-b border-brand-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-700" />
          <div>
            <h2 className="text-sm font-bold text-stone-900">Ask Krishi Sahayak</h2>
            <p className="text-xs text-stone-600">
              Context: {user?.location} • {user?.mainCrop} ({user?.season})
            </p>
          </div>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white text-brand-800 border border-brand-200">
          Voice &amp; Text Ready
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {turns.map((turn) => (
          <div
            key={turn.id}
            className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] md:max-w-[75%] rounded-2xl px-4 py-3 ${
                turn.role === 'user'
                  ? 'bg-brand-700 text-white rounded-br-sm'
                  : 'bg-stone-100 text-stone-900 rounded-bl-sm border border-stone-200'
              }`}
            >
              {turn.role === 'assistant' && turn.isFallback && turn.notice && (
                <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{turn.notice}</span>
                </div>
              )}

              <p className="text-sm whitespace-pre-line leading-relaxed">{turn.text}</p>

              {turn.role === 'assistant' && turn.id !== 'welcome' && (
                <div className="mt-3 pt-2.5 border-t border-stone-200/80 space-y-2">
                  {turn.sources && turn.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {turn.sources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md bg-white text-brand-800 border border-stone-200 hover:bg-brand-50"
                        >
                          <Leaf className="w-3 h-3" />
                          <span>{src.source.split('—')[0].trim()}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSpeak(turn)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-stone-700 hover:bg-stone-50"
                    >
                      {speakingId === turn.id ? (
                        <>
                          <Square className="w-3.5 h-3.5 text-red-600" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-brand-700" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-stone-500 mr-1">Helpful?</span>
                      <button
                        type="button"
                        onClick={() => handleRate(turn.id, 'good')}
                        aria-label="Mark answer helpful"
                        className={`p-1.5 rounded-lg border transition ${
                          turn.rating === 'good'
                            ? 'bg-brand-100 border-brand-400 text-brand-800'
                            : 'bg-white border-stone-200 text-stone-500 hover:text-brand-700'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRate(turn.id, 'needs_review')}
                        aria-label="Flag answer for expert review"
                        className={`p-1.5 rounded-lg border transition ${
                          turn.rating === 'needs_review'
                            ? 'bg-amber-100 border-amber-400 text-amber-800'
                            : 'bg-white border-stone-200 text-stone-500 hover:text-amber-700'
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {turn.rating === 'needs_review' && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 px-2 py-1 rounded">
                      Flagged for agriculture expert review to improve future answers.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-stone-100 border border-stone-200 rounded-2xl px-4 py-3 text-sm text-stone-600">
              Retrieving agricultural guidelines &amp; preparing reply...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 bg-stone-50 border-t border-stone-200 flex gap-2 overflow-x-auto">
        {SAMPLE_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q, 'text')}
            className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-white border border-stone-300 text-stone-700 hover:border-brand-500 hover:text-brand-800 transition"
          >
            {q}
          </button>
        ))}
      </div>

      {speechError && (
        <div className="px-4 py-1.5 bg-amber-50 text-amber-800 text-xs border-t border-amber-200">
          {speechError}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input, 'text');
        }}
        className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={toggleVoiceInput}
          title={listening ? 'Stop listening' : 'Speak your question'}
          className={`p-3 rounded-xl border font-medium transition shrink-0 ${
            listening
              ? 'bg-red-600 border-red-600 text-white animate-pulse'
              : 'bg-stone-100 border-stone-300 text-stone-700 hover:bg-stone-200'
          }`}
        >
          {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? 'Listening... speak now' : 'Type or speak your question...'}
          className="flex-1 px-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
        />

        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-4 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm flex items-center gap-1.5 transition disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
