import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  CloudSun,
  IndianRupee,
  Landmark,
  Leaf,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';
import { startSpeechRecognition } from '../utils/voice';

export const HomePage: React.FC = () => {
  const { lang, user } = useApp();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');
  const [listening, setListening] = useState(false);

  const handleVoice = () => {
    if (listening) return;
    setListening(true);
    startSpeechRecognition(
      lang === 'hi' ? 'hi-IN' : 'en-IN',
      (text) => setQuickQuery(text),
      () => setListening(false)
    );
  };

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    navigate(`/chat?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  const modules = [
    {
      to: '/chat',
      title: lang === 'hi' ? 'AI कृषि चैटबॉट' : '24x7 AI Farmer Chatbot',
      desc:
        lang === 'hi'
          ? 'आवाज़ या लिखकर खेती, कीट, खाद व मौसम के सवाल पूछें।'
          : 'Ask by typing or speaking in Hindi/English. Tailored with ICAR & KAU sources.',
      icon: Bot,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      to: '/disease',
      title: lang === 'hi' ? 'पत्ती रोग पहचान' : 'Plant Disease Analysis',
      desc:
        lang === 'hi'
          ? 'फसल की पत्ती की फोटो अपलोड करें — जैविक व रासायनिक उपचार पाएं।'
          : 'Upload leaf photos to detect diseases, severity, organic & chemical treatments.',
      icon: Leaf,
      color: 'bg-lime-50 text-lime-800 border-lime-200',
    },
    {
      to: '/weather',
      title: lang === 'hi' ? '5-दिन मौसम सलाह' : '5-Day Weather & Spray Advice',
      desc:
        lang === 'hi'
          ? 'आपके जिले का 5 दिन का मौसम और सिंचाई/छिड़काव अलर्ट।'
          : 'Hyperlocal 5-day forecast with spray suitability & irrigation guidance.',
      icon: CloudSun,
      color: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    {
      to: '/market',
      title: lang === 'hi' ? 'मंडी भाव (बाज़ार)' : 'Live Mandi Prices',
      desc:
        lang === 'hi'
          ? 'फसल के ताज़ा मंडी दाम, MSP तुलना और राज्यवार फ़िल्टर।'
          : 'Compare mandi rates, min/max/modal prices, and MSP across Indian markets.',
      icon: IndianRupee,
      color: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
      to: '/schemes',
      title: lang === 'hi' ? 'सरकारी योजनाएं' : 'Govt Schemes & Eligibility',
      desc:
        lang === 'hi'
          ? 'PM-KISAN, फसल बीमा, KCC और सिंचाई सब्सिडी की पात्रता जांचें।'
          : 'Search PM-KISAN, PMFBY, KCC, PMKSY subsidies & check instant eligibility.',
      icon: Landmark,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    {
      to: '/community',
      title: lang === 'hi' ? 'किसान समुदाय व चैट' : 'Community Forum & Chat Room',
      desc:
        lang === 'hi'
          ? 'किसानों व कृषि विशेषज्ञों से प्रश्न पूछें, वॉइस नोट भेजें और हिंदी अनुवाद देखें।'
          : 'Q&A forum with verified experts plus real-time chat with voice notes & Hindi translation.',
      icon: MessageSquare,
      color: 'bg-teal-50 text-teal-800 border-teal-200',
    },
  ];

  const pipelineSteps = [
    {
      step: '1. Input',
      title: lang === 'hi' ? 'टेक्स्ट, आवाज़ या फोटो' : 'Text, Voice or Leaf Image',
    },
    {
      step: '2. Context',
      title: lang === 'hi' ? 'जिला, फसल व मौसम जुड़ाव' : 'Location, Crop & Season Added',
    },
    {
      step: '3. Retrieval',
      title: lang === 'hi' ? 'ICAR/KAU ज्ञान व मंडी डेटा' : 'ICAR/KAU Guidelines & Live Data',
    },
    {
      step: '4. Output & Learn',
      title: lang === 'hi' ? 'स्रोत-आधारित उत्तर व फीडबैक लूप' : 'Spoken Answer & Expert Learning Loop',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0f3d5e] via-[#135248] to-emerald-800 text-white p-6 sm:p-10 shadow-md">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium text-emerald-100">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {lang === 'hi'
                ? 'ICAR / KAU दिशानिर्देशों पर आधारित • आवाज़-प्रथम कृषि मंच'
                : 'Grounded in ICAR & KAU Guidelines • Voice-First Multilingual Platform'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {lang === 'hi'
              ? 'हर किसान के लिए 24x7 डिजिटल कृषि अधिकारी'
              : 'Your 24x7 Digital Krishi Officer for Smarter Farming'}
          </h1>

          <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
            {lang === 'hi'
              ? 'बोलकर, लिखकर या पत्ती की फोटो अपलोड करके फसल रोग, मौसम, मंडी भाव और सरकारी योजनाओं की सटीक सलाह अपनी भाषा में पाएं।'
              : 'Ask farming questions by voice, text, or leaf photo. Get localized, source-linked advice on pests, weather, mandi prices, and subsidies in your language.'}
          </p>

          {/* Quick Voice/Text Query Bar */}
          <form onSubmit={handleQuickAsk} className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 flex items-center bg-white rounded-xl p-1.5 shadow-sm">
              <button
                type="button"
                onClick={handleVoice}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition ${
                  listening
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{listening ? t(lang, 'listening') : t(lang, 'speakNow')}</span>
              </button>
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder={t(lang, 'askPlaceholder')}
                className="flex-1 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
              >
                <Send className="w-4 h-4" />
                <span>{t(lang, 'send')}</span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold shadow"
              >
                <Sprout className="w-4 h-4" />
                <span>{lang === 'hi' ? 'मेरे डैशबोर्ड पर जाएं' : 'Open My Farm Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold shadow"
              >
                <span>{lang === 'hi' ? 'डेमो किसान से शुरू करें' : 'Start with Demo Farmer Login'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              to="/diary"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t(lang, 'navDiary')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {lang === 'hi' ? 'कृषि सहायक की मुख्य सेवाएं' : 'Core Farmer Support Modules'}
          </h2>
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {lang === 'hi' ? 'मोबाइल-अनुकूल • कम डेटा उपयोग' : 'Mobile-Ready • Low-Bandwidth Friendly'}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-emerald-400 hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center ${mod.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-700">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.desc}</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <span>{lang === 'hi' ? 'खोलें' : 'Open Module'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Pipeline Overview */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {lang === 'hi' ? 'कैसे काम करता है कृषि सहायक?' : 'How Krishi Sahayak Delivers Verified Advice'}
            </h2>
            <p className="text-sm text-slate-600">
              {lang === 'hi'
                ? 'स्थानीय संदर्भ + ICAR/KAU स्रोत + विशेषज्ञ फीडबैक लूप'
                : 'Contextualized AI Pipeline + Source-Linked Retrieval + Continuous Expert Learning Loop'}
            </p>
          </div>
          <Link
            to="/learning-loop"
            className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
          >
            <span>{lang === 'hi' ? 'विशेषज्ञ लूप देखें' : 'Inspect Learning Loop'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pipelineSteps.map((p) => (
            <div
              key={p.step}
              className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {p.step}
                </div>
                <div className="text-sm font-semibold text-slate-800 mt-0.5">{p.title}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
