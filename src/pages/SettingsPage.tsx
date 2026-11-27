import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Save, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { user, lang, setLang, lowBandwidth, setLowBandwidth, updateUserProfile } = useApp();
  const [form, setForm] = useState({
    name: user?.name || 'Ramesh Kumar',
    district: user?.district || 'Karnal',
    state: user?.state || 'Haryana',
    cropInput: user?.crops?.join(', ') || 'Wheat, Rice, Tomato',
    season: (user?.season || 'Rabi') as 'Rabi' | 'Kharif' | 'Zaid',
    soilType: user?.soilType || 'Alluvial Loam',
    landAcres: String(user?.landAcres ?? 4.5),
  });
  const [savedMsg, setSavedMsg] = useState('');
  const [health, setHealth] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d.integrations || {}))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    if (!user) {
      setSavedMsg('Log in with Demo Farmer or your account to persist profile settings.');
      return;
    }
    const crops = form.cropInput
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    await updateUserProfile({
      name: form.name,
      district: form.district,
      state: form.state,
      crops: crops.length ? crops : ['Wheat'],
      season: form.season as 'Rabi' | 'Kharif' | 'Zaid',
      soilType: form.soilType,
      landAcres: Number(form.landAcres) || 2.5,
      language: lang,
      lowBandwidth,
    });
    setSavedMsg('Profile & AI context preferences saved.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Settings className="w-6 h-6 text-slate-700" />
              <span>{lang === 'hi' ? 'प्रोफ़ाइल व भाषा सेटिंग्स' : 'Profile & Context Settings'}</span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Manage your farm location, primary crops, voice language, and low-bandwidth mode.
            </p>
          </div>
          {!user && (
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
            >
              Sign In
            </Link>
          )}
        </div>

        {savedMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{savedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
            <input
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
            <input
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Crops (comma separated)
            </label>
            <input
              value={form.cropInput}
              onChange={(e) => setForm({ ...form, cropInput: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Active Season</label>
            <select
              value={form.season}
              onChange={(e) =>
                setForm({ ...form, season: e.target.value as 'Rabi' | 'Kharif' | 'Zaid' })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="Rabi">Rabi</option>
              <option value="Kharif">Kharif</option>
              <option value="Zaid">Zaid</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Land (Acres)</label>
            <input
              type="number"
              step="0.5"
              value={form.landAcres}
              onChange={(e) => setForm({ ...form, landAcres: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={lowBandwidth}
                onChange={(e) => setLowBandwidth(e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
              <span>Enable Low-Bandwidth (2G/3G) Mode</span>
            </label>

            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-slate-700">Language:</span>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                  lang === 'en' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                  lang === 'hi' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="sm:col-span-2 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Context & Preferences</span>
          </button>
        </form>
      </div>

      {/* Backend Connectors Status */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-slate-900 text-sm">System Integrations Status</h2>
        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          {Object.entries(health).map(([k, active]) => (
            <div
              key={k}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
            >
              <span className="font-semibold text-slate-700">{k}</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold ${
                  active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {active ? 'Active' : 'Fallback Ready'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
