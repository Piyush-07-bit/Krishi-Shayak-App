export interface KnowledgePassage {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  crop: string;
  topic: 'disease' | 'weather' | 'price' | 'scheme' | 'general';
  content: string;
  hindiSummary: string;
}

export const KNOWLEDGE_BASE: KnowledgePassage[] = [
  {
    id: 'icar-wheat-yellow-rust',
    title: 'Wheat Leaf Yellowing & Yellow Rust Management',
    source: 'ICAR — Indian Institute of Wheat and Barley Research',
    sourceUrl: 'https://icar.org.in',
    crop: 'wheat',
    topic: 'disease',
    content:
      'Yellowing of lower leaves in wheat can result from nitrogen deficiency, waterlogging, or yellow rust (Puccinia striiformis). First check soil moisture and inspect the underside of leaves for yellow-orange powdery pustules arranged in stripes. For nutrient deficiency, apply top-dressed urea after light irrigation; for yellow rust, spray Propiconazole 25% EC (1 ml per litre of water) as per ICAR guidelines.',
    hindiSummary:
      'गेहूँ की निचली पत्तियाँ पीली पड़ने के कई कारण हो सकते हैं, जैसे नाइट्रोजन (पोषक तत्व) की कमी, जलभराव या पीला रतुआ (येलो रस्ट)। पहले खेत की नमी और पत्तियों के निचले हिस्से पर पीले धब्बों की जाँच करें। यदि जलभराव है तो निकासी करें; पीला रतुआ दिखने पर ICAR के अनुसार प्रोपिकोनाज़ोल 25% EC (1 मिली/लीटर पानी) का छिड़काव करें।'
  },
  {
    id: 'icar-wheat-irrigation',
    title: 'Critical Irrigation Stages for Wheat',
    source: 'ICAR — Crop Production Guidelines',
    sourceUrl: 'https://icar.org.in',
    crop: 'wheat',
    topic: 'general',
    content:
      'Wheat requires 4 to 6 irrigations depending on soil type and winter rainfall. The Crown Root Initiation (CRI) stage at 20–25 days after sowing is the most critical stage. Subsequent irrigations are recommended at tillering (40–45 days), late jointing (60–65 days), flowering (80–85 days), and milking/dough stages (100–120 days).',
    hindiSummary:
      'गेहूँ की फसल में 4 से 6 सिंचाई की आवश्यकता होती है। बुवाई के 20–25 दिन बाद क्राउन रूट इनिशिएशन (CRI) अवस्था सबसे महत्वपूर्ण है। इसके बाद कल्ले निकलने (40–45 दिन), गांठ बनने (60–65 दिन), फूल आने (80–85 दिन) और दाने भरने (100–120 दिन) पर सिंचाई करें।'
  },
  {
    id: 'kau-rice-blast',
    title: 'Rice Blast and Bacterial Leaf Blight Control',
    source: 'KAU — Package of Practices Recommendations',
    sourceUrl: 'https://kau.in',
    crop: 'rice',
    topic: 'disease',
    content:
      'Rice blast causes spindle-shaped spots with grey centres and brown margins on leaves. Avoid excess nitrogenous fertilizers. Use resistant varieties, treat seeds with Pseudomonas fluorescens (10 g/kg seed) as an organic option, or spray Tricyclazole 75% WP (0.6 g/litre) when early lesions appear.',
    hindiSummary:
      'धान का झोंका रोग (ब्लास्ट) पत्तियों पर आँख के आकार के धब्बे बनाता है। अधिक यूरिया से बचें। जैविक उपचार के लिए स्यूडोमोनास फ्लोरेसेंस (10 ग्राम/किलो बीज) से बीजोपचार करें या प्रारंभिक लक्षण दिखने पर ट्राइसाइक्लाज़ोल 75% WP (0.6 ग्राम/लीटर) का छिड़काव करें।'
  },
  {
    id: 'icar-mustard-aphids',
    title: 'Mustard Aphid Integrated Pest Management',
    source: 'ICAR — Directorate of Rapeseed-Mustard Research',
    sourceUrl: 'https://icar.org.in',
    crop: 'mustard',
    topic: 'disease',
    content:
      'Mustard aphids (Lipaphis erysimi) cluster on tender shoots and pods during cloudy weather. Timely sowing before mid-October reduces infestation. For organic management, spray Neem Seed Kernel Extract (NSKE 5%) or Azadirachtin 1500 ppm. If infestation crosses the economic threshold (20–25 aphids per 10 cm shoot), apply Imidacloprid 17.8% SL (0.5 ml/litre).',
    hindiSummary:
      'सरसों में माहू (चेपा) का प्रकोप बादल वाले मौसम में बढ़ता है। जैविक नियंत्रण के लिए नीम के अर्क (NSKE 5%) का छिड़काव करें। अधिक प्रकोप होने पर इमिडाक्लोप्रिड 17.8% SL (0.5 मिली/लीटर पानी) का प्रयोग करें।'
  },
  {
    id: 'icar-tomato-blight',
    title: 'Early and Late Blight in Tomato',
    source: 'ICAR — Horticultural Crop Protection',
    sourceUrl: 'https://icar.org.in',
    crop: 'tomato',
    topic: 'disease',
    content:
      'Early blight shows concentric dark rings on older leaves, while late blight produces water-soaked lesions that turn brown-black in humid weather. Remove infected lower leaves, avoid overhead irrigation, and spray Copper Oxychloride (2.5 g/litre) or Mancozeb 75% WP (2 g/litre) at 10-day intervals.',
    hindiSummary:
      'टमाटर में अगेती व पछेती झुलसा रोग नमी वाले मौसम में तेजी से फैलता है। संक्रमित निचली पत्तियाँ हटाएँ, ऊपर से सिंचाई न करें और कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) या मैंकोज़ेब (2 ग्राम/लीटर) का छिड़काव करें।'
  },
  {
    id: 'weather-spray-advisory',
    title: 'Weather-Based Spraying & Irrigation Advisory',
    source: 'ICAR — Agrometeorology Advisory',
    sourceUrl: 'https://icar.org.in',
    crop: 'general',
    topic: 'weather',
    content:
      'Avoid spraying pesticides or foliar fertilizers when rainfall is forecast within 24 hours or wind speed exceeds 15 km/h, as runoff wastes chemicals and reduces efficacy. Schedule irrigation in early morning or late evening to minimize evaporation loss.',
    hindiSummary:
      'यदि अगले 24 घंटों में बारिश की संभावना हो या तेज हवा (15 किमी/घंटा से अधिक) चल रही हो, तो कीटनाशक का छिड़काव न करें। वाष्पीकरण से बचने के लिए सिंचाई सुबह या शाम के समय करें।'
  },
  {
    id: 'pm-kisan-scheme',
    title: 'PM-KISAN Income Support & Farmer Schemes',
    source: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    sourceUrl: 'https://pmkisan.gov.in',
    crop: 'general',
    topic: 'scheme',
    content:
      'Under PM-KISAN, eligible landholding farmer families receive ₹6,000 per year in three equal instalments of ₹2,000 directly into Aadhaar-seeded bank accounts. Farmers can check status, complete e-KYC, or register via the official PM-KISAN portal or Common Service Centres (CSC).',
    hindiSummary:
      'पीएम-किसान योजना के तहत पात्र किसान परिवारों को ₹6,000 प्रति वर्ष (₹2,000 की तीन किस्तों में) सीधे बैंक खाते में दिए जाते हैं। किसान आधिकारिक पोर्टल या जनसेवा केंद्र (CSC) पर ई-केवाईसी और स्थिति की जाँच कर सकते हैं।'
  },
  {
    id: 'enam-market-advisory',
    title: 'Mandi Price Discovery and e-NAM Selling',
    source: 'Open Government Data Platform & e-NAM',
    sourceUrl: 'https://data.gov.in',
    crop: 'general',
    topic: 'price',
    content:
      'Farmers can compare daily modal prices across nearby mandis before transporting produce. Cleaning, grading, and moisture reduction (below 12% for grains) fetch higher modal rates. Registration on e-NAM allows transparent bidding across multiple buyers.',
    hindiSummary:
      'फसल बेचने से पहले आसपास की मंडियों के भाव की तुलना करें। अनाज की सफाई, ग्रेडिंग और नमी (12% से कम) बनाए रखने से मंडी में बेहतर मूल्य मिलता है। e-NAM पोर्टल से पारदर्शी बोली में भाग लिया जा सकता है।'
  },
];

export type QueryIntent = 'disease' | 'weather' | 'price' | 'scheme' | 'general';

/**
 * Tokenize text into normalized terms for cosine similarity (Section 5.5.2).
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

/**
 * Compute cosine similarity sim(q, d) = (q · d) / (||q|| ||d||) (Eq. 5.1).
 */
export function cosineSimilarity(queryText: string, docText: string): number {
  const qTokens = tokenize(queryText);
  const dTokens = tokenize(docText);
  if (qTokens.length === 0 || dTokens.length === 0) return 0;

  const qFreq = new Map<string, number>();
  const dFreq = new Map<string, number>();
  for (const t of qTokens) qFreq.set(t, (qFreq.get(t) ?? 0) + 1);
  for (const t of dTokens) dFreq.set(t, (dFreq.get(t) ?? 0) + 1);

  let dot = 0;
  for (const [term, qCount] of qFreq.entries()) {
    const dCount = dFreq.get(term) ?? 0;
    dot += qCount * dCount;
  }

  let qNormSq = 0;
  for (const v of qFreq.values()) qNormSq += v * v;
  let dNormSq = 0;
  for (const v of dFreq.values()) dNormSq += v * v;

  const denom = Math.sqrt(qNormSq) * Math.sqrt(dNormSq);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Detect whether the query is in Hindi (Devanagari) or English.
 */
export function detectLanguage(text: string): 'hi' | 'en' {
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  if (hasDevanagari) return 'hi';
  const hindiWords = /\b(kya|kaise|fasal|gehu|dhan|sarson|keeda|rog|barish|mausam|mandi|bhav|yojana|kisan)\b/i;
  return hindiWords.test(text) ? 'hi' : 'en';
}

/**
 * Extract intent and keywords as described in Algorithm 5.1 step 4.
 */
export function detectIntent(text: string): { intent: QueryIntent; keywords: string[] } {
  const lower = text.toLowerCase();
  const intentRules: Array<{ intent: QueryIntent; pattern: RegExp }> = [
    {
      intent: 'disease',
      pattern: /(yellow|rust|blight|spot|pest|aphid|insect|disease|fungus|rot|wilt|leaf|spray|pesticide|पीली|पीला|रोग|कीट|कीड़ा|धब्बे|पत्ती|पत्तियाँ|छिड़काव|झुलसा|माहू)/i,
    },
    {
      intent: 'weather',
      pattern: /(weather|rain|forecast|temperature|humidity|wind|storm|irrigation|barish|mausam|मौसम|बारिश|तापमान|सिंचाई|हवा)/i,
    },
    {
      intent: 'price',
      pattern: /(price|mandi|rate|sell|quintal|market|msp|bhav|मंडी|भाव|दाम|कीमत|बेचना)/i,
    },
    {
      intent: 'scheme',
      pattern: /(scheme|subsidy|pm-kisan|pmkisan|pmfby|insurance|loan|kcc|yojana|योजना|सब्सिडी|बीमा|किस्त|पीएम-किसान)/i,
    },
  ];

  let matchedIntent: QueryIntent = 'general';
  for (const rule of intentRules) {
    if (rule.pattern.test(lower)) {
      matchedIntent = rule.intent;
      break;
    }
  }

  const keywords = Array.from(new Set(tokenize(text))).slice(0, 8);
  return { intent: matchedIntent, keywords };
}

/**
 * Retrieve top-k knowledge passages using cosine similarity + crop/intent boost.
 */
export function retrieveKnowledge(
  query: string,
  crop?: string,
  intent?: QueryIntent,
  topK = 2
): Array<KnowledgePassage & { score: number }> {
  const enrichedQuery = [query, crop ?? ''].join(' ').trim();
  const scored = KNOWLEDGE_BASE.map((passage) => {
    const docText = `${passage.title} ${passage.crop} ${passage.content} ${passage.hindiSummary}`;
    let score = cosineSimilarity(enrichedQuery, docText);
    if (crop && passage.crop.toLowerCase() === crop.toLowerCase()) {
      score += 0.2;
    }
    if (intent && passage.topic === intent) {
      score += 0.15;
    }
    return { ...passage, score: Number(score.toFixed(4)) };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
