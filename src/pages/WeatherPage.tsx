import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  Search,
  ShieldAlert,
  Volume2,
  Wind,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WeatherDay } from '../types';
import { speakText } from '../utils/voice';

export const WeatherPage: React.FC = () => {
  const { user, lang } = useApp();
  const [locationInput, setLocationInput] = useState(
    user ? `${user.district}, ${user.state}` : 'Karnal, Haryana'
  );
  const [resolvedLocation, setResolvedLocation] = useState('');
  const [source, setSource] = useState('');
  const [days, setDays] = useState<WeatherDay[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWeather = async (loc: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(loc)}`);
      const data = await res.json();
      setResolvedLocation(data.location || loc);
      setSource(data.source || 'Forecast API');
      setDays(data.days || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(locationInput);
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <CloudSun className="w-6 h-6 text-sky-600" />
              <span>
                {lang === 'hi'
                  ? '5-दिन मौसम पूर्वानुमान व कृषि सलाह'
                  : '5-Day Weather Forecast & Farming Advisory'}
              </span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Location: <span className="font-semibold">{resolvedLocation}</span> • Source: {source}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadWeather(locationInput);
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="City / District (e.g., Nashik)"
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? '...' : 'Update'}</span>
            </button>
          </form>
        </div>

        {/* 5-day cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {days.map((d) => (
            <div
              key={d.date}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">{d.dayName}</span>
                  <span className="text-[11px] text-slate-500">{d.date}</span>
                </div>
                <div className="text-xs font-medium text-sky-800">
                  {lang === 'hi' ? d.conditionHi : d.condition}
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{d.tempMax}°C</span>
                <span className="text-xs text-slate-500">/ {d.tempMin}°C</span>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5 text-sky-600" /> Rain
                  </span>
                  <span className="font-semibold">{d.rainChance}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5 text-slate-500" /> Wind
                  </span>
                  <span className="font-semibold">{d.windKmh} km/h</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-teal-600" /> Humidity
                  </span>
                  <span className="font-semibold">{d.humidity}%</span>
                </div>
              </div>

              <div
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${
                  d.spraySuitable
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {d.spraySuitable ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{d.spraySuitable ? 'Spray Suitable' : 'Avoid Spraying'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Day-by-Day Farming Advice */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-slate-900">
          {lang === 'hi' ? 'दैनिक कृषि सलाह' : 'Weather-Aware Crop Advisories'}
        </h2>
        <div className="space-y-2.5">
          {days.map((d) => (
            <div
              key={d.date}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm text-slate-900">
                  {d.dayName} ({d.date}) — {lang === 'hi' ? d.conditionHi : d.condition}
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  {lang === 'hi' ? d.adviceHi : d.advice}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakText(lang === 'hi' ? d.adviceHi : d.advice, lang)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold hover:bg-sky-50"
              >
                <Volume2 className="w-3.5 h-3.5 text-sky-700" />
                <span>{lang === 'hi' ? 'सुनें' : 'Speak'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
