export type Language = 'en' | 'hi';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'farmer' | 'expert';
  district: string;
  state: string;
  crops: string[];
  season: 'Kharif' | 'Rabi' | 'Zaid';
  soilType: string;
  landAcres: number;
  farmerCategory: string;
  language: Language;
  lowBandwidth: boolean;
}

export interface SourceLink {
  title: string;
  url: string;
}

export interface QueryRecord {
  id: string;
  userId: string;
  question: string;
  inputType: 'text' | 'voice' | 'image';
  language: string;
  intent: string;
  keywords: string[];
  context: {
    location: string;
    crop: string;
    season: string;
  };
  answer: string;
  answerHi: string;
  sources: SourceLink[];
  provider: string;
  rating: number | null;
  feedbackText: string;
  consentGiven: boolean;
  status: 'resolved' | 'needs_review' | 'expert_verified';
  correctedAnswer: string;
  reviewedBy: string;
  createdAt: string;
}

export interface DiseaseScan {
  id: string;
  userId: string;
  crop: string;
  location: string;
  imageName: string;
  imageUrl: string;
  diseaseName: string;
  diseaseNameHi: string;
  confidence: number;
  severity: 'Low' | 'Moderate' | 'High';
  symptoms: string;
  symptomsHi?: string;
  organicTreatment: string;
  organicTreatmentHi?: string;
  chemicalTreatment: string;
  chemicalTreatmentHi?: string;
  prevention: string;
  preventionHi?: string;
  sources: SourceLink[];
  engine?: string;
  createdAt: string;
}

export interface WeatherDay {
  date: string;
  dayName: string;
  condition: string;
  conditionHi: string;
  tempMax: number;
  tempMin: number;
  rainChance: number;
  windKmh: number;
  humidity: number;
  spraySuitable: boolean;
  advice: string;
  adviceHi: string;
}

export interface MandiPrice {
  id: string;
  commodity: string;
  commodityHi: string;
  variety: string;
  market: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  msp: number | null;
  trend: 'up' | 'down' | 'stable';
  changePct: number;
  unit: string;
  updatedAt: string;
}

export interface GovtScheme {
  id: string;
  name: string;
  nameHi: string;
  category: string;
  ministry: string;
  benefit: string;
  benefitHi: string;
  eligibility: string;
  eligible: boolean;
  eligibilityReason: string;
  documents: string[];
  portalUrl: string;
  howToApply: string;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  date: string;
  activityType: string;
  crop: string;
  notes: string;
  costInr: number;
  yieldKg: number;
}

export interface ForumReply {
  id: string;
  authorName: string;
  authorRole: 'farmer' | 'expert';
  body: string;
  bodyHi: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'farmer' | 'expert';
  location: string;
  crop: string;
  title: string;
  body: string;
  bodyHi: string;
  upvotes: number;
  createdAt: string;
  replies: ForumReply[];
}

export interface ChatMessage {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'farmer' | 'expert';
  location: string;
  text: string;
  textHi: string;
  language: string;
  audioDataUrl: string;
  createdAt: string;
}

export interface LearnedEntry {
  id: string;
  keywords: string[];
  crop: string;
  questionPattern: string;
  verifiedAnswer: string;
  verifiedAnswerHi: string;
  approvedBy: string;
  source: string;
  createdAt: string;
}
