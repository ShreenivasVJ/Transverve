export enum AppView {
  DASHBOARD = 'DASHBOARD',
  TRANSLATE = 'TRANSLATE',
  CHAT = 'CHAT',
  TUTOR = 'TUTOR',
  LIVE_VOICE = 'LIVE_VOICE',
  MEDIA = 'MEDIA',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  role: 'STUDENT' | 'PROFESSIONAL' | 'ADMIN';
  email: string;
  avatar: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  originalText?: string; // If translated
  timestamp: Date;
  isSystem?: boolean;
}

export interface TranslationHistoryItem {
  id: string;
  sourceLang: string;
  targetLang: string;
  original: string;
  translated: string;
  date: string;
}

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese (Mandarin)' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ar', name: 'Arabic' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'it', name: 'Italian' },
  { code: 'ru', name: 'Russian' }
];
