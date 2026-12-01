import type { ChatMessage, DiaryEntry, FarmerUser, ForumPost, QueryRecord } from '../types';

const KEYS = {
  USER: 'ks_user_v1',
  ACCOUNTS: 'ks_accounts_v1',
  QUERIES: 'ks_queries_v1',
  DIARY: 'ks_diary_v1',
  FORUM: 'ks_forum_v1',
  CHAT: 'ks_chat_v1',
};

export function loadSavedUser(): FarmerUser | null {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? (JSON.parse(raw) as FarmerUser) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: FarmerUser | null) {
  if (!user) {
    localStorage.removeItem(KEYS.USER);
  } else {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  }
}

export interface LocalAccountRecord {
  email: string;
  password: string;
  profile: FarmerUser;
}

export function loadLocalAccounts(): Record<string, LocalAccountRecord> {
  try {
    const raw = localStorage.getItem(KEYS.ACCOUNTS);
    return raw ? (JSON.parse(raw) as Record<string, LocalAccountRecord>) : {};
  } catch {
    return {};
  }
}

export function saveLocalAccount(account: LocalAccountRecord) {
  const all = loadLocalAccounts();
  all[account.email.toLowerCase()] = account;
  localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(all));
}

export function loadQueries(userId: string): QueryRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.QUERIES);
    const all = raw ? (JSON.parse(raw) as QueryRecord[]) : [];
    return all.filter((q) => q.userId === userId);
  } catch {
    return [];
  }
}

export function saveQueryRecord(record: QueryRecord) {
  try {
    const raw = localStorage.getItem(KEYS.QUERIES);
    const all = raw ? (JSON.parse(raw) as QueryRecord[]) : [];
    const next = [record, ...all.filter((q) => q.id !== record.id)].slice(0, 50);
    localStorage.setItem(KEYS.QUERIES, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

export function updateQueryRating(queryId: string, rating: 'good' | 'needs_review') {
  try {
    const raw = localStorage.getItem(KEYS.QUERIES);
    const all = raw ? (JSON.parse(raw) as QueryRecord[]) : [];
    const next = all.map((q) => (q.id === queryId ? { ...q, rating } : q));
    localStorage.setItem(KEYS.QUERIES, JSON.stringify(next));
  } catch {
    // ignore
  }
}

const DEFAULT_DIARY_ENTRIES: Omit<DiaryEntry, 'userId'>[] = [
  {
    id: 'diary-seed-1',
    activity: 'Irrigation',
    crop: 'Wheat',
    field: 'Field 1',
    notes: 'First CRI stage irrigation completed.',
    entryDate: new Date().toISOString().slice(0, 10),
  },
  {
    id: 'diary-seed-2',
    activity: 'Sowing',
    crop: 'Wheat',
    field: 'North Field',
    notes: 'Sown HD-2967 variety.',
    entryDate: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
  },
  {
    id: 'diary-seed-3',
    activity: 'Fertiliser',
    crop: 'Mustard',
    field: 'Field 2',
    notes: 'Applied basal dose.',
    entryDate: new Date(Date.now() - 86400000 * 7).toISOString().slice(0, 10),
  },
];

export function loadDiaryEntries(userId: string): DiaryEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.DIARY);
    if (!raw) {
      return DEFAULT_DIARY_ENTRIES.map((e) => ({ ...e, userId }));
    }
    const all = JSON.parse(raw) as DiaryEntry[];
    const userEntries = all.filter((e) => e.userId === userId);
    return userEntries.length > 0 ? userEntries : DEFAULT_DIARY_ENTRIES.map((e) => ({ ...e, userId }));
  } catch {
    return DEFAULT_DIARY_ENTRIES.map((e) => ({ ...e, userId }));
  }
}

export function saveDiaryEntries(userId: string, entries: DiaryEntry[]) {
  try {
    const raw = localStorage.getItem(KEYS.DIARY);
    const all = raw ? (JSON.parse(raw) as DiaryEntry[]) : [];
    const others = all.filter((e) => e.userId !== userId);
    localStorage.setItem(KEYS.DIARY, JSON.stringify([...entries, ...others]));
  } catch {
    // ignore
  }
}

const DEFAULT_FORUM_POSTS: ForumPost[] = [
  {
    id: 'fp-1',
    authorId: 'farmer-ramesh',
    authorName: 'Ramesh Kumar',
    title: 'What is the recommended irrigation interval for wheat?',
    body: 'My wheat crop is 25 days old in loamy soil. Should I irrigate now or wait another week?',
    likes: 4,
    postedAt: '2 hours ago',
    replies: [
      {
        id: 'rep-1',
        authorName: 'Suresh Patel',
        body: '21–25 days is the CRI stage—very important! Irrigate lightly now if there is no rain forecast.',
        postedAt: '1 hour ago',
      },
    ],
  },
  {
    id: 'fp-2',
    authorId: 'farmer-sunita',
    authorName: 'Sunita Devi',
    title: 'Has anyone tried organic compost for mustard crops?',
    body: 'Looking for feedback on using vermicompost and neem cake before sowing mustard.',
    likes: 7,
    postedAt: 'Yesterday',
    replies: [],
  },
];

export function loadForumPosts(): ForumPost[] {
  try {
    const raw = localStorage.getItem(KEYS.FORUM);
    return raw ? (JSON.parse(raw) as ForumPost[]) : DEFAULT_FORUM_POSTS;
  } catch {
    return DEFAULT_FORUM_POSTS;
  }
}

export function saveForumPosts(posts: ForumPost[]) {
  localStorage.setItem(KEYS.FORUM, JSON.stringify(posts));
}

const DEFAULT_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'cm-1',
    userId: 'farmer-amit',
    senderName: 'Amit',
    text: 'Namaste, how is the wheat crop this week?',
    hindiText: 'नमस्ते, इस सप्ताह गेहूँ की फसल कैसी है?',
    sentAt: '09:30 AM',
  },
  {
    id: 'cm-2',
    userId: 'farmer-meena',
    senderName: 'Meena',
    text: 'The wheat is growing well after light irrigation.',
    hindiText: 'हल्की सिंचाई के बाद गेहूँ की फसल अच्छी बढ़ रही है।',
    sentAt: '09:34 AM',
  },
];

export function loadChatMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(KEYS.CHAT);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : DEFAULT_CHAT_MESSAGES;
  } catch {
    return DEFAULT_CHAT_MESSAGES;
  }
}

export function saveChatMessages(messages: ChatMessage[]) {
  localStorage.setItem(KEYS.CHAT, JSON.stringify(messages.slice(-100)));
}
