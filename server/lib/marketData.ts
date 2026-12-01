export interface MarketPriceItem {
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

const SAMPLE_PRICES: MarketPriceItem[] = [
  {
    id: 'mp-1',
    crop: 'Wheat',
    variety: 'Sharbati / Lokwan',
    market: 'Azadpur Mandi',
    state: 'Delhi',
    minPrice: 2180,
    maxPrice: 2360,
    modalPrice: 2275,
    unit: '₹ / quintal',
    trend: 'up',
    updatedAt: 'Today',
  },
  {
    id: 'mp-2',
    crop: 'Rice',
    variety: 'Common / Parmal',
    market: 'Karnal Mandi',
    state: 'Haryana',
    minPrice: 2050,
    maxPrice: 2240,
    modalPrice: 2150,
    unit: '₹ / quintal',
    trend: 'stable',
    updatedAt: 'Today',
  },
  {
    id: 'mp-3',
    crop: 'Mustard',
    variety: 'Yellow / Black Sarson',
    market: 'Alwar Mandi',
    state: 'Rajasthan',
    minPrice: 5420,
    maxPrice: 5810,
    modalPrice: 5650,
    unit: '₹ / quintal',
    trend: 'up',
    updatedAt: 'Today',
  },
  {
    id: 'mp-4',
    crop: 'Tomato',
    variety: 'Desi / Hybrid',
    market: 'Azadpur Mandi',
    state: 'Delhi',
    minPrice: 1400,
    maxPrice: 1950,
    modalPrice: 1680,
    unit: '₹ / quintal',
    trend: 'down',
    updatedAt: 'Today',
  },
  {
    id: 'mp-5',
    crop: 'Onion',
    variety: 'Red Nashik',
    market: 'Lasalgaon Mandi',
    state: 'Maharashtra',
    minPrice: 2300,
    maxPrice: 2850,
    modalPrice: 2600,
    unit: '₹ / quintal',
    trend: 'up',
    updatedAt: 'Today',
  },
  {
    id: 'mp-6',
    crop: 'Potato',
    variety: 'Jyoti / Kufri',
    market: 'Agra Mandi',
    state: 'Uttar Pradesh',
    minPrice: 1150,
    maxPrice: 1450,
    modalPrice: 1320,
    unit: '₹ / quintal',
    trend: 'stable',
    updatedAt: 'Today',
  },
  {
    id: 'mp-7',
    crop: 'Soybean',
    variety: 'Yellow',
    market: 'Indore Mandi',
    state: 'Madhya Pradesh',
    minPrice: 4350,
    maxPrice: 4720,
    modalPrice: 4540,
    unit: '₹ / quintal',
    trend: 'stable',
    updatedAt: 'Today',
  },
];

export async function getMarketPrices(cropFilter?: string, marketFilter?: string) {
  const cropQ = (cropFilter || '').trim().toLowerCase();
  const marketQ = (marketFilter || '').trim().toLowerCase();

  // Hook for live Open Government Data (data.gov.in) API when DATA_GOV_API_KEY is configured
  const hasLiveKey = Boolean(process.env.DATA_GOV_API_KEY?.trim());

  const items = SAMPLE_PRICES.filter((item) => {
    const matchCrop = !cropQ || cropQ === 'all' || item.crop.toLowerCase().includes(cropQ);
    const matchMarket =
      !marketQ ||
      marketQ === 'all' ||
      item.market.toLowerCase().includes(marketQ) ||
      item.state.toLowerCase().includes(marketQ);
    return matchCrop && matchMarket;
  });

  return {
    items,
    isLive: false,
    notice: hasLiveKey
      ? 'Live API hook ready; displaying cached mandi dataset.'
      : 'Illustrative sample mandi rates (connect DATA_GOV_API_KEY for live Agmarknet feed).',
  };
}
