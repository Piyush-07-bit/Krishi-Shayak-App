export interface GovernmentScheme {
  id: string;
  name: string;
  shortName: string;
  category: 'Income Support' | 'Crop Insurance' | 'Credit' | 'Soil & Irrigation' | 'Market';
  summary: string;
  benefit: string;
  eligibility: string;
  howToApply: string;
  portalUrl: string;
}

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    shortName: 'PM-KISAN',
    category: 'Income Support',
    summary: 'Direct income support scheme for eligible landholding farmer families across India.',
    benefit: '₹6,000 per year in three equal instalments of ₹2,000 directly to bank account.',
    eligibility: 'Small and marginal landholding farmer families with Aadhaar-seeded bank account and completed e-KYC.',
    howToApply: 'Register or update e-KYC on pmkisan.gov.in or visit your nearest Common Service Centre (CSC).',
    portalUrl: 'https://pmkisan.gov.in',
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortName: 'PMFBY',
    category: 'Crop Insurance',
    summary: 'Comprehensive crop insurance against natural calamities, pests, and post-harvest losses.',
    benefit: 'Low farmer premium (2% Kharif, 1.5% Rabi, 5% horticultural crops) with full sum insured coverage.',
    eligibility: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
    howToApply: 'Apply via pmfby.gov.in, bank branch, or CSC before the seasonal cut-off date.',
    portalUrl: 'https://pmfby.gov.in',
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    shortName: 'KCC',
    category: 'Credit',
    summary: 'Timely, affordable short-term credit for cultivation, seeds, fertilizers, and allied activities.',
    benefit: 'Crop loans up to ₹3 lakh at subsidised 4% effective interest rate on timely repayment.',
    eligibility: 'All farmers, joint borrowers, tenant farmers, and SHGs engaged in agriculture or animal husbandry.',
    howToApply: 'Submit land records, Aadhaar, and passport photo at any cooperative, regional rural, or commercial bank.',
    portalUrl: 'https://www.myscheme.gov.in',
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card Scheme',
    shortName: 'Soil Health Card',
    category: 'Soil & Irrigation',
    summary: 'Provides crop-wise nutrient and fertilizer recommendations based on soil testing.',
    benefit: 'Free soil nutrient report (N, P, K, pH, micronutrients) reducing excess fertilizer cost.',
    eligibility: 'All farmers across India; soil samples are collected every 2 years.',
    howToApply: 'Contact your village agriculture officer or Krishi Vigyan Kendra (KVK) to submit a soil sample.',
    portalUrl: 'https://soilhealth.dac.gov.in',
  },
  {
    id: 'enam',
    name: 'National Agriculture Market (e-NAM)',
    shortName: 'e-NAM',
    category: 'Market',
    summary: 'Pan-India electronic trading portal networking existing APMC mandis for better price discovery.',
    benefit: 'Transparent online auction, quality assaying, and direct bank settlement.',
    eligibility: 'Farmers bringing produce to e-NAM integrated mandis with bank details and ID proof.',
    howToApply: 'Register free at enam.gov.in or at the e-NAM helpdesk in your local mandi.',
    portalUrl: 'https://enam.gov.in',
  },
  {
    id: 'pmksy',
    name: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)',
    shortName: 'PMKSY (Per Drop More Crop)',
    category: 'Soil & Irrigation',
    summary: 'Promotes micro-irrigation (drip and sprinkler systems) to save water and boost yield.',
    benefit: 'Subsidy of 45% to 55% on drip and sprinkler irrigation equipment.',
    eligibility: 'Farmers with cultivable land and valid land ownership/lease documents.',
    howToApply: 'Apply through your state agriculture/horticulture department portal.',
    portalUrl: 'https://pmksy.gov.in',
  },
];

export function searchSchemes(query?: string, category?: string) {
  const q = (query || '').trim().toLowerCase();
  const cat = (category || '').trim();

  const items = GOVERNMENT_SCHEMES.filter((s) => {
    const matchCat = !cat || cat === 'All' || s.category === cat;
    const matchQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.shortName.toLowerCase().includes(q) ||
      s.summary.toLowerCase().includes(q) ||
      s.benefit.toLowerCase().includes(q) ||
      s.eligibility.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return { items };
}
