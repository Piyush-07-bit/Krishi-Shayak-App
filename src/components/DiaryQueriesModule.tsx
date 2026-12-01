import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, History, ExternalLink, Volume2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  loadDiaryEntries,
  loadQueries,
  saveDiaryEntries,
} from '../services/storage';
import { speakText } from '../services/speech';
import type { DiaryEntry, QueryRecord } from '../types';

export function DiaryQueriesModule() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [queries, setQueries] = useState<QueryRecord[]>([]);

  const [activity, setActivity] = useState<DiaryEntry['activity']>('Irrigation');
  const [crop, setCrop] = useState(user?.mainCrop || 'Wheat');
  const [field, setField] = useState('Field 1');
  const [notes, setNotes] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (!user) return;
    setEntries(loadDiaryEntries(user.uid));
    setQueries(loadQueries(user.uid));
  }, [user]);

  function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const newEntry: DiaryEntry = {
      id: `d-${Date.now()}`,
      userId: user.uid,
      activity,
      crop: crop.trim() || 'Wheat',
      field: field.trim() || 'Main Field',
      notes: notes.trim(),
      entryDate,
    };
    const next = [newEntry, ...entries];
    setEntries(next);
    saveDiaryEntries(user.uid, next);
    setNotes('');
  }

  function handleDeleteEntry(id: string) {
    if (!user) return;
    const next = entries.filter((item) => item.id !== id);
    setEntries(next);
    saveDiaryEntries(user.uid, next);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Farm Diary */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-700" />
          <div>
            <h2 className="text-base font-bold text-stone-900">Farm Diary</h2>
            <p className="text-xs text-stone-500">Private record of your farm activities</p>
          </div>
        </div>

        <form onSubmit={handleAddEntry} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as DiaryEntry['activity'])}
              className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            >
              <option value="Sowing">Sowing</option>
              <option value="Irrigation">Irrigation</option>
              <option value="Fertiliser">Fertiliser</option>
              <option value="Spraying">Spraying</option>
              <option value="Weeding">Weeding</option>
              <option value="Harvest">Harvest</option>
            </select>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder="Crop (e.g. Wheat)"
              className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            />
            <input
              type="text"
              value={field}
              onChange={(e) => setField(e.target.value)}
              placeholder="Field / Plot"
              className="px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
              className="flex-1 px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5 max-h-96 overflow-y-auto">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="p-3.5 rounded-xl border border-stone-200 flex items-start justify-between gap-2"
            >
              <div>
                <p className="text-[11px] font-medium text-stone-500">{entry.entryDate}</p>
                <p className="text-sm font-bold text-stone-900">
                  {entry.crop} — {entry.activity}
                </p>
                <p className="text-xs text-stone-600">{entry.field}</p>
                {entry.notes && <p className="text-xs text-stone-500 mt-1">{entry.notes}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteEntry(entry.id)}
                className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg"
                title="Delete entry"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* My Queries */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-brand-700" />
          <div>
            <h2 className="text-base font-bold text-stone-900">My Queries</h2>
            <p className="text-xs text-stone-500">
              Private history of your questions and advisory replies
            </p>
          </div>
        </div>

        {queries.length === 0 ? (
          <div className="py-12 text-center text-sm text-stone-500">
            No saved queries yet. Ask a question in the AI Chatbot to see your history here.
          </div>
        ) : (
          <div className="space-y-3 max-h-[30rem] overflow-y-auto">
            {queries.map((q) => (
              <div key={q.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-stone-500">
                  <span>{q.createdAt}</span>
                  <span className="uppercase font-semibold px-2 py-0.5 rounded bg-white border border-stone-200">
                    {q.intent}
                  </span>
                </div>
                <p className="text-sm font-bold text-stone-900">{q.questionText}</p>
                <p className="text-xs text-stone-700 whitespace-pre-line">{q.answerText}</p>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => speakText(q.answerText, user?.language || 'en')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </button>
                  {q.sources?.[0] && (
                    <a
                      href={q.sources[0].sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-stone-600 hover:underline"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
