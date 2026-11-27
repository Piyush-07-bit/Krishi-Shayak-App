import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, Landmark, Search, Volume2, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GovtScheme } from '../types';
import { speakText } from '../utils/voice';

export const SchemesPage: React.FC = () => {
  const { user, lang } = useApp();
  const [schemes, setSchemes] = useState<GovtScheme[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [acres, setAcres] = useState(String(user?.landAcres ?? 4.5));

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    params.set('acres', acres || '4.5');

    fetch(`/api/schemes?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setSchemes(d.schemes || []);
        if (d.categories) setCategories(d.categories);
      })
      .catch(() => {});
  }, [category, search, acres]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Landmark className="w-6 h-6 text-indigo-700" />
            <span>
              {lang === 'hi'
                ? 'सरकारी कृषि योजनाएं व पात्रता जांच'
                : 'Government Schemes & Eligibility Finder'}
            </span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {lang === 'hi'
              ? 'अपनी भूमि के अनुसार PM-KISAN, फसल बीमा, KCC और सब्सिडी योजनाओं की पात्रता देखें।'
              : 'Search farmer welfare schemes, check instant landholding eligibility, and view required documents.'}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PM-KISAN, loan, solar, drip..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              Land (Acres):
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={acres}
              onChange={(e) => setAcres(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {schemes.map((s) => (
          <div
            key={s.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800">
                    {s.category}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 mt-1.5">
                    {lang === 'hi' ? s.nameHi : s.name}
                  </h2>
                  <p className="text-xs text-slate-500">{s.ministry}</p>
                </div>

                <span
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                    s.eligible
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {s.eligible ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  <span>{s.eligible ? 'Eligible' : 'Check Limit'}</span>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-slate-800 leading-relaxed">
                <span className="font-bold text-emerald-900">Benefit: </span>
                {lang === 'hi' ? s.benefitHi : s.benefit}
              </div>

              <p className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Eligibility: </span>
                {s.eligibility} ({s.eligibilityReason})
              </p>

              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Required Documents:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {s.documents.map((doc) => (
                    <span
                      key={doc}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(lang === 'hi' ? `${s.nameHi}. ${s.benefitHi}` : `${s.name}. ${s.benefit}`, lang)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'सुनें' : 'Read Aloud'}</span>
              </button>

              <a
                href={s.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold"
              >
                <span>Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
