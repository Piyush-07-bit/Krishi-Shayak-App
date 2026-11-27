import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bot,
  ExternalLink,
  Mic,
  MicOff,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';
import { QueryRecord } from '../types';
import { speakText, startSpeechRecognition, stopSpeaking } from '../utils/voice';

const SAMPLE_PROMPTS = [
  {
    en: 'My wheat leaves have yellow stripes in Karnal. What should I spray?',
    hi: 'गेहूँ की पत्तियों पर पीली धारियाँ दिख रही हैं, क्या छिड़काव करें?',
  },
  {
    en: 'What is the current mandi price for Tomato and Wheat?',
    hi: 'टमाटर और गेहूँ का ताज़ा मंडी भाव क्या है?',
  },
  {
    en: 'How to check PM-KISAN installment and e-KYC status?',
    hi: 'पीएम-किसान किस्त और e-KYC की स्थिति कैसे जांचें?',
  },
  {
    en: 'When should I apply urea and give CRI irrigation in wheat?',
    hi: 'गेहूँ में पहली सिंचाई और यूरिया कब डालना चाहिए?',
  },
];

export const ChatbotPage: React.FC = () => {
  const { user, lang } = useApp();
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<QueryRecord[]>([]);
  const [input, setInput] = useState('');
  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'en-IN'>(lang === 'hi' ? 'hi-IN' : 'en-IN');
  const [listening, setListening] = useState(false);
  const [usedVoice, setUsedVoice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [feedbackNotes, setFeedbackNotes] = useState<Record<string, string>>({});

  // Context override controls
  const [location, setLocation] = useState(
    user ? `${user.district}, ${user.state}` : 'Karnal, Haryana'
  );
  const [crop, setCrop] = useState(user?.crops?.[0] || 'Wheat');
  const [season, setSeason] = useState<'Rabi' | 'Kharif' | 'Zaid'>(user?.season || 'Rabi');

  useEffect(() => {
    fetch(`/api/queries?userId=${user?.id || 'farmer-1'}`)
      .then((r) => r.json())
      .then((d) => setMessages(d.queries || []))
      .catch(() => {});
  }, [user?.id]);

  const askQuestion = async (qText: string, inputType: 'text' | 'voice' = 'text') => {
    if (!qText.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/chat/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: qText.trim(),
          inputType,
          userId: user?.id || 'farmer-1',
          context: { location, crop, season },
        }),
      });
      const data = await res.json();
      if (res.ok && data.query) {
        setMessages((prev) => [data.query, ...prev]);
        setInput('');
        setUsedVoice(false);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialQ = searchParams.get('q');
    if (initialQ) {
      setInput(initialQ);
    }
  }, [searchParams]);

  const handleVoiceInput = () => {
    if (listening) return;
    setListening(true);
    setUsedVoice(true);
    startSpeechRecognition(
      voiceLang,
      (txt) => setInput(txt),
      () => setListening(false)
    );
  };

  const toggleSpeak = (q: QueryRecord) => {
    if (speakingId === q.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const textToSpeak = lang === 'hi' ? q.answerHi : q.answer;
    setSpeakingId(q.id);
    speakText(textToSpeak, lang, () => setSpeakingId(null));
  };

  const submitFeedback = async (qId: string, rating: number) => {
    const res = await fetch(`/api/queries/${qId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rating,
        feedbackText: feedbackNotes[qId] || (rating <= 2 ? 'Needs more specific local detail' : 'Helpful'),
        consentGiven: true,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => prev.map((m) => (m.id === qId ? data.query : m)));
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Context Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Bot className="w-6 h-6 text-emerald-700" />
              <span>{lang === 'hi' ? 'कृषि मित्र AI चैटबॉट' : 'Krishi Sahayak AI Chatbot'}</span>
            </h1>
            <p className="text-xs text-slate-600">
              {lang === 'hi'
                ? 'आवाज़ या टेक्स्ट से पूछें • स्थान, फसल और मौसम के अनुसार ICAR/KAU आधारित सलाह'
                : 'Voice & text queries personalized with your location, crop, and season (ICAR/KAU source-linked).'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Voice Lang:</span>
            <select
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value as 'hi-IN' | 'en-IN')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium"
            >
              <option value="hi-IN">Hindi (hi-IN)</option>
              <option value="en-IN">English (en-IN)</option>
            </select>
          </div>
        </div>

        {/* Context Layer Inputs */}
        <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Location Context
            </label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Crop Context
            </label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-white"
            >
              {['Wheat', 'Rice', 'Tomato', 'Potato', 'Mustard', 'Onion', 'Cotton', 'Maize'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Season Context
            </label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as 'Rabi' | 'Kharif' | 'Zaid')}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-white"
            >
              <option value="Rabi">Rabi</option>
              <option value="Kharif">Kharif</option>
              <option value="Zaid">Zaid</option>
            </select>
          </div>
        </div>

        {/* Ask Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input, usedVoice ? 'voice' : 'text');
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`px-4 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shrink-0 ${
              listening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{listening ? t(lang, 'listening') : t(lang, 'speakNow')}</span>
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(lang, 'askPlaceholder')}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Analyzing...' : t(lang, 'send')}</span>
          </button>
        </form>

        {/* Quick Prompt Chips */}
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sp, i) => {
            const label = lang === 'hi' ? sp.hi : sp.en;
            return (
              <button
                key={i}
                type="button"
                onClick={() => askQuestion(label, 'text')}
                className="text-xs px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition text-left"
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responses Feed */}
      <div className="space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm"
          >
            {/* Question */}
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase">
                    {m.inputType} • {m.language.toUpperCase()}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                    Intent: {m.intent}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                    {m.context.location} • {m.context.crop} ({m.context.season})
                  </span>
                  {m.status === 'expert_verified' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Expert Verified
                    </span>
                  )}
                  {m.status === 'needs_review' && (
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                      Queued for Officer Review
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900">{m.question}</h3>
              </div>

              <button
                type="button"
                onClick={() => toggleSpeak(m)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border ${
                  speakingId === m.id
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {speakingId === m.id ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>{t(lang, 'stopReading')}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>{t(lang, 'readAloud')}</span>
                  </>
                )}
              </button>
            </div>

            {/* Answer */}
            <div className="p-4 rounded-xl bg-[#f8fbf7] border border-emerald-100 space-y-3">
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                {lang === 'hi' ? m.answerHi : m.answer}
              </pre>

              {/* Show secondary language toggle preview */}
              <details className="text-xs text-slate-600">
                <summary className="cursor-pointer font-semibold text-emerald-700">
                  {lang === 'hi' ? 'View in English' : 'हिंदी में देखें (View Hindi Translation)'}
                </summary>
                <pre className="whitespace-pre-wrap font-sans mt-2 pt-2 border-t border-emerald-100 text-slate-700">
                  {lang === 'hi' ? m.answer : m.answerHi}
                </pre>
              </details>
            </div>

            {/* Sources & Provider */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-500">Sources:</span>
                {m.sources.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                  >
                    <span>{s.title}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
              <span className="text-slate-500 font-medium">Engine: {m.provider}</span>
            </div>

            {/* Learning Loop Feedback */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  {lang === 'hi' ? 'क्या यह सलाह उपयोगी थी?' : 'Was this answer helpful?'}
                </span>
                <button
                  type="button"
                  onClick={() => submitFeedback(m.id, 5)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    m.rating && m.rating >= 4
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Helpful</span>
                </button>
                <button
                  type="button"
                  onClick={() => submitFeedback(m.id, 2)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    m.rating && m.rating <= 2
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-red-50'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>Needs Expert Review</span>
                </button>
              </div>
              <input
                type="text"
                placeholder="Optional feedback note for learning loop..."
                value={feedbackNotes[m.id] ?? ''}
                onChange={(e) =>
                  setFeedbackNotes((prev) => ({ ...prev, [m.id]: e.target.value }))
                }
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:w-64"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
