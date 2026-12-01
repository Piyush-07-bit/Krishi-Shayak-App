import React, { useState } from 'react';
import { User, LogOut, CheckCircle2, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { LanguageCode, SeasonType } from '../types';

export function ProfileModule() {
  const { user, authMode, updateUserProfile, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState(user?.location || 'New Delhi');
  const [mainCrop, setMainCrop] = useState(user?.mainCrop || 'Wheat');
  const [season, setSeason] = useState<SeasonType>(user?.season || 'Rabi');
  const [language, setLanguage] = useState<LanguageCode>(user?.language || 'hi');
  const [consentToStore, setConsentToStore] = useState(user?.consentToStore ?? true);
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateUserProfile({ name, location, mainCrop, season, language, consentToStore });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-800 flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-900">{user?.name}</h2>
            <p className="text-xs text-stone-500">
              {user?.email} • {authMode === 'firebase' ? 'Firebase Auth' : 'Local Mode'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      {saved && (
        <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-brand-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile preferences saved and attached to future AI queries.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Location (District/City)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Main Crop</label>
            <select
              value={mainCrop}
              onChange={(e) => setMainCrop(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="Wheat">Wheat</option>
              <option value="Rice">Rice</option>
              <option value="Mustard">Mustard</option>
              <option value="Tomato">Tomato</option>
              <option value="Potato">Potato</option>
              <option value="Onion">Onion</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as SeasonType)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="Rabi">Rabi (Winter)</option>
              <option value="Kharif">Kharif (Monsoon)</option>
              <option value="Zaid">Zaid (Summer)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Preferred Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
          >
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="en">English</option>
          </select>
        </div>

        <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
          <input
            type="checkbox"
            checked={consentToStore}
            onChange={(e) => setConsentToStore(e.target.checked)}
            className="mt-1 rounded text-brand-700"
          />
          <div className="text-xs text-stone-700">
            <span className="font-semibold flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-brand-700" />
              Save my queries &amp; ratings privately
            </span>
            <p className="text-stone-500 mt-0.5">
              Your questions and ratings are visible only to your account and help improve answers.
            </p>
          </div>
        </label>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
        >
          Save Preferences
        </button>
      </form>
    </div>
  );
}
