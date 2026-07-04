// AI Provider Configuration with Real API Support

export interface AIProviderConfig {
  id: string;
  name: string;
  endpoint: string;
  authHeader: string;
  modelParam: string;
  defaultModel: string;
  maxTokens: number;
  supportsSystemPrompt: boolean;
}

export const AI_PROVIDERS: AIProviderConfig[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Google Gemini 2.5 Flash',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    authHeader: 'x-goog-api-key',
    modelParam: 'model',
    defaultModel: 'gemini-2.5-flash',
    maxTokens: 8192,
    supportsSystemPrompt: true,
  },
  {
    id: 'gpt-4.1',
    name: 'OpenAI GPT-4.1',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    authHeader: 'Authorization',
    modelParam: 'model',
    defaultModel: 'gpt-4-turbo-preview',
    maxTokens: 4096,
    supportsSystemPrompt: true,
  },
  {
    id: 'groq',
    name: 'Groq Llama 4',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    authHeader: 'Authorization',
    modelParam: 'model',
    defaultModel: 'llama-3.3-70b-versatile',
    maxTokens: 4096,
    supportsSystemPrompt: true,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek V3',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    authHeader: 'Authorization',
    modelParam: 'model',
    defaultModel: 'deepseek-chat',
    maxTokens: 4096,
    supportsSystemPrompt: true,
  },
  {
    id: 'qwen',
    name: 'Qwen 3',
    endpoint: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
    authHeader: 'Authorization',
    modelParam: 'model',
    defaultModel: 'qwen-max',
    maxTokens: 4096,
    supportsSystemPrompt: true,
  },
  {
    id: 'mistral',
    name: 'Mistral Large',
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
    authHeader: 'Authorization',
    modelParam: 'model',
    defaultModel: 'mistral-large-latest',
    maxTokens: 4096,
    supportsSystemPrompt: true,
  },
  {
    id: 'cohere',
    name: 'Cohere Command R+',
    endpoint: 'https://api.cohere.ai/v1/chat',
    authHeader: 'Authorization',
    modelParam: 'model',
    defaultModel: 'command-r-plus',
    maxTokens: 4096,
    supportsSystemPrompt: true,
  },
];

export const PROVIDER_PRIORITY = [
  'gemini-2.5-flash',
  'gpt-4.1',
  'groq',
  'deepseek',
  'qwen',
  'mistral',
  'cohere',
];

// Test API connection
export async function testProviderConnection(
  providerId: string,
  apiKey: string,
  customEndpoint?: string
): Promise<{ success: boolean; status: string; error?: string; latency?: number }> {
  const provider = AI_PROVIDERS.find(p => p.id === providerId);
  if (!provider) {
    return { success: false, status: 'invalid', error: 'Unknown provider' };
  }

  if (!apiKey || apiKey.trim().length < 10) {
    return { success: false, status: 'invalid_key', error: 'API key is too short or empty' };
  }

  const startTime = Date.now();

  try {
    // Gemini uses a different API structure
    if (providerId === 'gemini-2.5-flash') {
      const url = `${provider.endpoint}?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Hello, this is a test. Reply with just "OK".' }] }],
          generationConfig: {
            maxOutputTokens: 10,
          },
        }),
      });

      const latency = Date.now() - startTime;

      if (response.ok) {
        return { success: true, status: 'connected', latency };
      } else if (response.status === 401 || response.status === 403) {
        return { success: false, status: 'invalid_key', error: 'Invalid API key', latency };
      } else if (response.status === 429) {
        return { success: false, status: 'rate_limited', error: 'Rate limited', latency };
      } else {
        const errorText = await response.text().catch(() => 'Unknown error');
        return { success: false, status: 'error', error: `${response.status}: ${errorText.slice(0, 100)}`, latency };
      }
    }

    // OpenAI-compatible APIs (OpenAI, Groq, DeepSeek, Mistral)
    const endpoint = customEndpoint || provider.endpoint;
    const authValue = provider.authHeader === 'Authorization' ? `Bearer ${apiKey}` : apiKey;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [provider.authHeader]: authValue,
      },
      body: JSON.stringify({
        model: provider.defaultModel,
        messages: [{ role: 'user', content: 'Hello, this is a test. Reply with just "OK".' }],
        max_tokens: 10,
      }),
    });

    const latency = Date.now() - startTime;

    if (response.ok) {
      return { success: true, status: 'connected', latency };
    } else if (response.status === 401 || response.status === 403) {
      return { success: false, status: 'invalid_key', error: 'Invalid API key', latency };
    } else if (response.status === 429) {
      return { success: false, status: 'rate_limited', error: 'Rate limited', latency };
    } else {
      const errorText = await response.text().catch(() => 'Unknown error');
      return { success: false, status: 'error', error: `${response.status}: ${errorText.slice(0, 100)}`, latency };
    }
  } catch (err: any) {
    const latency = Date.now() - startTime;
    if (err.message?.includes('fetch') || err.message?.includes('network') || err.name === 'TypeError') {
      return { success: false, status: 'network_error', error: 'Network error - check connection', latency };
    }
    return { success: false, status: 'error', error: err.message || 'Unknown error', latency };
  }
}

// Make real API call
export async function makeAIRequest(
  providerId: string,
  apiKey: string,
  prompt: string,
  systemPrompt?: string,
  customEndpoint?: string
): Promise<{ success: boolean; text?: string; error?: string }> {
  const provider = AI_PROVIDERS.find(p => p.id === providerId);
  if (!provider) {
    return { success: false, error: 'Unknown provider' };
  }

  try {
    // Gemini API
    if (providerId === 'gemini-2.5-flash') {
      const url = `${provider.endpoint}?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
          generationConfig: { maxOutputTokens: provider.maxTokens },
        }),
      });

      if (!response.ok) {
        const error = await response.text().catch(() => 'Unknown error');
        return { success: false, error: `${response.status}: ${error.slice(0, 100)}` };
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { success: true, text };
    }

    // OpenAI-compatible APIs
    const endpoint = customEndpoint || provider.endpoint;
    const authValue = provider.authHeader === 'Authorization' ? `Bearer ${apiKey}` : apiKey;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [provider.authHeader]: authValue,
      },
      body: JSON.stringify({
        model: provider.defaultModel,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt },
        ],
        max_tokens: provider.maxTokens,
      }),
    });

    if (!response.ok) {
      const error = await response.text().catch(() => 'Unknown error');
      return { success: false, error: `${response.status}: ${error.slice(0, 100)}` };
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    return { success: true, text };
  } catch (err: any) {
    if (err.message?.includes('fetch') || err.name === 'TypeError') {
      return { success: false, error: 'Network error' };
    }
    return { success: false, error: err.message || 'Unknown error' };
  }
}

// Smart Router - automatically failover
export async function smartRouterRequest(
  prompt: string,
  getApiKey: (providerId: string) => string | undefined,
  systemPrompt?: string,
  onStatus?: (status: string) => void,
  onProviderSwitch?: (provider: string) => void
): Promise<{ text: string; provider: string; attempts: { provider: string; status: string; reason?: string }[] }> {
  const attempts: { provider: string; status: string; reason?: string }[] = [];

  for (const providerId of PROVIDER_PRIORITY) {
    const apiKey = getApiKey(providerId);
    if (!apiKey) {
      attempts.push({ provider: providerId, status: 'skipped', reason: 'No API key configured' });
      continue;
    }

    const provider = AI_PROVIDERS.find(p => p.id === providerId);
    onStatus?.(`Connecting to ${provider?.name || providerId}...`);

    const result = await makeAIRequest(providerId, apiKey, prompt, systemPrompt);

    if (result.success && result.text) {
      attempts.push({ provider: providerId, status: 'ok' });
      onStatus?.('');
      return { text: result.text, provider: providerId, attempts };
    }

    attempts.push({ provider: providerId, status: 'failed', reason: result.error });
    onStatus?.(`Switching to next provider...`);
    onProviderSwitch?.(providerId);
  }

  // Fallback to local knowledge engine
  onStatus?.('Using local knowledge engine...');
  return {
    text: '',
    provider: 'local',
    attempts: [...attempts, { provider: 'local', status: 'fallback' }],
  };
}
