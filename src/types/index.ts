export type LanguageCode = 'en' | 'hi';
export type SeasonType = 'Kharif' | 'Rabi' | 'Zaid';

export interface FarmerUser {
  uid: string;
  name: string;
  email: string;
  mobile?: string;
  location: string;
  mainCrop: string;
  season: SeasonType;
  language: LanguageCode;
  consentToStore: boolean;
}

export interface QueryRecord {
  id: string;
  userId: string;
  inputType: 'text' | 'voice' | 'image';
  questionText: string;
  createdAt: string;
  answerText: string;
  intent: string;
  provider: 'gemini' | 'ollama' | 'fallback';
  isFallback: boolean;
  sources: Array<{
    title: string;
    source: string;
    sourceUrl: string;
    similarity: number;
  }>;
  rating: 'good' | 'needs_review' | null;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  activity: 'Sowing' | 'Irrigation' | 'Fertiliser' | 'Spraying' | 'Weeding' | 'Harvest';
  crop: string;
  field: string;
  notes?: string;
  entryDate: string;
}

export interface ForumReply {
  id: string;
  authorName: string;
  body: string;
  postedAt: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  likes: number;
  replies: ForumReply[];
  postedAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  senderName: string;
  text: string;
  hindiText?: string;
  voiceDataUrl?: string;
  sentAt: string;
}
