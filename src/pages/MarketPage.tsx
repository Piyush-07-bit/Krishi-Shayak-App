import React, { useEffect, useState } from 'react';
import { IndianRupee, Search, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MandiPrice } from '../types';

export const MarketPage: React.FC = () => {
  const { lang } = useApp();
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [states, setStates] = useState<string[]>(['All']);
  const [commodities, setCommodities] = useState<string[]>(['All']);
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCommodity, setSelectedCommodity] = useState('All');
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedState !== 'All') params.set('state', selectedState);
    if (selectedCommodity !== 'All') params.set('commodity', selectedCommodity);
    if (search.trim()) params.set('search', search.trim());

    fetch(`/api/market?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setPrices(d.prices || []);
        if (d.filters?.states) setStates(d.filters.states);
        if (d.filters?.commodities) setCommodities(d.filters.commodities);
        setSource(d.source || '');
      })
      .catch(() => {});
  }, [selectedState, selectedCommodity, search]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-6 h-6 text-amber-600" />
              <span>
                {lang === 'hi' ? 'मंडी भाव व MSP तुलना' : 'Mandi Market Prices & MSP'}
              </span>
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {source} • {lang === 'hi' ? 'फ़सल बेचने से पहले ताज़ा दरें देखें।' : 'Filter by state, crop, or mandi name.'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'hi' ? 'मंडी या फसल खोजें...' : 'Search crop, district, mandi...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                State: {s}
              </option>
            ))}
          </select>
          <select
            value={selectedCommodity}
            onChange={(e) => setSelectedCommodity(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {commodities.map((c) => (
              <option key={c} value={c}>
                Crop: {c}
              </option>
            ))}
          </select>
        </div>

        {/* Table / Cards */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-3">Commodity</th>
                <th className="py-3 px-3">Mandi / State</th>
                <th className="py-3 px-3">Min–Max</th>
                <th className="py-3 px-3">Modal Price</th>
                <th className="py-3 px-3">MSP</th>
                <th className="py-3 px-3">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prices.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">
                      {lang === 'hi' ? p.commodityHi : p.commodity}
                    </div>
                    <div className="text-xs text-slate-500">{p.variety}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800">{p.market}</div>
                    <div className="text-xs text-slate-500">
                      {p.district}, {p.state}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    ₹{p.minPrice} – ₹{p.maxPrice}
                  </td>
                  <td className="py-3 px-3 font-extrabold text-emerald-700">
                    ₹{p.modalPrice} <span className="text-[11px] font-normal text-slate-500">/qtl</span>
                  </td>
                  <td className="py-3 px-3 text-xs font-semibold text-slate-700">
                    {p.msp ? `₹${p.msp}` : '—'}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                        p.trend === 'up'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.trend === 'down'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p.trend === 'up' && <TrendingUp className="w-3.5 h-3.5" />}
                      {p.trend === 'down' && <TrendingDown className="w-3.5 h-3.5" />}
                      {p.trend === 'stable' && <Minus className="w-3.5 h-3.5" />}
                      {p.changePct >= 0 ? `+${p.changePct}%` : `${p.changePct}%`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {prices.length === 0 && (
            <div className="text-center py-8 text-sm text-slate-500">
              No mandi records matched your filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
