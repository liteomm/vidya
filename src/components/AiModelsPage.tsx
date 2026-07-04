import { memo, useState, useEffect } from 'react';
import { Check, X, Clock, Zap, Activity, ChevronDown, ChevronUp, Server, Globe, Signal, Wifi, WifiOff, Settings, Key, RefreshCw, Loader2 } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';
import { getProviderConfigs, ProviderConfig } from '../lib/store';
import { ProviderConfigModal } from './ProviderConfigModal';
import { triggerHaptic, playSound } from '../lib/themes';

interface AIModel {
  id: string;
  fullName: string;
  shortName: string;
  provider: string;
  providerLogo: string;
  defaultStatus: 'connected' | 'disconnected' | 'limited';
  defaultLatency: number;
  tier: 'primary' | 'fallback';
  contextWindow: string;
  capabilities: string[];
}

const AI_MODELS: AIModel[] = [
  {
    id: 'gemini-2.5-flash',
    fullName: 'Google Gemini 2.5 Flash',
    shortName: 'Gemini 2.5 Flash',
    provider: 'Google',
    providerLogo: 'G',
    defaultStatus: 'connected',
    defaultLatency: 320,
    tier: 'primary',
    contextWindow: '1M tokens',
    capabilities: ['Vision', 'Code', 'Math', 'Reasoning'],
  },
  {
    id: 'gpt-4.1',
    fullName: 'OpenAI GPT-4.1',
    shortName: 'GPT-4.1',
    provider: 'OpenAI',
    providerLogo: 'O',
    defaultStatus: 'connected',
    defaultLatency: 450,
    tier: 'primary',
    contextWindow: '128K tokens',
    capabilities: ['Vision', 'Code', 'Function Calling'],
  },
  {
    id: 'groq',
    fullName: 'Groq Llama 4',
    shortName: 'Llama 4',
    provider: 'Groq',
    providerLogo: 'G',
    defaultStatus: 'connected',
    defaultLatency: 120,
    tier: 'primary',
    contextWindow: '128K tokens',
    capabilities: ['Fast Inference', 'Code', 'Multilingual'],
  },
  {
    id: 'deepseek',
    fullName: 'DeepSeek V3',
    shortName: 'DeepSeek V3',
    provider: 'DeepSeek',
    providerLogo: 'D',
    defaultStatus: 'connected',
    defaultLatency: 380,
    tier: 'fallback',
    contextWindow: '64K tokens',
    capabilities: ['Reasoning', 'Math', 'Code'],
  },
  {
    id: 'qwen',
    fullName: 'Qwen 3',
    shortName: 'Qwen 3',
    provider: 'Alibaba',
    providerLogo: 'Q',
    defaultStatus: 'limited',
    defaultLatency: 520,
    tier: 'fallback',
    contextWindow: '32K tokens',
    capabilities: ['Multilingual', 'Code', 'Vision'],
  },
  {
    id: 'mistral',
    fullName: 'Mistral Large',
    shortName: 'Mistral Large',
    provider: 'Mistral AI',
    providerLogo: 'M',
    defaultStatus: 'connected',
    defaultLatency: 290,
    tier: 'fallback',
    contextWindow: '128K tokens',
    capabilities: ['Code', 'Math', 'Reasoning'],
  },
  {
    id: 'cohere',
    fullName: 'Cohere Command R+',
    shortName: 'Command R+',
    provider: 'Cohere',
    providerLogo: 'C',
    defaultStatus: 'connected',
    defaultLatency: 350,
    tier: 'fallback',
    contextWindow: '256K tokens',
    capabilities: ['RAG', 'Multilingual', 'Tool Use'],
  },
];

interface AiModelsPageProps {
  lang: LangCode;
  onSelectModel?: (modelId: string) => void;
  connectedCount: number;
  hapticEnabled?: boolean;
  hapticStrength?: string;
  soundEnabled?: boolean;
}

export const AiModelsPage = memo(function AiModelsPage({
  lang,
  onSelectModel,
  connectedCount,
  hapticEnabled = true,
  hapticStrength = 'light',
  soundEnabled = false,
}: AiModelsPageProps) {
  const [expandedModel, setExpandedModel] = useState<string | null>(null);
  const [providerConfigs, setProviderConfigs] = useState<ProviderConfig[]>([]);
  const [configModal, setConfigModal] = useState<{ open: boolean; providerId: string; providerName: string }>({
    open: false,
    providerId: '',
    providerName: '',
  });
  const [refreshing, setRefreshing] = useState(false);

  // Load provider configs from database
  useEffect(() => {
    const loadConfigs = async () => {
      const configs = await getProviderConfigs();
      setProviderConfigs(configs);
    };
    loadConfigs();
  }, []);

  // Merge static model data with database config
  const getModelConfig = (modelId: string) => {
    const staticModel = AI_MODELS.find(m => m.id === modelId);
    const dbConfig = providerConfigs.find(c => c.provider_id === modelId);

    return {
      ...staticModel!,
      status: dbConfig?.last_status || staticModel?.defaultStatus || 'disconnected',
      latency: staticModel?.defaultLatency || 300,
      hasApiKey: !!dbConfig?.api_key,
      isEnabled: dbConfig?.is_enabled ?? true,
      priority: dbConfig?.priority ?? 99,
    };
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    triggerHaptic('medium' as any);
    setRefreshing(true);
    const configs = await getProviderConfigs();
    setProviderConfigs(configs);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleOpenConfig = (providerId: string, providerName: string) => {
    triggerHaptic('medium' as any);
    playSound('click', soundEnabled);
    setConfigModal({ open: true, providerId, providerName });
  };

  const handleConfigSave = () => {
    // Reload configs
    handleRefresh();
  };

  return (
    <div className="h-full overflow-y-auto ios-scroll" style={{ paddingBottom: 'calc(var(--nav-bottom) + 16px)', WebkitOverflowScrolling: 'touch' }}>
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/50 border-b border-white/5 px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-purple-400">
                AI Models
              </h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-white/60">
                <span className="flex items-center gap-1.5">
                  <Wifi size={14} className="text-emerald-400" />
                  {connectedCount} Connected
                </span>
                <span className="text-white/20">|</span>
                <span className="flex items-center gap-1.5">
                  <Activity size={14} className="text-cyan-400" />
                  Smart Router Active
                </span>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <RefreshCw size={18} className={`text-white/60 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Models list */}
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
        {AI_MODELS.map((model) => (
          <ModelCard
            key={model.id}
            model={getModelConfig(model.id)}
            lang={lang}
            isExpanded={expandedModel === model.id}
            onToggleExpand={() => {
              setExpandedModel(expandedModel === model.id ? null : model.id);
              triggerHaptic('light' as any);
            }}
            onSelect={onSelectModel}
            onOpenConfig={() => handleOpenConfig(model.id, model.fullName)}
            hapticEnabled={hapticEnabled}
            hapticStrength={hapticStrength}
            soundEnabled={soundEnabled}
          />
        ))}
      </div>

      {/* Provider Configuration Modal */}
      <ProviderConfigModal
        open={configModal.open}
        onClose={() => setConfigModal({ open: false, providerId: '', providerName: '' })}
        providerId={configModal.providerId}
        providerName={configModal.providerName}
        lang={lang}
        hapticEnabled={hapticEnabled}
        hapticStrength={hapticStrength || 'light'}
        soundEnabled={soundEnabled}
        onSave={handleConfigSave}
      />
    </div>
  );
});

interface ModelCardProps {
  model: AIModel & { status: string; latency: number; hasApiKey: boolean; isEnabled: boolean; priority: number };
  lang: LangCode;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelect?: (modelId: string) => void;
  onOpenConfig: () => void;
  hapticEnabled: boolean;
  hapticStrength: string;
  soundEnabled: boolean;
}

const ModelCard = memo(function ModelCard({
  model,
  lang,
  isExpanded,
  onToggleExpand,
  onSelect,
  onOpenConfig,
  hapticEnabled,
  hapticStrength,
  soundEnabled,
}: ModelCardProps) {
  const statusColors = {
    connected: { bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-500/25', glow: 'rgba(52, 211, 153, 0.3)' },
    disconnected: { bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-500/25', glow: 'rgba(244, 63, 94, 0.3)' },
    limited: { bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/25', glow: 'rgba(251, 191, 36, 0.3)' },
    invalid_key: { bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-500/25', glow: 'rgba(244, 63, 94, 0.3)' },
    quota_exceeded: { bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/25', glow: 'rgba(251, 191, 36, 0.3)' },
    network_error: { bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-500/25', glow: 'rgba(244, 63, 94, 0.3)' },
  };

  const status = statusColors[model.status as keyof typeof statusColors] || statusColors.disconnected;

  const tierColors = {
    primary: 'from-cyan-500/15 to-purple-500/15 border-cyan-500/20',
    fallback: 'from-white/[0.03] to-white/[0.01] border-white/10',
  };

  const latencyColor = model.latency < 200 ? 'text-emerald-300' : model.latency < 400 ? 'text-amber-300' : 'text-rose-300';

  const statusLabel = {
    connected: t('connected', lang),
    disconnected: t('disconnected', lang),
    limited: 'Limited',
    invalid_key: 'Invalid Key',
    quota_exceeded: 'Quota Exceeded',
    network_error: 'Network Error',
  }[model.status as string] || model.status;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${tierColors[model.tier]} border transition-all duration-300 ${
        isExpanded ? 'shadow-xl' : 'hover:bg-white/[0.02]'
      } ${!model.isEnabled ? 'opacity-50' : ''}`}
      style={{
        boxShadow: isExpanded ? `0 0 30px ${status.glow}` : 'none',
      }}
    >
      {/* Glow accent */}
      <div
        className="absolute -top-20 -right-20 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${status.glow}, transparent)` }}
      />

      {/* Main content */}
      <button
        onClick={onToggleExpand}
        className="w-full p-3 sm:p-4 text-left relative z-10"
      >
        <div className="flex items-start gap-2 sm:gap-3">
          {/* Provider logo */}
          <div
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-base sm:text-lg font-bold shrink-0 ${
              model.tier === 'primary'
                ? 'bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-300'
                : 'bg-white/5 border border-white/10 text-white/70'
            }`}
          >
            {model.providerLogo}
          </div>

          {/* Model info */}
          <div className="flex-1 min-w-0">
            {/* Full name - NEVER truncated */}
            <h3 className="font-semibold text-white/90 text-sm sm:text-base leading-tight">
              {model.fullName}
            </h3>
            <div className="flex items-center gap-1.5 sm:gap-2 mt-1 text-[10px] sm:text-xs text-white/50 flex-wrap">
              <span className="flex items-center gap-1">
                <Server size={10} />
                {model.provider}
              </span>
              <span className="text-white/20">|</span>
              <span>{model.contextWindow}</span>
            </div>
          </div>

          {/* Status & expand */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
            {/* API Key indicator */}
            {model.hasApiKey ? (
              <span className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                <Key size={9} />
                Key
              </span>
            ) : null}

            {/* Status indicator */}
            <span className={`px-2 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] font-medium border ${status.bg} ${status.text} ${status.border}`}>
              {statusLabel}
            </span>

            {/* Latency */}
            <span className={`hidden sm:flex items-center gap-1 text-xs ${latencyColor}`}>
              <Clock size={12} />
              {model.latency}ms
            </span>

            {/* Expand arrow */}
            {isExpanded ? <ChevronUp size={16} className="text-white/40" /> : <ChevronDown size={16} className="text-white/40" />}
          </div>
        </div>
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="px-4 pb-4 animate-slide-up">
          <div className="border-t border-white/5 pt-4 mt-2 space-y-4">
            {/* Capabilities */}
            <div>
              <div className="text-xs text-white/40 mb-2">Capabilities</div>
              <div className="flex flex-wrap gap-2">
                {model.capabilities.map((cap) => (
                  <span
                    key={cap}
                    className="px-2.5 py-1 rounded-lg text-xs bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-white/10 text-white/70"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {/* Configure button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenConfig();
                }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 text-sm transition"
              >
                <Settings size={16} />
                Configure API
              </button>

              {/* Primary selection */}
              {onSelect && (
                <button
                  onClick={() => {
                    onSelect(model.id);
                    triggerHaptic(hapticStrength as any);
                    playSound('success', soundEnabled);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium text-sm active:scale-[0.98] transition shadow-lg shadow-cyan-500/20"
                >
                  Set Primary
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export { AI_MODELS };
