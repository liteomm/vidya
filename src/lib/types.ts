export type Provider =
  | 'gemini-2.5-flash'
  | 'groq'
  | 'deepseek'
  | 'qwen'
  | 'mistral'
  | 'llama'
  | 'gemma'
  | 'phi-4';

export interface ProviderInfo {
  id: Provider;
  label: string;
  model: string;
  tier: 'primary' | 'fallback';
}

export const PROVIDERS: ProviderInfo[] = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', model: 'gemini-2.5-flash', tier: 'primary' },
  { id: 'groq', label: 'Groq', model: 'llama-3.3-70b', tier: 'primary' },
  { id: 'deepseek', label: 'DeepSeek', model: 'deepseek-chat', tier: 'fallback' },
  { id: 'qwen', label: 'Qwen', model: 'qwen-2.5-72b', tier: 'fallback' },
  { id: 'mistral', label: 'Mistral', model: 'mistral-large', tier: 'fallback' },
  { id: 'llama', label: 'Llama', model: 'llama-3.1-70b', tier: 'fallback' },
  { id: 'gemma', label: 'Gemma', model: 'gemma-2-27b', tier: 'fallback' },
  { id: 'phi-4', label: 'Phi-4', model: 'phi-4', tier: 'fallback' },
];

export const PROVIDER_PRIORITY: Provider[] = [
  'gemini-2.5-flash',
  'groq',
  'deepseek',
  'qwen',
  'mistral',
  'llama',
  'gemma',
  'phi-4',
];

export const MAX_ACTIVE_PROVIDERS = 2;

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', flag: '' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', flag: '' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', flag: '' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', flag: '' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', flag: '' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', flag: '' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', flag: '' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', flag: '' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', flag: '' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', flag: '' },
  { code: 'ur', label: 'Urdu', native: 'اردو', flag: '' },
  { code: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', flag: '' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া', flag: '' },
  { code: 'kok', label: 'Konkani', native: 'कोंकणी', flag: '' },
  { code: 'ks', label: 'Kashmiri', native: 'کٲشُر', flag: '' },
  { code: 'mni', label: 'Manipuri', native: 'মৈতৈলোন্', flag: '' },
  { code: 'brx', label: 'Bodo', native: 'बड़ो', flag: '' },
  { code: 'mai', label: 'Maithili', native: 'मैथिली', flag: '' },
  { code: 'sat', label: 'Santhali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', flag: '' },
  { code: 'dgo', label: 'Dogri', native: 'डोगरी', flag: '' },
] as const;

export type LangCode = (typeof LANGUAGES)[number]['code'];

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: Provider;
  language?: string;
  subject?: string;
  created_at: string;
}

export interface Chat {
  id: string;
  title: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  type: 'mcq' | 'truefalse' | 'fill' | 'short' | 'long';
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export type ToolId =
  | 'question-solver'
  | 'ai-teacher'
  | 'teach-me'
  | 'explain-me'
  | 'practice-me'
  | 'test-me'
  | 'revise-me'
  | 'notes-generator'
  | 'quiz-generator'
  | 'flashcards-generator'
  | 'pdf-solver'
  | 'homework-scanner'
  | 'ocr-reader';

export interface Tool {
  id: ToolId;
  label: string;
  desc: string;
  icon: string;
  category: 'ai' | 'content' | 'files';
}
