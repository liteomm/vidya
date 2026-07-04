import { AIResult, generateAnswer } from './knowledge';
import { detectLanguage, isTranslationRequest } from './language';
import { LangCode, Provider } from './types';
import { getProviderConfigs, ProviderConfig } from './store';
import { testProviderConnection, AI_PROVIDERS, PROVIDER_PRIORITY } from './ai-config';

// Timeout constants per provider (ms)
const PROVIDER_TIMEOUTS: Partial<Record<string, number>> = {
  'gemini-2.5-flash': 15000,
  'gpt-4.1': 20000,
  'groq': 10000,
  'deepseek': 15000,
  'qwen': 15000,
  'mistral': 15000,
  'cohere': 15000,
};

// Smart Router with automatic failover
export async function routeMessage(
  prompt: string,
  opts: {
    tool?: string;
    lang?: LangCode;
    history?: string;
    lastAnswer?: string;
    onStatus?: (s: string) => void;
  }
): Promise<AIResult> {
  const status = opts.onStatus ?? (() => {});
  const detected = detectLanguage(prompt, opts.lang ?? 'en');
  const translation = isTranslationRequest(prompt);

  // Translation requests are handled by regenerateAnswer, not here

  // Load enabled provider configs from database
  status('Connecting...');
  let providerConfigs: ProviderConfig[] = [];
  try {
    providerConfigs = await getProviderConfigs();
  } catch (err) {
    console.warn('Failed to load provider configs:', err);
  }

  // Filter enabled providers with API keys
  const enabledProviders = providerConfigs.filter(c => c.is_enabled && c.api_key);

  // Sort by priority (lower = higher priority)
  const sortedProviders = PROVIDER_PRIORITY.filter(pId =>
    enabledProviders.some(c => c.provider_id === pId)
  );

  const attempts: AIResult['attempts'] = [];

  // Try each provider in order
  for (let i = 0; i < sortedProviders.length; i++) {
    const providerId = sortedProviders[i];
    const config = enabledProviders.find(c => c.provider_id === providerId);
    const providerInfo = AI_PROVIDERS.find(p => p.id === providerId);

    if (!config?.api_key) {
      attempts.push({ provider: providerId as Provider, status: 'failed', reason: 'No API key' });
      continue;
    }

    if (i === 0) {
      status(`Connecting to ${providerInfo?.name || providerId}...`);
    } else {
      status(`Switching to ${providerInfo?.name || providerId}...`);
    }

    const timeout = PROVIDER_TIMEOUTS[providerId] ?? 15000;

    try {
      // Make the API call with timeout
      const result = await Promise.race([
        callProviderAPI(providerId, config.api_key, prompt, config.api_endpoint, opts.history),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), timeout)
        ),
      ]);

      if (result.success && result.text) {
        attempts.push({ provider: providerId as Provider, status: 'ok' });
        status('Response received!');
        return {
          text: result.text,
          provider: providerId as Provider,
          language: detected,
          subject: 'General',
          attempts,
        };
      } else {
        attempts.push({ provider: providerId as Provider, status: 'failed', reason: result.error || 'Unknown error' });
      }
    } catch (err: any) {
      const reason = err.message === 'timeout' ? 'Request timed out' : err.message;
      attempts.push({ provider: providerId as Provider, status: 'failed', reason });
    }

    // Continue to next provider
    if (i < sortedProviders.length - 1) {
      status('Retrying with next provider...');
    }
  }

  // No enabled providers with API keys
  if (sortedProviders.length === 0) {
    status('No online model available');
    return {
      text: '',
      provider: 'gemini-2.5-flash' as Provider,
      language: detected,
      subject: 'error',
      attempts: [{ provider: 'gemini-2.5-flash' as Provider, status: 'failed', reason: 'No online model is connected. Please add an API key in AI Models settings.' }],
    };
  }

  // All providers failed - use local knowledge engine as fallback
  status('Using offline mode...');

  const fallback = generateAnswer(prompt, {
    tool: opts.tool,
    lang: detected,
    history: opts.history,
  });

  return {
    ...fallback,
    provider: (sortedProviders[0] || 'gemini-2.5-flash') as Provider,
    language: detected,
    subject: 'offline',
    attempts: [...attempts, { provider: (sortedProviders[0] || 'gemini-2.5-flash') as Provider, status: 'failed', reason: 'All online models failed. Using offline mode.' }],
  };
}

// Call provider API
async function callProviderAPI(
  providerId: string,
  apiKey: string,
  prompt: string,
  customEndpoint?: string,
  history?: string
): Promise<{ success: boolean; text?: string; error?: string }> {
  const provider = AI_PROVIDERS.find(p => p.id === providerId);
  if (!provider) {
    return { success: false, error: 'Unknown provider' };
  }

  const systemPrompt = buildSystemPrompt(prompt, history);

  try {
    // Gemini API
    if (providerId === 'gemini-2.5-flash') {
      const url = `${provider.endpoint}?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { maxOutputTokens: 4096 },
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
    const authValue = 'Bearer ' + apiKey;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authValue,
      },
      body: JSON.stringify({
        model: provider.defaultModel,
        messages: [
          { role: 'system', content: systemPrompt },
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

// Detect explanation style from user prompt and build a system prompt that enforces it
function buildSystemPrompt(prompt: string, history?: string): string {
  const lowerPrompt = prompt.toLowerCase();

  // Style detection patterns
  const styleMap: { pattern: RegExp; style: string; instructions: string }[] = [
    { pattern: /teacher style|like a teacher|as a teacher|teach me/i, style: 'teacher',
      instructions: `Structure your answer as a teacher would:
1. Introduction — brief overview of the topic
2. Concept Overview — define key terms and concepts
3. Step-by-Step Explanation — break down the topic into clear steps
4. Real-Life Examples — provide practical, relatable examples
5. Important Points — highlight key takeaways
6. Common Mistakes — mention what students often get wrong
7. Summary — concise recap
8. Practice Questions — include 2-3 practice questions if applicable` },
    { pattern: /professor|academic style|scholarly/i, style: 'professor',
      instructions: `Answer as a professor would: use academic tone, cite principles, provide thorough analysis, include theoretical foundations, and structure with clear academic headings.` },
    { pattern: /like a friend|casual|simple terms/i, style: 'friend',
      instructions: `Answer like a friend explaining something casually: use simple, conversational language, relatable analogies, and avoid jargon. Be warm and approachable.` },
    { pattern: /beginner|beginners|no background|from scratch/i, style: 'beginner',
      instructions: `Explain for a complete beginner: start from absolute basics, define every term, use simple analogies, avoid assumptions about prior knowledge, and build up gradually.` },
    { pattern: /interview style|for interview|interview question/i, style: 'interview',
      instructions: `Answer in interview style: be concise, structured, and confident. Use the STAR method where applicable. Highlight key points an interviewer would expect. Include follow-up questions.` },
    { pattern: /exam style|for exam|exam notes|test prep/i, style: 'exam',
      instructions: `Answer in exam style: be structured, point-based, and easy to memorize. Use bullet points, highlight key formulas/terms, and include mnemonics if helpful. End with likely exam questions.` },
    { pattern: /step by step|step-by-step|stepwise/i, style: 'step-by-step',
      instructions: `Explain strictly step by step: number each step, explain one concept per step, and build progressively. Use "Step 1:", "Step 2:", etc.` },
    { pattern: /in detail|detailed|deep dive|comprehensive/i, style: 'detailed',
      instructions: `Provide a detailed, comprehensive explanation: cover all aspects, include edge cases, provide examples for each point, and explain the reasoning behind each concept.` },
    { pattern: /mentor|guide me|walk me through/i, style: 'mentor',
      instructions: `Answer as a mentor: be encouraging, provide guidance, share insights, and suggest learning paths. Include tips and best practices.` },
    { pattern: /story style|as a story|narrative/i, style: 'story',
      instructions: `Explain using a story or narrative: create a relatable scenario with characters, weave the concepts into the story, and make it memorable.` },
    { pattern: /child friendly|for kids|for children|simple/i, style: 'child',
      instructions: `Explain in a child-friendly way: use very simple words, fun analogies, emojis, and short sentences. Make it engaging and easy to understand.` },
    { pattern: /bullet points|bullets|point form/i, style: 'bullets',
      instructions: `Answer primarily in bullet points: each bullet should be a complete, self-contained point. Group related bullets under headings.` },
    { pattern: /analogy|with analogy|using analogy/i, style: 'analogy',
      instructions: `Explain using analogies: compare the concept to familiar, everyday things. Provide multiple analogies for different aspects.` },
    { pattern: /comparison|compare|versus|vs/i, style: 'comparison',
      instructions: `Explain using comparisons: create comparison tables, highlight differences and similarities, and explain when to use each option.` },
    { pattern: /case study|real world example|practical example/i, style: 'case',
      instructions: `Explain using case studies: provide real-world scenarios, analyze them step by step, and draw lessons from each case.` },
    { pattern: /quick revision|revise|summary|brief/i, style: 'revision',
      instructions: `Provide a quick revision summary: be concise, use bullet points, highlight only the most important points, and include key formulas/terms.` },
    { pattern: /real.life example|real life example|practical/i, style: 'examples',
      instructions: `Explain with real-life examples: for every concept, provide a practical, real-world example that the student can relate to.` },
    { pattern: /flowchart|diagram|visual/i, style: 'flowchart',
      instructions: `Explain using a text-based flowchart: use arrows (→), boxes, and indentation to show the flow of concepts. Represent the logic visually using text.` },
    { pattern: /research|academic paper|citation/i, style: 'research',
      instructions: `Answer in a research style: cite relevant studies, theories, and frameworks. Use formal academic language and structure.` },
    { pattern: /professional|business|corporate/i, style: 'professional',
      instructions: `Answer in a professional, business-appropriate tone: be concise, actionable, and structured. Use business terminology and provide practical recommendations.` },
  ];

  let styleInstructions = '';
  for (const { pattern, instructions } of styleMap) {
    if (pattern.test(prompt)) {
      styleInstructions = `\n\nIMPORTANT — EXPLANATION STYLE DETECTED:\n${instructions}\n\nThe user has requested this specific explanation style. You MUST follow this structure and tone exactly. This style has the HIGHEST priority.`;
      break;
    }
  }

  return `You are VIDYA AI, an intelligent educational assistant. Provide clear, accurate, and helpful responses.${styleInstructions}${history ? `\n\nPrevious conversation:\n${history.slice(-1000)}` : ''}`;
}

// Regenerate an answer — for translate or explain operations
export async function regenerateAnswer(
  originalAnswer: string,
  mode: 'translate' | 'explain',
  target: string,
  opts: {
    lang?: LangCode;
    onStatus?: (s: string) => void;
  } = {}
): Promise<AIResult> {
  const status = opts.onStatus ?? (() => {});

  let prompt: string;
  if (mode === 'translate') {
    prompt = `You are a professional translator. Translate the following text into ${target} language.

Rules:
- Translate EVERY sentence faithfully. Do not skip or summarize.
- Preserve all markdown formatting: headings, bold, italics, bullet points, numbered lists, code blocks, tables.
- Do NOT add any headings, titles, or labels like "Translation:" or "In ${target}:".
- Do NOT add any instructions, notes, or commentary.
- Do NOT explain or summarize. Only translate.
- Keep all facts, numbers, and proper nouns accurate.
- Output ONLY the translated text, nothing else.

TEXT TO TRANSLATE:
${originalAnswer}`;
  } else {
    prompt = `You are an expert educator. Rewrite and explain the following text using this explanation style: "${target}".

Rules:
- Use ONLY the information in the original text. Do not add new facts or hallucinate.
- Do NOT add any heading or title like "${target}:" or "Explanation:".
- Do NOT mention the style name in your output.
- Preserve all markdown formatting: headings, bold, italics, bullet points, numbered lists, code blocks, tables.
- Keep all facts, numbers, and technical terms exactly the same.
- Output ONLY the rewritten explanation, nothing else.

ORIGINAL TEXT:
${originalAnswer}`;
  }

  // Load enabled provider configs
  status(mode === 'translate' ? 'Translating...' : 'Rewriting...');
  let providerConfigs: ProviderConfig[] = [];
  try {
    providerConfigs = await getProviderConfigs();
  } catch (err) {
    console.warn('Failed to load provider configs:', err);
  }

  const enabledProviders = providerConfigs.filter(c => c.is_enabled && c.api_key);
  const sortedProviders = PROVIDER_PRIORITY.filter(pId =>
    enabledProviders.some(c => c.provider_id === pId)
  );

  if (sortedProviders.length === 0) {
    status('No online model available');
    return {
      text: '',
      provider: 'gemini-2.5-flash',
      language: opts.lang,
      subject: 'error',
      attempts: [{ provider: 'gemini-2.5-flash', status: 'failed', reason: 'No online model is connected. Please add an API key in AI Models settings.' }],
    };
  }

  const attempts: AIResult['attempts'] = [];

  for (let i = 0; i < sortedProviders.length; i++) {
    const providerId = sortedProviders[i];
    const config = enabledProviders.find(c => c.provider_id === providerId);
    const providerInfo = AI_PROVIDERS.find(p => p.id === providerId);

    if (!config?.api_key) {
      attempts.push({ provider: providerId as Provider, status: 'failed', reason: 'No API key' });
      continue;
    }

    status(`Using ${providerInfo?.name || providerId}...`);
    const timeout = PROVIDER_TIMEOUTS[providerId] ?? 15000;

    try {
      const result = await Promise.race([
        callProviderAPI(providerId, config.api_key, prompt, config.api_endpoint),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), timeout)
        ),
      ]);

      if (result.success && result.text) {
        attempts.push({ provider: providerId as Provider, status: 'ok' });
        status('');
        return {
          text: result.text,
          provider: providerId as Provider,
          language: opts.lang,
          subject: mode === 'translate' ? 'Translation' : 'Explanation',
          attempts,
        };
      } else {
        attempts.push({ provider: providerId as Provider, status: 'failed', reason: result.error || 'Unknown error' });
      }
    } catch (err: any) {
      const reason = err.message === 'timeout' ? 'Request timed out' : err.message;
      attempts.push({ provider: providerId as Provider, status: 'failed', reason });
    }
  }

  // All providers failed — return error, not silent fallback
  status('All online models failed');
  return {
    text: '',
    provider: (sortedProviders[0] || 'gemini-2.5-flash') as Provider,
    language: opts.lang,
    subject: 'error',
    attempts: [...attempts, { provider: (sortedProviders[0] || 'gemini-2.5-flash') as Provider, status: 'failed', reason: 'All online models failed. Check your API keys in AI Models settings.' }],
  };
}

// Test all providers at startup
export async function testAllProviders(
  getConfig: (id: string) => ProviderConfig | undefined
): Promise<{ id: string; status: string; latency?: number }[]> {
  const results: { id: string; status: string; latency?: number }[] = [];

  for (const providerId of PROVIDER_PRIORITY) {
    const config = getConfig(providerId);
    if (!config?.api_key) {
      results.push({ id: providerId, status: 'no_key' });
      continue;
    }

    const result = await testProviderConnection(providerId, config.api_key, config.api_endpoint);
    results.push({
      id: providerId,
      status: result.status,
      latency: result.latency,
    });
  }

  return results;
}
