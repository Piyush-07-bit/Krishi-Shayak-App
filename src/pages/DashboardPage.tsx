import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Calendar,
  CloudSun,
  IndianRupee,
  Landmark,
  Leaf,
  MapPin,
  Sprout,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DiaryEntry, MandiPrice, QueryRecord, WeatherDay } from '../types';
import { speakText } from '../utils/voice';

export const DashboardPage: React.FC = () => {
  const { user, lang } = useApp();
  const activeLocation = user ? `${user.district}, ${user.state}` : 'Karnal, Haryana';
  const activeCrop = user?.crops?.[0] || 'Wheat';
  const activeSeason = user?.season || 'Rabi';

  const [weatherToday, setWeatherToday] = useState<WeatherDay | null>(null);
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [recentQueries, setRecentQueries] = useState<QueryRecord[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);

  useEffect(() => {
    fetch(`/api/weather?location=${encodeURIComponent(activeLocation)}`)
      .then((r) => r.json())
      .then((d) => setWeatherToday(d.days?.[0] || null))
      .catch(() => {});

    fetch('/api/market')
      .then((r) => r.json())
      .then((d) => setPrices((d.prices || []).slice(0, 4)))
      .catch(() => {});

    fetch(`/api/queries?userId=${user?.id || 'farmer-1'}`)
      .then((r) => r.json())
      .then((d) => setRecentQueries((d.queries || []).slice(0, 3)))
      .catch(() => {});

    fetch(`/api/diary?userId=${user?.id || 'farmer-1'}`)
      .then((r) => r.json())
      .then((d) => setDiaryEntries((d.entries || []).slice(0, 3)))
      .catch(() => {});
  }, [activeLocation, user?.id]);

  return (
    <div className="space-y-6">
      {/* Farmer Context Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {lang === 'hi' ? 'सक्रिय किसान संदर्भ' : 'Personalized Context Layer'}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {lang === 'hi'
              ? `नमस्ते, ${user?.name || 'किसान भाई'}`
              : `Welcome, ${user?.name || 'Farmer Guest'}`}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1">
            <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              {activeLocation}
            </span>
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full">
              <Sprout className="w-3.5 h-3.5" />
              {user?.crops?.join(', ') || activeCrop}
            </span>
            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-2.5 py-1 rounded-full">
              <Calendar className="w-3.5 h-3.5" />
              {activeSeason} Season
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold shadow-sm"
          >
            <Bot className="w-4 h-4" />
            <span>{lang === 'hi' ? 'AI से पूछें' : 'Ask AI Advisor'}</span>
          </Link>
          <Link
            to="/disease"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime-700 hover:bg-lime-800 text-white text-sm font-semibold shadow-sm"
          >
            <Leaf className="w-4 h-4" />
            <span>{lang === 'hi' ? 'पत्ती स्कैन करें' : 'Scan Leaf'}</span>
          </Link>
        </div>
      </div>

      {/* Weather & Quick Advisory Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-sky-700 to-[#0f3d5e] text-white rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-sky-200 font-semibold uppercase">
                {lang === 'hi' ? 'आज का मौसम' : "Today's Agromet Alert"}
              </div>
              <div className="text-lg font-bold mt-0.5">{activeLocation}</div>
            </div>
            <CloudSun className="w-8 h-8 text-amber-300" />
          </div>

          {weatherToday ? (
            <div className="space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold">{weatherToday.tempMax}°C</span>
                <span className="text-sm text-sky-200">
                  Min {weatherToday.tempMin}°C • Rain {weatherToday.rainChance}%
                </span>
              </div>
              <p className="text-xs text-sky-100 leading-relaxed">
                {lang === 'hi' ? weatherToday.adviceHi : weatherToday.advice}
              </p>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    speakText(lang === 'hi' ? weatherToday.adviceHi : weatherToday.advice, lang)
                  }
                  className="inline-flex items-center gap-1.5 text-xs bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'सुनें' : 'Read Alert'}</span>
                </button>
                <Link to="/weather" className="text-xs font-semibold text-amber-300 hover:underline">
                  5-Day Forecast →
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-sm text-sky-100">Loading weather advisory...</div>
          )}
        </div>

        {/* Top Mandi Rates */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-amber-600" />
              <span>{lang === 'hi' ? 'प्रमुख मंडी भाव' : 'Today Mandi Snapshot'}</span>
            </h2>
            <Link to="/market" className="text-xs font-semibold text-emerald-700 hover:underline">
              View All Mandis →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {prices.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    {lang === 'hi' ? p.commodityHi : p.commodity}
                  </div>
                  <div className="text-xs text-slate-500">
                    {p.market}, {p.state}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-emerald-700 text-sm">
                    ₹{p.modalPrice}/qtl
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      p.changePct >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {p.changePct >= 0 ? `+${p.changePct}%` : `${p.changePct}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Queries + Farm Diary */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {lang === 'hi' ? 'मेरे हाल के प्रश्न' : 'Recent AI Queries'}
            </h2>
            <Link to="/diary" className="text-xs font-semibold text-emerald-700 hover:underline">
              All Queries →
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentQueries.map((q) => (
              <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {q.intent}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {new Date(q.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-800 line-clamp-1">{q.question}</p>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {lang === 'hi' ? q.answerHi : q.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {lang === 'hi' ? 'खेत डायरी लॉग' : 'Recent Farm Diary Entries'}
            </h2>
            <Link to="/diary" className="text-xs font-semibold text-emerald-700 hover:underline">
              Open Diary →
            </Link>
          </div>
          <div className="space-y-2.5">
            {diaryEntries.map((entry) => (
              <div
                key={entry.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-700">{entry.activityType}</span>
                    <span className="text-xs text-slate-500">• {entry.crop}</span>
                  </div>
                  <p className="text-xs text-slate-700">{entry.notes}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-slate-500">{entry.date}</div>
                  {entry.costInr > 0 && (
                    <div className="text-xs font-bold text-slate-800">₹{entry.costInr}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Link
            to="/schemes"
            className="mt-2 flex items-center justify-between p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold"
          >
            <span className="flex items-center gap-2">
              <Landmark className="w-4 h-4" />
              {lang === 'hi'
                ? 'पीएम-किसान और सिंचाई सब्सिडी पात्रता जांचें'
                : 'Check PM-KISAN & Micro-Irrigation Subsidy Eligibility'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
