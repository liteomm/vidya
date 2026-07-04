import { memo, useState, useEffect, useCallback } from 'react';
import { X, Key, Server, Check, AlertCircle, Eye, EyeOff, Loader2, Trash2, Wifi, WifiOff, Clock, Zap } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';
import { getProviderConfig, saveProviderConfig, updateProviderStatus, ProviderConfig } from '../lib/store';
import { testProviderConnection, AI_PROVIDERS } from '../lib/ai-config';
import { triggerHaptic, playSound } from '../lib/themes';

interface ProviderConfigModalProps {
  open: boolean;
  onClose: () => void;
  providerId: string;
  providerName: string;
  lang: LangCode;
  hapticEnabled: boolean;
  hapticStrength: string;
  soundEnabled: boolean;
  onSave: () => void;
}

export const ProviderConfigModal = memo(function ProviderConfigModal({
  open,
  onClose,
  providerId,
  providerName,
  lang,
  hapticEnabled,
  hapticStrength,
  soundEnabled,
  onSave,
}: ProviderConfigModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'connected' | 'invalid_key' | 'rate_limited' | 'quota_exceeded' | 'network_error' | 'error' | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Get provider config
  const providerConfig = AI_PROVIDERS.find(p => p.id === providerId);

  // Load existing config
  useEffect(() => {
    if (!open) return;
    const load = async () => {
      setLoading(true);
      setTestResult(null);
      setLatency(null);
      const config = await getProviderConfig(providerId);
      if (config) {
        setApiKey(config.api_key || '');
        setEndpoint(config.api_endpoint || '');
        setIsEnabled(config.is_enabled);
        // Set test result from saved status
        if (config.last_status !== 'disconnected') {
          setTestResult(config.last_status as any);
        }
      } else {
        setApiKey('');
        setEndpoint('');
        setIsEnabled(true);
      }
      setLoading(false);
    };
    load();
  }, [open, providerId]);

  const handleTest = useCallback(async () => {
    if (!apiKey.trim()) {
      setTestResult('invalid_key');
      return;
    }

    if (hapticEnabled) triggerHaptic('medium');
    playSound('click', soundEnabled);

    setTesting(true);
    setTestResult(null);

    try {
      const result = await testProviderConnection(providerId, apiKey.trim(), endpoint.trim() || undefined);

      setLatency(result.latency ?? null);

      if (result.success) {
        setTestResult('connected');
        await updateProviderStatus(providerId, 'connected');
        playSound('success', soundEnabled);
        if (hapticEnabled) triggerHaptic('strong');
      } else {
        setTestResult(result.status as any);
        await updateProviderStatus(providerId, result.status as any, result.error);
      }
    } catch (err: any) {
      setTestResult('error');
      await updateProviderStatus(providerId, 'network_error', err.message);
    } finally {
      setTesting(false);
    }
  }, [apiKey, endpoint, providerId, hapticEnabled, soundEnabled]);

  const handleSave = useCallback(async () => {
    if (hapticEnabled) triggerHaptic('medium');
    playSound('click', soundEnabled);

    setSaving(true);
    try {
      await saveProviderConfig({
        provider_id: providerId,
        api_key: apiKey.trim() || undefined,
        api_endpoint: endpoint.trim() || undefined,
        is_enabled: isEnabled,
        last_status: (testResult === 'error' || testResult === 'rate_limited' ? 'network_error' : testResult) || 'disconnected',
      });

      playSound('success', soundEnabled);
      if (hapticEnabled) triggerHaptic('strong');
      onSave();
      onClose();
    } catch (err) {
      console.error('Failed to save provider config:', err);
    } finally {
      setSaving(false);
    }
  }, [apiKey, endpoint, isEnabled, providerId, testResult, hapticEnabled, soundEnabled, onSave, onClose]);

  const handleRemove = useCallback(async () => {
    if (!confirm('Remove API key for this provider?')) return;

    if (hapticEnabled) triggerHaptic('strong');
    playSound('click', soundEnabled);

    setSaving(true);
    try {
      await saveProviderConfig({
        provider_id: providerId,
        api_key: undefined,
        api_endpoint: undefined,
        is_enabled: true,
        last_status: 'disconnected',
      });
      setApiKey('');
      setEndpoint('');
      setTestResult(null);
      setLatency(null);
      playSound('success', soundEnabled);
      onSave();
      onClose();
    } catch (err) {
      console.error('Failed to remove API key:', err);
    } finally {
      setSaving(false);
    }
  }, [providerId, hapticEnabled, soundEnabled, onSave, onClose]);

  if (!open) return null;

  const getStatusColor = () => {
    switch (testResult) {
      case 'connected': return 'emerald';
      case 'invalid_key': return 'rose';
      case 'rate_limited': return 'amber';
      case 'quota_exceeded': return 'amber';
      case 'network_error': return 'rose';
      default: return 'white/50';
    }
  };

  const getStatusIcon = () => {
    switch (testResult) {
      case 'connected': return <Wifi size={16} className="text-emerald-400" />;
      case 'invalid_key': return <AlertCircle size={16} className="text-rose-400" />;
      case 'rate_limited': return <Clock size={16} className="text-amber-400" />;
      case 'quota_exceeded': return <AlertCircle size={16} className="text-amber-400" />;
      case 'network_error': return <WifiOff size={16} className="text-rose-400" />;
      default: return null;
    }
  };

  const getStatusLabel = () => {
    switch (testResult) {
      case 'connected': return 'Connected';
      case 'invalid_key': return 'Invalid API Key';
      case 'rate_limited': return 'Rate Limited';
      case 'quota_exceeded': return 'Quota Exceeded';
      case 'network_error': return 'Network Error';
      case 'error': return 'Error';
      default: return 'Not Tested';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-gradient-to-br from-[#0a0c12] to-[#05060a] border border-white/10 animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-black/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30">
              <Key size={20} className="text-cyan-300" />
            </div>
            <div>
              <h2 className="font-bold text-white">{providerName}</h2>
              <p className="text-xs text-white/40">API Configuration</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition">
            <X size={20} className="text-white/60" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="text-cyan-400 animate-spin" />
          </div>
        ) : (
          <>
            {/* Content */}
            <div className="p-5 space-y-5">
              {/* Status indicator */}
              {testResult && (
                <div className={`flex items-center justify-between p-3 rounded-xl ${
                  testResult === 'connected' ? 'bg-emerald-500/10 border border-emerald-500/20' :
                  testResult === 'invalid_key' ? 'bg-rose-500/10 border border-rose-500/20' :
                  testResult === 'rate_limited' || testResult === 'quota_exceeded' ? 'bg-amber-500/10 border border-amber-500/20' :
                  'bg-rose-500/10 border border-rose-500/20'
                }`}>
                  <div className="flex items-center gap-2">
                    {getStatusIcon()}
                    <span className={`text-sm ${
                      testResult === 'connected' ? 'text-emerald-300' :
                      testResult === 'invalid_key' ? 'text-rose-300' :
                      testResult === 'rate_limited' || testResult === 'quota_exceeded' ? 'text-amber-300' :
                      'text-rose-300'
                    }`}>{getStatusLabel()}</span>
                  </div>
                  {latency !== null && (
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <Zap size={12} />
                      {latency}ms
                    </div>
                  )}
                </div>
              )}

              {/* API Key Input */}
              <div className="space-y-2">
                <label className="text-xs text-white/50 uppercase tracking-wider">API Key</label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={e => { setApiKey(e.target.value); setTestResult(null); setLatency(null); }}
                    placeholder={providerId === 'gemini-2.5-flash' ? 'AIza...' : providerId === 'gpt-4.1' ? 'sk-...' : 'Enter your API key'}
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-cyan-500/50 transition font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                  >
                    {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-[11px] text-white/30">Your key is stored securely in your database</p>
              </div>

              {/* API Endpoint (Optional) */}
              <div className="space-y-2">
                <label className="text-xs text-white/50 uppercase tracking-wider">Custom Endpoint (Optional)</label>
                <div className="relative">
                  <Server size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    value={endpoint}
                    onChange={e => setEndpoint(e.target.value)}
                    placeholder={providerConfig?.endpoint || 'https://api.example.com/v1'}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-cyan-500/50 transition text-sm"
                  />
                </div>
              </div>

              {/* Enable Toggle */}
              <div
                onClick={() => setIsEnabled(!isEnabled)}
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer hover:bg-white/[0.05] transition"
              >
                <div>
                  <div className="text-sm text-white/80">Enable Provider</div>
                  <div className="text-xs text-white/40 mt-0.5">Use in Smart Router rotation</div>
                </div>
                <div className={`w-12 h-6 rounded-full transition-all ${isEnabled ? 'bg-cyan-500' : 'bg-white/10'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-5 py-4 border-t border-white/5 bg-black/50">
              {apiKey && (
                <button
                  onClick={handleRemove}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 transition"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              )}

              <button
                onClick={handleTest}
                disabled={testing || !apiKey.trim()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition disabled:opacity-40"
              >
                {testing ? <Loader2 size={16} className="animate-spin" /> : <Wifi size={16} />}
                Test
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium active:scale-[0.98] transition shadow-lg shadow-cyan-500/20 disabled:opacity-60"
              >
                {saving ? <Loader2 size={18} className="animate-spin mx-auto" /> : 'Save Configuration'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
});
