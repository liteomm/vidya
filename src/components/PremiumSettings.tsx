import { memo, useState } from 'react';
import {
  X, Palette, Sparkles, Cpu, BookOpen, Globe, Gauge, Shield,
  Code, Info, ChevronRight, Moon, Sun, Languages, Volume2,
  VolumeX, Bell, BellOff, Eye, EyeOff, Zap, Monitor, Settings
} from 'lucide-react';
import { t, LangCode } from '../lib/i18n';
import { LANGUAGES } from '../lib/types';
import { AnimationOptions, DEFAULT_ANIMATIONS } from './AnimationStudio';

interface PremiumSettingsProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  animations: AnimationOptions;
  onSaveSettings: (s: AppSettings) => void;
  onSaveAnimations: (a: AnimationOptions) => void;
  onOpenAnimationStudio: () => void;
  lang: LangCode;
}

export interface AppSettings {
  language: LangCode;
  theme: 'amoled' | 'midnight' | 'ocean' | 'aurora';
  voiceEnabled: boolean;
  autoSpeak: boolean;
  primaryProvider: string;
  maxProviders: number;
  sendOnEnter: boolean;
  showProviderBadge: boolean;
  notifications: boolean;
  compactMode: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  developerMode: boolean;
}

const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'en',
  theme: 'aurora',
  voiceEnabled: true,
  autoSpeak: false,
  primaryProvider: 'gemini-2.5-flash',
  maxProviders: 2,
  sendOnEnter: true,
  showProviderBadge: true,
  notifications: true,
  compactMode: false,
  highContrast: false,
  reducedMotion: false,
  developerMode: false,
};

export { DEFAULT_APP_SETTINGS };

type SettingsCategory = 'appearance' | 'animations' | 'ai' | 'teaching' | 'language' | 'performance' | 'privacy' | 'developer' | 'about';

const CATEGORIES: { id: SettingsCategory; icon: React.ElementType; titleKey: string }[] = [
  { id: 'appearance', icon: Palette, titleKey: 'appearance' },
  { id: 'animations', icon: Sparkles, titleKey: 'animations' },
  { id: 'ai', icon: Cpu, titleKey: 'ai_settings' },
  { id: 'teaching', icon: BookOpen, titleKey: 'teaching' },
  { id: 'language', icon: Globe, titleKey: 'language' },
  { id: 'performance', icon: Gauge, titleKey: 'performance' },
  { id: 'privacy', icon: Shield, titleKey: 'privacy' },
  { id: 'developer', icon: Code, titleKey: 'developer' },
  { id: 'about', icon: Info, titleKey: 'about' },
];

export const PremiumSettings = memo(function PremiumSettings({
  open,
  onClose,
  settings,
  animations,
  onSaveSettings,
  onSaveAnimations,
  onOpenAnimationStudio,
  lang,
}: PremiumSettingsProps) {
  const [local, setLocal] = useState<AppSettings>(settings);
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('appearance');

  if (!open) return null;

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setLocal(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    onSaveSettings(local);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-gradient-to-br from-[#0a0c12] to-[#05060a] border border-white/10 animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-white/5 bg-black/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30">
              <Settings size={22} className="text-cyan-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{t('settings', lang)}</h2>
              <p className="text-xs text-white/40">Premium Settings Center</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition">
            <X size={22} className="text-white/60" />
          </button>
        </div>

        {/* Content */}
        <div className="flex h-[65vh]">
          {/* Category sidebar */}
          <div className="w-28 border-r border-white/5 py-3 px-2 flex flex-col gap-1 overflow-y-auto scrollbar-thin">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-br from-cyan-500/15 to-purple-500/15 border border-cyan-500/20'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <Icon size={20} className={isActive ? 'text-cyan-300' : 'text-white/40'} />
                  <span className={`text-[10px] font-medium ${isActive ? 'text-cyan-200' : 'text-white/50'}`}>
                    {t(cat.titleKey, lang)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Settings panel */}
          <div className="flex-1 p-5 overflow-y-auto scrollbar-thin">
            {activeCategory === 'appearance' && (
              <div className="space-y-5">
                <div>
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-3">Theme</div>
                  <div className="grid grid-cols-2 gap-3">
                    {(['amoled', 'midnight', 'ocean', 'aurora'] as const).map(theme => (
                      <button
                        key={theme}
                        onClick={() => update('theme', theme)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${
                          local.theme === theme
                            ? 'bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30'
                            : 'bg-white/5 border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div
                          className="w-12 h-12 rounded-xl"
                          style={{
                            background: theme === 'amoled' ? '#000' :
                              theme === 'midnight' ? 'linear-gradient(135deg, #0a0c12, #1a1b23)' :
                              theme === 'ocean' ? 'linear-gradient(135deg, #0a1628, #0f172a)' :
                              'linear-gradient(135deg, #0a0515, #050710)',
                          }}
                        />
                        <span className="text-xs font-medium text-white/80 capitalize">{theme}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <Toggle
                  label="Compact Mode"
                  desc="Reduce spacing for more content"
                  icon={<Monitor size={16} />}
                  value={local.compactMode}
                  onChange={v => update('compactMode', v)}
                />
                <Toggle
                  label="High Contrast"
                  desc="Increase text visibility"
                  icon={<Eye size={16} />}
                  value={local.highContrast}
                  onChange={v => update('highContrast', v)}
                />
              </div>
            )}

            {activeCategory === 'animations' && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={18} className="text-cyan-300" />
                      <span className="font-medium text-white">Animation Studio</span>
                    </div>
                    <button
                      onClick={onOpenAnimationStudio}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-medium active:scale-95 transition"
                    >
                      Open Studio
                      <ChevronRight size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-white/50">Customize every aspect of app animations with live preview</p>
                </div>

                <Toggle
                  label="Reduced Motion"
                  desc="Minimize animations for accessibility"
                  icon={<VolumeX size={16} />}
                  value={local.reducedMotion}
                  onChange={v => update('reducedMotion', v)}
                />

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-white/40 mb-1">Page Transition</div>
                    <div className="text-sm text-cyan-200 capitalize">{animations.pageTransition}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-white/40 mb-1">Card Animation</div>
                    <div className="text-sm text-cyan-200 capitalize">{animations.cardAnimation}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-white/40 mb-1">Loading Style</div>
                    <div className="text-sm text-cyan-200 capitalize">{animations.loadingAnimation}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-white/40 mb-1">Animation Speed</div>
                    <div className="text-sm text-cyan-200 capitalize">{animations.animationSpeed.replace('_', ' ')}</div>
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'ai' && (
              <div className="space-y-5">
                <div>
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-2">Primary Provider</div>
                  <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white font-bold">G</div>
                      <div>
                        <div className="text-sm font-medium text-white">Google Gemini 2.5 Flash</div>
                        <div className="text-xs text-white/50">Primary • 1M context</div>
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs border border-emerald-500/25">Active</span>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-2">Max Concurrent Providers</div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={local.maxProviders}
                      onChange={e => update('maxProviders', parseInt(e.target.value))}
                      className="flex-1 h-2 rounded-full bg-white/10 appearance-none cursor-pointer"
                      style={{ accentColor: '#22d3ee' }}
                    />
                    <span className="text-cyan-300 font-medium w-8 text-center">{local.maxProviders}</span>
                  </div>
                </div>

                <Toggle
                  label="Show Provider Badge"
                  desc="Display AI provider name on messages"
                  icon={<Cpu size={16} />}
                  value={local.showProviderBadge}
                  onChange={v => update('showProviderBadge', v)}
                />
              </div>
            )}

            {activeCategory === 'teaching' && (
              <div className="space-y-5">
                <Toggle
                  label="Voice Input"
                  desc="Enable voice-to-text for questions"
                  icon={<Volume2 size={16} />}
                  value={local.voiceEnabled}
                  onChange={v => update('voiceEnabled', v)}
                />
                <Toggle
                  label="Auto-Speak Answers"
                  desc="Read AI responses aloud automatically"
                  icon={<Volume2 size={16} />}
                  value={local.autoSpeak}
                  onChange={v => update('autoSpeak', v)}
                />
                <Toggle
                  label="Send on Enter"
                  desc="Submit message with Enter key"
                  icon={<Zap size={16} />}
                  value={local.sendOnEnter}
                  onChange={v => update('sendOnEnter', v)}
                />
              </div>
            )}

            {activeCategory === 'language' && (
              <div className="space-y-5">
                <div>
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-2">App Language</div>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto scrollbar-thin pr-2">
                    {LANGUAGES.map(l => (
                      <button
                        key={l.code}
                        onClick={() => update('language', l.code as LangCode)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all ${
                          local.language === l.code
                            ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30'
                            : 'bg-white/5 border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <span className="text-lg">{l.flag || '🌐'}</span>
                        <div className="text-left flex-1 min-w-0">
                          <div className="text-sm font-medium text-white truncate">{l.native}</div>
                          <div className="text-[10px] text-white/40">{l.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'performance' && (
              <div className="space-y-5">
                <Toggle
                  label="Reduced Motion"
                  desc="Lower GPU usage with fewer animations"
                  icon={<Gauge size={16} />}
                  value={local.reducedMotion}
                  onChange={v => update('reducedMotion', v)}
                />
                <Toggle
                  label="Compact Mode"
                  desc="Reduce UI padding for performance"
                  icon={<Monitor size={16} />}
                  value={local.compactMode}
                  onChange={v => update('compactMode', v)}
                />
              </div>
            )}

            {activeCategory === 'privacy' && (
              <div className="space-y-5">
                <Toggle
                  label="Notifications"
                  desc="Receive learning reminders"
                  icon={<Bell size={16} />}
                  value={local.notifications}
                  onChange={v => update('notifications', v)}
                />
              </div>
            )}

            {activeCategory === 'developer' && (
              <div className="space-y-5">
                <Toggle
                  label="Developer Mode"
                  desc="Show debug info and API details"
                  icon={<Code size={16} />}
                  value={local.developerMode}
                  onChange={v => update('developerMode', v)}
                />
              </div>
            )}

            {activeCategory === 'about' && (
              <div className="space-y-4 text-center py-6">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
                  <span className="text-4xl">🎓</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-purple-400">
                    VIDYA AI Ultimate X
                  </h3>
                  <p className="text-xs text-white/50 mt-1">Version 2.0.0</p>
                  <p className="text-xs text-white/40 mt-3 max-w-xs mx-auto">
                    Your premium AI learning companion powered by advanced language models
                  </p>
                </div>
                <div className="pt-4">
                  <p className="text-[10px] text-white/30 uppercase tracking-wider">Powered by Lite OMM</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center gap-3 px-5 py-3 border-t border-white/5 bg-black/50 backdrop-blur-xl">
          <button
            onClick={() => setLocal(DEFAULT_APP_SETTINGS)}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-sm transition"
          >
            Reset All
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium text-sm active:scale-[0.98] transition shadow-lg shadow-cyan-500/20"
          >
            {t('save', lang)}
          </button>
        </div>
      </div>
    </div>
  );
});

// Toggle component
function Toggle({
  label,
  desc,
  icon,
  value,
  onChange,
}: {
  label: string;
  desc?: string;
  icon?: React.ReactNode;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="w-full flex items-center gap-4 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.06] transition"
    >
      {icon && <div className="text-cyan-300/60">{icon}</div>}
      <div className="flex-1 text-left">
        <div className="text-sm font-medium text-white/90">{label}</div>
        {desc && <div className="text-xs text-white/40 mt-0.5">{desc}</div>}
      </div>
      <div
        className={`w-12 h-6 rounded-full transition-all ${
          value ? 'bg-gradient-to-r from-cyan-500 to-purple-600' : 'bg-white/10'
        }`}
      >
        <div
          className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${
            value ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        />
      </div>
    </button>
  );
}
