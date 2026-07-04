import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
});

export const DB = {
  chats: 'chats',
  messages: 'messages',
  files: 'files',
  quizzes: 'quizzes',
  flashcards: 'flashcards',
  notes: 'notes',
  analytics_events: 'analytics_events',
  settings: 'settings',
  provider_config: 'provider_config',
} as const;
