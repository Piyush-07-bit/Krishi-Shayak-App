import React, { useEffect, useState } from 'react';
import { BookOpen, MessageCircleQuestion, Plus, Trash2, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DiaryEntry, QueryRecord } from '../types';
import { speakText } from '../utils/voice';

export const DiaryPage: React.FC = () => {
  const { user, lang } = useApp();
  const [tab, setTab] = useState<'diary' | 'queries'>('diary');
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [queries, setQueries] = useState<QueryRecord[]>([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    activityType: 'Irrigation',
    crop: user?.crops?.[0] || 'Wheat',
    notes: '',
    costInr: '',
    yieldKg: '',
  });

  const userId = user?.id || 'farmer-1';

  useEffect(() => {
    fetch(`/api/diary?userId=${userId}`)
      .then((r) => r.json())
      .then((d) => setEntries(d.entries || []))
      .catch(() => {});

    fetch(`/api/queries?userId=${userId}`)
      .then((r) => r.json())
      .then((d) => setQueries(d.queries || []))
      .catch(() => {});
  }, [userId]);

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.notes.trim()) return;
    const res = await fetch('/api/diary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        ...form,
        costInr: Number(form.costInr) || 0,
        yieldKg: Number(form.yieldKg) || 0,
      }),
    });
    const data = await res.json();
    if (res.ok && data.entry) {
      setEntries((prev) => [data.entry, ...prev]);
      setForm({ ...form, notes: '', costInr: '', yieldKg: '' });
    }
  };

  const deleteEntry = async (id: string) => {
    await fetch(`/api/diary/${id}`, { method: 'DELETE' });
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const totalCost = entries.reduce((sum, e) => sum + (e.costInr || 0), 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-700" />
            <span>{lang === 'hi' ? 'खेत डायरी व मेरे प्रश्न' : 'Farm Diary & My Queries'}</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {lang === 'hi'
              ? 'बुवाई, सिंचाई, खाद खर्च और अपने पिछले AI प्रश्नों का रिकॉर्ड रखें।'
              : 'Track personal farm activities, expenses, yields, and review your past AI questions.'}
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('diary')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'diary' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            Farm Activity Log ({entries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('queries')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'queries' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            My Past Queries ({queries.length})
          </button>
        </div>
      </div>

      {tab === 'diary' ? (
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Add Diary Entry */}
          <form
            onSubmit={addEntry}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-slate-900 text-base">
              {lang === 'hi' ? 'नई गतिविधि जोड़ें' : 'Add Farm Activity'}
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Activity</label>
                <select
                  value={form.activityType}
                  onChange={(e) => setForm({ ...form, activityType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  {['Sowing', 'Irrigation', 'Fertilizer', 'Pesticide', 'Harvest', 'Observation'].map(
                    (a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Crop</label>
              <input
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cost (₹)
                </label>
                <input
                  type="number"
                  value={form.costInr}
                  onChange={(e) => setForm({ ...form, costInr: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Yield (kg)
                </label>
                <input
                  type="number"
                  value={form.yieldKg}
                  onChange={(e) => setForm({ ...form, yieldKg: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
              <textarea
                required
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="e.g., Applied 45 kg Urea after CRI irrigation..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Save Entry</span>
            </button>
          </form>

          {/* Entries List */}
          <div className="lg:col-span-2 space-y-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-900">
                Total Recorded Farm Input Cost:
              </span>
              <span className="text-lg font-extrabold text-emerald-800">₹{totalCost}</span>
            </div>

            {entries.map((entry) => (
              <div
                key={entry.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {entry.activityType}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">{entry.crop}</span>
                    <span className="text-xs text-slate-500">{entry.date}</span>
                  </div>
                  <p className="text-sm text-slate-800">{entry.notes}</p>
                  <div className="flex gap-4 text-xs text-slate-600 pt-1">
                    {entry.costInr > 0 && <span>Cost: ₹{entry.costInr}</span>}
                    {entry.yieldKg > 0 && <span>Yield: {entry.yieldKg} kg</span>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteEntry(entry.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  title="Delete entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {queries.map((q) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs mb-1">
                    <span className="font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {q.intent}
                    </span>
                    <span className="text-slate-500">
                      {q.context.location} • {q.context.crop}
                    </span>
                    <span className="text-slate-400">
                      {new Date(q.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <MessageCircleQuestion className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{q.question}</span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(lang === 'hi' ? q.answerHi : q.answer, lang)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Speak</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                {lang === 'hi' ? q.answerHi : q.answer}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
