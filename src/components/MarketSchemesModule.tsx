import { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Landmark,
  Search,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

interface MarketItem {
  id: string;
  crop: string;
  variety: string;
  market: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  updatedAt: string;
}

interface SchemeItem {
  id: string;
  name: string;
  shortName: string;
  category: string;
  summary: string;
  benefit: string;
  eligibility: string;
  howToApply: string;
  portalUrl: string;
}

export function MarketSchemesModule() {
  const [tab, setTab] = useState<'market' | 'schemes'>('market');
  const [cropFilter, setCropFilter] = useState('');
  const [marketFilter, setMarketFilter] = useState('');
  const [prices, setPrices] = useState<MarketItem[]>([]);
  const [priceNotice, setPriceNotice] = useState('');

  const [schemeQuery, setSchemeQuery] = useState('');
  const [schemeCategory, setSchemeCategory] = useState('All');
  const [schemes, setSchemes] = useState<SchemeItem[]>([]);

  useEffect(() => {
    async function loadPrices() {
      const params = new URLSearchParams();
      if (cropFilter) params.set('crop', cropFilter);
      if (marketFilter) params.set('market', marketFilter);
      const res = await fetch(`/api/market?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { items: MarketItem[]; notice: string };
        setPrices(data.items);
        setPriceNotice(data.notice);
      }
    }
    void loadPrices();
  }, [cropFilter, marketFilter]);

  useEffect(() => {
    async function loadSchemes() {
      const params = new URLSearchParams();
      if (schemeQuery) params.set('q', schemeQuery);
      if (schemeCategory !== 'All') params.set('category', schemeCategory);
      const res = await fetch(`/api/schemes?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { items: SchemeItem[] };
        setSchemes(data.items);
      }
    }
    void loadSchemes();
  }, [schemeQuery, schemeCategory]);

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl bg-white border border-stone-200 p-1 shadow-sm">
        <button
          type="button"
          onClick={() => setTab('market')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            tab === 'market' ? 'bg-brand-700 text-white' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Market Prices (Mandi)
        </button>
        <button
          type="button"
          onClick={() => setTab('schemes')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            tab === 'schemes' ? 'bg-brand-700 text-white' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Government Schemes
        </button>
      </div>

      {tab === 'market' ? (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-stone-900">Mandi Crop Prices</h2>
              <p className="text-xs text-stone-500">Filter by crop or market name</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                placeholder="Filter crop (e.g. Wheat)"
                className="px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
              <input
                type="text"
                value={marketFilter}
                onChange={(e) => setMarketFilter(e.target.value)}
                placeholder="Filter mandi / state"
                className="px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              />
            </div>
          </div>

          {priceNotice && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{priceNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {prices.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-stone-900">{item.crop}</h3>
                    <span className="text-xs text-stone-500">({item.variety})</span>
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {item.market}, {item.state}
                  </p>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Range: ₹{item.minPrice.toLocaleString('en-IN')} – ₹
                    {item.maxPrice.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-brand-800">
                    ₹{item.modalPrice.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-stone-500">{item.unit}</p>
                  <div className="inline-flex items-center gap-1 text-xs font-medium mt-1">
                    {item.trend === 'up' && (
                      <span className="text-brand-700 flex items-center gap-0.5">
                        <TrendingUp className="w-3.5 h-3.5" /> Rising
                      </span>
                    )}
                    {item.trend === 'down' && (
                      <span className="text-red-600 flex items-center gap-0.5">
                        <TrendingDown className="w-3.5 h-3.5" /> Soft
                      </span>
                    )}
                    {item.trend === 'stable' && (
                      <span className="text-stone-500 flex items-center gap-0.5">
                        <Minus className="w-3.5 h-3.5" /> Stable
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-brand-700" />
              <div>
                <h2 className="text-base font-bold text-stone-900">Government Schemes Finder</h2>
                <p className="text-xs text-stone-500">Benefits, eligibility, and application steps</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={schemeQuery}
                  onChange={(e) => setSchemeQuery(e.target.value)}
                  placeholder="Search schemes..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
                />
              </div>
              <select
                value={schemeCategory}
                onChange={(e) => setSchemeCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="All">All Categories</option>
                <option value="Income Support">Income Support</option>
                <option value="Crop Insurance">Crop Insurance</option>
                <option value="Credit">Credit</option>
                <option value="Soil & Irrigation">Soil &amp; Irrigation</option>
                <option value="Market">Market</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemes.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-stone-900 text-sm">{s.name}</h3>
                    <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-100 text-brand-800">
                      {s.category}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">{s.summary}</p>
                  <div className="p-2.5 rounded-lg bg-white border border-stone-200 text-xs space-y-1">
                    <p>
                      <span className="font-semibold text-brand-800">Benefit: </span>
                      {s.benefit}
                    </p>
                    <p>
                      <span className="font-semibold text-stone-800">Eligibility: </span>
                      {s.eligibility}
                    </p>
                    <p>
                      <span className="font-semibold text-stone-800">How to apply: </span>
                      {s.howToApply}
                    </p>
                  </div>
                </div>

                <a
                  href={s.portalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
                >
                  <span>Visit Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
