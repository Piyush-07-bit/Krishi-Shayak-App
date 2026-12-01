import { GoogleGenerativeAI } from '@google/generative-ai';

export interface DiseaseRequestPayload {
  crop: string;
  location?: string;
  imageBase64?: string;
  mimeType?: string;
}

export interface DiseaseResponsePayload {
  crop: string;
  probableDisease: string;
  confidence: number;
  severity: 'Low' | 'Moderate' | 'High';
  lowConfidenceWarning: boolean;
  organicOptions: string[];
  chemicalOptions: string[];
  preventionTips: string[];
  isSimulated: boolean;
  notice: string;
}

const SIMULATED_PROFILES: Record<string, Omit<DiseaseResponsePayload, 'crop' | 'isSimulated' | 'notice'>> = {
  wheat: {
    probableDisease: 'Leaf Yellowing / Suspected Yellow Rust',
    confidence: 0.72,
    severity: 'Moderate',
    lowConfidenceWarning: false,
    organicOptions: [
      'Check soil drainage first; remove stagnant water if field is waterlogged.',
      'Apply neem-based bio-spray (Azadirachtin 1500 ppm) as a preventive foliar cover.',
    ],
    chemicalOptions: [
      'If yellow-orange pustules appear in stripes, spray Propiconazole 25% EC (1 ml/litre water).',
      'If uniform yellowing without pustules, top-dress recommended urea after light irrigation.',
    ],
    preventionTips: [
      'Use rust-resistant wheat varieties in the next sowing season.',
      'Inspect lower leaves weekly during cool, humid mornings.',
    ],
  },
  rice: {
    probableDisease: 'Rice Leaf Blast (Magnaporthe oryzae)',
    confidence: 0.76,
    severity: 'Moderate',
    lowConfidenceWarning: false,
    organicOptions: [
      'Spray Pseudomonas fluorescens (10 g/litre) during early lesion stage.',
      'Avoid excessive nitrogenous fertilizer application.',
    ],
    chemicalOptions: [
      'Spray Tricyclazole 75% WP (0.6 g/litre water) as per KAU/ICAR guidelines.',
    ],
    preventionTips: [
      'Treat seeds with bio-agents before nursery sowing.',
      'Maintain proper plant spacing for air circulation.',
    ],
  },
  mustard: {
    probableDisease: 'Alternaria Blight / Aphid Stress',
    confidence: 0.64,
    severity: 'Low',
    lowConfidenceWarning: true,
    organicOptions: [
      'Spray Neem Seed Kernel Extract (NSKE 5%) to deter aphids and early fungal spread.',
    ],
    chemicalOptions: [
      'Apply Mancozeb 75% WP (2 g/litre) for Alternaria spots if confirmed by an expert.',
    ],
    preventionTips: [
      'Remove infected lower leaves and practice crop rotation.',
    ],
  },
  tomato: {
    probableDisease: 'Early Blight (Alternaria solani)',
    confidence: 0.78,
    severity: 'Moderate',
    lowConfidenceWarning: false,
    organicOptions: [
      'Prune infected lower leaves and apply Trichoderma-enriched compost around roots.',
    ],
    chemicalOptions: [
      'Spray Copper Oxychloride (2.5 g/litre) or Mancozeb 75% WP (2 g/litre) at 10-day intervals.',
    ],
    preventionTips: [
      'Avoid overhead irrigation and use mulching to prevent soil splash.',
    ],
  },
};

export async function analyzePlantDisease(
  payload: DiseaseRequestPayload
): Promise<DiseaseResponsePayload> {
  const crop = (payload.crop || 'Wheat').trim();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey && payload.imageBase64) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const base64Data = payload.imageBase64.replace(/^data:image\/\w+;base64,/, '');

      const prompt = [
        `You are an agricultural plant pathology assistant. Analyze this leaf image for crop "${crop}" in "${payload.location || 'India'}".`,
        'Return ONLY valid JSON with these exact keys:',
        '{ "probableDisease": string, "confidence": number (0 to 1), "severity": "Low"|"Moderate"|"High", "organicOptions": string[], "chemicalOptions": string[], "preventionTips": string[] }',
      ].join('\n');

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: payload.mimeType || 'image/jpeg',
          },
        },
      ]);

      const rawText = result.response.text().replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(rawText) as Omit<
        DiseaseResponsePayload,
        'crop' | 'lowConfidenceWarning' | 'isSimulated' | 'notice'
      >;
      const confidence = Math.min(0.99, Math.max(0.1, Number(parsed.confidence) || 0.65));

      return {
        crop,
        probableDisease: parsed.probableDisease || 'Possible Leaf Stress',
        confidence,
        severity: parsed.severity || 'Moderate',
        lowConfidenceWarning: confidence < 0.7,
        organicOptions: parsed.organicOptions ?? [],
        chemicalOptions: parsed.chemicalOptions ?? [],
        preventionTips: parsed.preventionTips ?? [],
        isSimulated: false,
        notice:
          confidence < 0.7
            ? 'Confidence is below threshold (70%). Please consult a local agriculture officer before treatment.'
            : 'Preliminary AI vision assessment. Confirm with a local agriculture officer before applying chemicals.',
      };
    } catch (err) {
      console.error('Gemini Vision fallback:', err);
    }
  }

  const key = crop.toLowerCase();
  const profile = SIMULATED_PROFILES[key] ?? {
    probableDisease: `Possible Leaf Stress / Nutrient Deficiency (${crop})`,
    confidence: 0.62,
    severity: 'Low' as const,
    lowConfidenceWarning: true,
    organicOptions: [
      'Inspect soil moisture and apply neem oil (3 ml/litre) if early pest activity is visible.',
    ],
    chemicalOptions: [
      'Consult a local agriculture officer before selecting a targeted fungicide or pesticide.',
    ],
    preventionTips: [
      'Avoid over-irrigation and monitor nearby plants for spreading symptoms.',
    ],
  };

  return {
    crop,
    ...profile,
    isSimulated: true,
    notice:
      'Simulated prototype diagnosis (awaiting trained field CNN model or GEMINI_API_KEY). Confirm with a local agriculture officer before treatment.',
  };
}
