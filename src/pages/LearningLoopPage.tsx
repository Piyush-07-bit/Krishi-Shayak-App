import React, { useEffect, useState } from 'react';
import { CheckCircle2, GraduationCap, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LearnedEntry, QueryRecord } from '../types';

export const LearningLoopPage: React.FC = () => {
  const { user, lang } = useApp();
  const [queue, setQueue] = useState<QueryRecord[]>([]);
  const [learned, setLearned] = useState<LearnedEntry[]>([]);
  const [stats, setStats] = useState({ totalQueries: 0, pendingReview: 0, verifiedCount: 0 });
  const [corrections, setCorrections] = useState<Record<string, { en: string; hi: string }>>({});

  const loadQueue = () => {
    fetch('/api/expert/queue')
      .then((r) => r.json())
      .then((d) => {
        setQueue(d.reviewQueue || []);
        setLearned(d.learnedKnowledge || []);
        if (d.stats) setStats(d.stats);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const submitReview = async (qId: string) => {
    const draft = corrections[qId];
    if (!draft?.en?.trim()) return;
    const res = await fetch(`/api/expert/review/${qId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        correctedAnswer: draft.en.trim(),
        correctedAnswerHi: draft.hi?.trim() || draft.en.trim(),
        reviewedBy: user?.name || 'Dr. Anita Verma (Extension Officer)',
      }),
    });
    if (res.ok) {
      loadQueue();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-emerald-700" />
            <span>
              {lang === 'hi'
                ? 'डेटा और निरंतर सीखने का लूप (विशेषज्ञ समीक्षा)'
                : 'Data & Continuous Learning Loop (Expert Review)'}
            </span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Poorly rated AI answers automatically enter this Extension Officer queue. Approved
            corrections are promoted to the Verified Knowledge Base for future queries.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500 font-semibold">Total Farmer Queries</div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.totalQueries}</div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div className="text-xs text-amber-800 font-semibold">Pending Expert Review</div>
            <div className="text-2xl font-extrabold text-amber-900">{stats.pendingReview}</div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-xs text-emerald-800 font-semibold">Learned KB Rules</div>
            <div className="text-2xl font-extrabold text-emerald-900">{stats.verifiedCount}</div>
          </div>
        </div>
      </div>

      {/* Review Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="font-bold text-slate-900">Expert Review Queue</h2>
        {queue.length === 0 ? (
          <div className="text-sm text-slate-500 py-4">
            No low-rated queries pending review right now. Mark any answer "Needs Expert Review" in
            the AI Chatbot to test this loop.
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-800">
                    {q.context.location} • {q.context.crop}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      q.status === 'expert_verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
                <div className="font-bold text-sm text-slate-900">{q.question}</div>
                {q.feedbackText && (
                  <div className="text-xs text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                    Farmer Feedback: "{q.feedbackText}"
                  </div>
                )}

                {q.status !== 'expert_verified' && (
                  <div className="space-y-2 pt-2">
                    <textarea
                      rows={2}
                      placeholder="Enter verified corrected answer (English)..."
                      value={corrections[q.id]?.en || ''}
                      onChange={(e) =>
                        setCorrections((prev) => ({
                          ...prev,
                          [q.id]: { ...prev[q.id], en: e.target.value, hi: prev[q.id]?.hi || '' },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                    <textarea
                      rows={2}
                      placeholder="Hindi verified answer (optional)..."
                      value={corrections[q.id]?.hi || ''}
                      onChange={(e) =>
                        setCorrections((prev) => ({
                          ...prev,
                          [q.id]: { ...prev[q.id], en: prev[q.id]?.en || '', hi: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => submitReview(q.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Add to Knowledge Base</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verified Knowledge Base */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>Verified Knowledge Base (Active in AI Chatbot)</span>
        </h2>
        <div className="space-y-3">
          {learned.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-900">{item.questionPattern}</span>
                <span className="text-slate-600">Approved by: {item.approvedBy}</span>
              </div>
              <p className="text-xs text-slate-800">{item.verifiedAnswer}</p>
              <p className="text-xs text-slate-600">{item.verifiedAnswerHi}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
