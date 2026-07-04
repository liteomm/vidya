import { supabase, DB } from './supabase';

// Chat interfaces
export interface ChatInfo {
  id: string;
  title: string;
  pinned: boolean;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  last_message?: string;
  last_message_at?: string;
  ai_model?: string;
  language?: string;
  message_count: number;
}

// Create a brand new chat (instant)
export async function createNewChat(): Promise<ChatInfo> {
  const { data, error } = await supabase
    .from(DB.chats)
    .insert({
      title: 'New Chat',
      pinned: false,
      is_favorite: false,
      message_count: 0,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as ChatInfo;
}

// Ensure chat exists (backward compatible)
export async function ensureChat(title = 'New Chat'): Promise<ChatInfo> {
  const { data, error } = await supabase
    .from(DB.chats)
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (data && !error) return data as ChatInfo;

  const { data: created, error: e } = await supabase
    .from(DB.chats)
    .insert({ title })
    .select()
    .single();

  if (e) throw new Error(e.message);
  return created as ChatInfo;
}

// Rename chat
export async function renameChat(chatId: string, title: string): Promise<void> {
  await supabase
    .from(DB.chats)
    .update({ title, updated_at: new Date().toISOString() })
    .eq('id', chatId);
}

// Auto-generate title from first message
export async function autoTitleChat(chatId: string, firstMessage: string): Promise<void> {
  // Generate title from first 40 chars of message
  const title = firstMessage.slice(0, 40).trim() + (firstMessage.length > 40 ? '...' : '');
  await renameChat(chatId, title || 'New Chat');
}

// Toggle pin status
export async function togglePin(chatId: string, pinned: boolean): Promise<void> {
  await supabase
    .from(DB.chats)
    .update({ pinned, updated_at: new Date().toISOString() })
    .eq('id', chatId);
}

// Toggle favorite status
export async function toggleFavorite(chatId: string, is_favorite: boolean): Promise<void> {
  await supabase
    .from(DB.chats)
    .update({ is_favorite, updated_at: new Date().toISOString() })
    .eq('id', chatId);
}

// Delete single chat (and all messages via cascade)
export async function deleteChat(chatId: string): Promise<void> {
  await supabase.from(DB.chats).delete().eq('id', chatId);
}

// Delete multiple chats
export async function deleteMultipleChats(chatIds: string[]): Promise<void> {
  await supabase.from(DB.chats).delete().in('id', chatIds);
}

// List all chats with metadata
export async function listChats(): Promise<ChatInfo[]> {
  const { data } = await supabase
    .from(DB.chats)
    .select('*')
    .order('pinned', { ascending: false })
    .order('updated_at', { ascending: false });

  return (data as ChatInfo[]) ?? [];
}

// Search chats
export async function searchChats(query: string): Promise<ChatInfo[]> {
  const { data } = await supabase
    .from(DB.chats)
    .select('*')
    .or(`title.ilike.%${query}%,last_message.ilike.%${query}%`)
    .order('updated_at', { ascending: false });

  return (data as ChatInfo[]) ?? [];
}

// Get favorite chats
export async function getFavoriteChats(): Promise<ChatInfo[]> {
  const { data } = await supabase
    .from(DB.chats)
    .select('*')
    .eq('is_favorite', true)
    .order('updated_at', { ascending: false });

  return (data as ChatInfo[]) ?? [];
}

// List messages for a chat
export async function listMessages(chatId: string): Promise<any[]> {
  const { data } = await supabase
    .from(DB.messages)
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });

  return data ?? [];
}

// Add message and update chat metadata
export async function addMessage(
  chatId: string,
  msg: { role: string; content: string; provider?: string; language?: string; subject?: string }
): Promise<any> {
  const { data, error } = await supabase
    .from(DB.messages)
    .insert({ chat_id: chatId, ...msg })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Update chat metadata
  await supabase
    .from(DB.chats)
    .update({
      updated_at: new Date().toISOString(),
      last_message: msg.content.slice(0, 100),
      last_message_at: new Date().toISOString(),
      ai_model: msg.provider,
      language: msg.language,
    })
    .eq('id', chatId);

  // Increment message count
  try {
    await supabase.rpc('increment_message_count', { chat_id: chatId });
  } catch {
    // If RPC doesn't exist, use raw update
    const count = await getMessageCount(chatId);
    await supabase
      .from(DB.chats)
      .update({
        message_count: count + 1
      })
      .eq('id', chatId);
  }

  return data;
}

// Get message count for a chat
async function getMessageCount(chatId: string): Promise<number> {
  const { count } = await supabase
    .from(DB.messages)
    .select('*', { count: 'exact', head: true })
    .eq('chat_id', chatId);

  return count ?? 0;
}

// Export chat as JSON
export async function exportChat(chatId: string): Promise<string> {
  const [chat, messages] = await Promise.all([
    supabase.from(DB.chats).select('*').eq('id', chatId).single(),
    listMessages(chatId),
  ]);

  const exportData = {
    chat: chat.data,
    messages,
    exported_at: new Date().toISOString(),
    app_version: 'VIDYA AI Ultimate X v2.0.0',
  };

  return JSON.stringify(exportData, null, 2);
}

// Settings
export async function loadSetting<T>(key: string, fallback: T): Promise<T> {
  const { data } = await supabase
    .from(DB.settings)
    .select('value')
    .eq('key', key)
    .maybeSingle();

  return (data?.value as T) ?? fallback;
}

export async function saveSetting(key: string, value: unknown): Promise<void> {
  await supabase
    .from(DB.settings)
    .upsert({ key, value, updated_at: new Date().toISOString() });
}

export async function saveSettings(settings: Record<string, unknown>): Promise<void> {
  const entries = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
    updated_at: new Date().toISOString(),
  }));
  await supabase.from(DB.settings).upsert(entries);
}

// Analytics
export async function logAnalytics(
  event_type: string,
  subject: string | null,
  value = 1,
  meta?: Record<string, unknown>
): Promise<void> {
  await supabase.from(DB.analytics_events).insert({ event_type, subject, value, meta });
}

export async function loadAnalytics(): Promise<any[]> {
  const { data } = await supabase.from(DB.analytics_events).select('*');
  return data ?? [];
}

// Files
export async function listFiles(kind?: string): Promise<any[]> {
  let q = supabase.from(DB.files).select('*');
  if (kind) q = q.eq('kind', kind);
  const { data } = await q.order('created_at', { ascending: false });
  return data ?? [];
}

export async function saveFile(f: {
  name: string;
  kind: string;
  mime?: string;
  source?: string;
  content?: string;
  meta?: unknown;
}): Promise<any> {
  const { data, error } = await supabase.from(DB.files).insert(f).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteFile(fileId: string): Promise<void> {
  await supabase.from(DB.files).delete().eq('id', fileId);
}

// Track recent question suggestions to avoid duplicates
const RECENT_SUGGESTIONS_KEY = 'recent_suggestions';

export async function getRecentSuggestions(): Promise<string[]> {
  const data = await loadSetting<string[]>(RECENT_SUGGESTIONS_KEY, []);
  return data || [];
}

export async function addRecentSuggestion(suggestion: string): Promise<void> {
  const recent = await getRecentSuggestions();
  const updated = [suggestion, ...recent.filter(s => s !== suggestion)].slice(0, 20);
  await saveSetting(RECENT_SUGGESTIONS_KEY, updated);
}

// ============================================
// Provider Configuration Management
// ============================================

export interface ProviderConfig {
  id: string;
  provider_id: string;
  api_key?: string;
  api_endpoint?: string;
  is_enabled: boolean;
  priority: number;
  tier: 'primary' | 'fallback';
  daily_quota?: number;
  daily_used: number;
  last_status: 'connected' | 'disconnected' | 'limited' | 'invalid_key' | 'quota_exceeded' | 'network_error';
  last_test_at?: string;
  last_error?: string;
  config: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// Get all provider configurations
export async function getProviderConfigs(): Promise<ProviderConfig[]> {
  const { data, error } = await supabase
    .from(DB.provider_config)
    .select('*')
    .order('priority', { ascending: true });

  if (error) {
    console.error('Failed to load provider configs:', error);
    return [];
  }
  return (data as ProviderConfig[]) ?? [];
}

// Get single provider configuration
export async function getProviderConfig(providerId: string): Promise<ProviderConfig | null> {
  const { data, error } = await supabase
    .from(DB.provider_config)
    .select('*')
    .eq('provider_id', providerId)
    .maybeSingle();

  if (error) {
    console.error('Failed to load provider config:', error);
    return null;
  }
  return data as ProviderConfig | null;
}

// Save provider configuration (including API key)
export async function saveProviderConfig(config: Partial<ProviderConfig> & { provider_id: string }): Promise<void> {
  const { provider_id, ...updates } = config;

  // Get existing config to merge
  const existing = await getProviderConfig(provider_id);

  if (existing) {
    // Update existing
    await supabase
      .from(DB.provider_config)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('provider_id', provider_id);
  } else {
    // Insert new
    await supabase
      .from(DB.provider_config)
      .insert({
        provider_id,
        tier: 'fallback',
        priority: 99,
        is_enabled: true,
        daily_used: 0,
        last_status: 'disconnected',
        config: {},
        ...updates,
      });
  }
}

// Update provider status after test
export async function updateProviderStatus(
  providerId: string,
  status: ProviderConfig['last_status'],
  error?: string
): Promise<void> {
  await supabase
    .from(DB.provider_config)
    .update({
      last_status: status,
      last_test_at: new Date().toISOString(),
      last_error: error || null,
      updated_at: new Date().toISOString(),
    })
    .eq('provider_id', providerId);
}

// Toggle provider enabled state
export async function toggleProviderEnabled(providerId: string, enabled: boolean): Promise<void> {
  await supabase
    .from(DB.provider_config)
    .update({
      is_enabled: enabled,
      updated_at: new Date().toISOString(),
    })
    .eq('provider_id', providerId);
}

// Set provider priority (for Smart Router)
export async function setProviderPriority(providerId: string, priority: number): Promise<void> {
  await supabase
    .from(DB.provider_config)
    .update({
      priority,
      updated_at: new Date().toISOString(),
    })
    .eq('provider_id', providerId);
}

// Increment daily usage
export async function incrementProviderUsage(providerId: string): Promise<void> {
  try {
    await supabase.rpc('increment_provider_usage', { p_id: providerId });
  } catch {
    // Fallback if RPC doesn't exist
    const config = await getProviderConfig(providerId);
    if (config) {
      await supabase
        .from(DB.provider_config)
        .update({ daily_used: (config.daily_used || 0) + 1 })
        .eq('provider_id', providerId);
    }
  }
}

// Reset daily usage (call from scheduled job)
export async function resetDailyUsage(): Promise<void> {
  await supabase
    .from(DB.provider_config)
    .update({ daily_used: 0 })
    .neq('id', '00000000-0000-0000-0000-000000000000'); // Update all
}

// Get enabled providers sorted by priority (for Smart Router)
export async function getEnabledProviders(): Promise<ProviderConfig[]> {
  const { data, error } = await supabase
    .from(DB.provider_config)
    .select('*')
    .eq('is_enabled', true)
    .order('priority', { ascending: true });

  if (error) {
    console.error('Failed to load enabled providers:', error);
    return [];
  }
  return (data as ProviderConfig[]) ?? [];
}

// Delete provider configuration (remove API key)
export async function deleteProviderConfig(providerId: string): Promise<void> {
  await supabase
    .from(DB.provider_config)
    .delete()
    .eq('provider_id', providerId);
}
