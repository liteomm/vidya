import { memo, useReducer, useEffect, useCallback, useState } from 'react';
import {
  Palette, Sparkles, Globe, Gauge, Volume2, RotateCcw, Cpu, Zap, Battery,
  Languages, Database, Info, Trash2, Download, Bell, Mic,
} from 'lucide-react';
import {
  AppCustomization,
  DEFAULT_CUSTOMIZATION,
  BACKGROUND_THEMES,
  ACCENT_COLORS,
  HapticStrength,
  triggerHaptic,
  playSound,
} from '../lib/themes';
import { ThemePreviewCard } from './DynamicBackground';
import { detectDevice, applyPerformanceMode, applyAnimationSpeed, applyBlurLevel, applyShadowLevel, applyTransitionSpeed, applyFPSLimit, applyGlassBlur, PerfMode } from '../lib/performance';
import { LangCode } from '../lib/i18n';
import { LANGUAGES } from '../lib/types';

interface SettingsPageProps {
  customization: AppCustomization;
  onSave: (c: AppCustomization) => void;
  lang: LangCode;
  onClearChat?: () => void;
  onExportChat?: () => void;
}

type Action =
  | { type: 'SET'; key: keyof AppCustomization; value: any }
  | { type: 'RESET' };

function reducer(state: AppCustomization, action: Action): AppCustomization {
  switch (action.type) {
    case 'SET':
      return { ...state, [action.key]: action.value };
    case 'RESET':
      return DEFAULT_CUSTOMIZATION;
    default:
      return state;
  }
}

export const SettingsPage = memo(function SettingsPage({ customization, onSave, lang }: SettingsPageProps) {
  const [local, dispatch] = useReducer(reducer, customization);
  const [activeSection, setActiveSection] = useState<string>('themes');
  const device = detectDevice();

  useEffect(() => {
    applyPerformanceMode(local.performanceMode);
  }, [local.performanceMode]);

  const update = useCallback(<K extends keyof AppCustomization>(key: K, value: AppCustomization[K]) => {
    dispatch({ type: 'SET', key, value });
    const next = { ...local, [key]: value };
    onSave(next);
    if (local.hapticEnabled) triggerHaptic('light');

    // Apply settings live via CSS custom properties
    switch (key) {
      case 'performanceMode':
        applyPerformanceMode(value as PerfMode);
        break;
      case 'animationSpeedFactor':
        applyAnimationSpeed(value as number);
        break;
      case 'blurLevel':
        applyBlurLevel(value as number);
        break;
      case 'shadowLevel':
        applyShadowLevel(value as number);
        break;
      case 'transitionSpeed':
        applyTransitionSpeed(value as number);
        break;
      case 'fpsLimit':
        applyFPSLimit(value as number);
        break;
      case 'glassBlur':
        applyGlassBlur(value as number);
        break;
      case 'cornerRadius':
        document.documentElement.style.setProperty('--corner-radius', `${value}px`);
        break;
      case 'shadowDepth':
        applyShadowLevel(value as number);
        break;
      case 'reducedMotion':
        document.documentElement.style.setProperty('--reduced-motion', value ? '1' : '0');
        if (value) document.documentElement.style.setProperty('--anim-speed-factor', '0.01');
        break;
    }
  }, [local, onSave]);

  // Sync local state when parent customization changes (e.g. after reset or external update)
  useEffect(() => {
    dispatch({ type: 'RESET' });
    Object.entries(customization).forEach(([key, value]) => {
      dispatch({ type: 'SET', key: key as keyof AppCustomization, value });
    });
  }, [customization]);

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    onSave(DEFAULT_CUSTOMIZATION);
  }, [onSave]);

  const setPerfMode = useCallback((mode: PerfMode) => {
    applyPerformanceMode(mode);
    update('performanceMode', mode);
  }, [update]);

  const sections = [
    { id: 'themes', icon: Palette, label: 'Theme' },
    { id: 'backgrounds', icon: Globe, label: 'Background' },
    { id: 'animations', icon: Sparkles, label: 'Animations' },
    { id: 'ui', icon: Gauge, label: 'UI Style' },
    { id: 'performance', icon: Cpu, label: 'Performance' },
    { id: 'feedback', icon: Volume2, label: 'Feedback' },
    { id: 'language', icon: Languages, label: 'Language' },
    { id: 'data', icon: Database, label: 'Data' },
    { id: 'about', icon: Info, label: 'About' },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center px-4 py-3 border-b border-white/5 bg-black/30 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
            <Palette size={20} className="text-purple-300" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Settings</h2>
            <p className="text-xs text-white/40">Live Preview • Instant Updates</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-2xl mx-auto p-4 space-y-5" style={{ paddingBottom: 'calc(var(--nav-bottom) + 16px)' }}>
          {/* Section tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
            {sections.map(section => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                    activeSection === section.id
                      ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-200'
                      : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                  }`}
                >
                  <Icon size={16} />
                  {section.label}
                </button>
              );
            })}
          </div>

          {/* THEMES */}
          {activeSection === 'themes' && (
            <>
              <div className="space-y-3">
                <div className="text-xs text-white/50 uppercase tracking-wider">Accent Color</div>
                <div className="flex gap-3">
                  {ACCENT_COLORS.map(color => (
                    <button
                      key={color.id}
                      onClick={() => update('accentColor', color.id)}
                      className={`w-10 h-10 rounded-full transition-transform ${
                        local.accentColor === color.id ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-black' : ''
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${color.primary}, ${color.secondary})`,
                        boxShadow: local.accentColor === color.id ? `0 0 20px ${color.primary}50` : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <div className="text-xs text-white/50 uppercase tracking-wider">Quick Presets</div>
                <div className="grid grid-cols-3 gap-3">
                  {['aurora', 'galaxy', 'neural'].map(preset => (
                    <button
                      key={preset}
                      onClick={() => { update('theme', preset); update('backgroundTheme', preset); }}
                      className={`p-3 rounded-xl text-center transition-all ${
                        local.theme === preset
                          ? 'bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30'
                          : 'bg-white/5 border border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="text-2xl mb-1">
                        {preset === 'aurora' ? '🌌' : preset === 'galaxy' ? '🪐' : '🧠'}
                      </div>
                      <span className="text-xs text-white/70 capitalize">{preset}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* BACKGROUNDS */}
          {activeSection === 'backgrounds' && (
            <div className="space-y-4">
              <div className="text-xs text-white/50 uppercase tracking-wider">Background Theme</div>
              <div className="grid grid-cols-2 gap-3">
                {BACKGROUND_THEMES.map(theme => (
                  <ThemePreviewCard
                    key={theme.id}
                    theme={theme}
                    isSelected={local.backgroundTheme === theme.id}
                    onSelect={() => update('backgroundTheme', theme.id)}
                  />
                ))}
              </div>
              <SliderOption label="Particle Density" value={local.particleDensity} min={0} max={100} suffix="%" onChange={v => update('particleDensity', v)} />
              <SliderOption label="Glow Intensity" value={local.glowIntensity} min={0} max={100} suffix="%" onChange={v => update('glowIntensity', v)} />
            </div>
          )}

          {/* ANIMATIONS */}
          {activeSection === 'animations' && (
            <div className="space-y-4">
              <AnimationOption label="Animation Speed" value={local.animationSpeed} options={['slow', 'normal', 'fast', 'ultra_fast', 'instant']} onChange={v => update('animationSpeed', v)} />
              <AnimationOption label="Page Transition" value={local.pageTransition} options={['fade', 'slide', 'zoom', 'scale', 'flip', 'hero', 'premium']} onChange={v => update('pageTransition', v)} />
              <AnimationOption label="Card Animation" value={local.cardAnimation} options={['fade', 'lift', 'hover', 'glow', 'scale', 'tilt', 'glass']} onChange={v => update('cardAnimation', v)} />
              <AnimationOption label="Button Animation" value={local.buttonAnimation} options={['ripple', 'glow', 'scale', 'magnetic', 'elastic']} onChange={v => update('buttonAnimation', v)} />
              <AnimationOption label="Loading Animation" value={local.loadingAnimation} options={['classic', 'orbit', 'neural', 'particle', 'galaxy', 'premium']} onChange={v => update('loadingAnimation', v)} />
              <AnimationOption label="Navigation Style" value={local.bottomNavAnimation} options={['material', 'floating', 'premium', 'minimal']} onChange={v => update('bottomNavAnimation', v)} />
              <ToggleOption label="Reduced Motion" value={local.reducedMotion} onChange={v => update('reducedMotion', v)} />
            </div>
          )}

          {/* UI STYLE */}
          {activeSection === 'ui' && (
            <div className="space-y-4">
              <SliderOption label="Glass Blur" value={local.glassBlur} min={0} max={100} suffix="%" onChange={v => update('glassBlur', v)} />
              <SliderOption label="Corner Radius" value={local.cornerRadius} min={8} max={32} suffix="px" onChange={v => update('cornerRadius', v)} />
              <SliderOption label="Shadow Depth" value={local.shadowDepth} min={0} max={100} suffix="%" onChange={v => update('shadowDepth', v)} />
              <div className="space-y-2">
                <div className="text-xs text-white/50 uppercase tracking-wider">Font Size</div>
                <div className="flex gap-2">
                  {['small', 'medium', 'large', 'xl'].map(size => (
                    <button
                      key={size}
                      onClick={() => update('fontSize', size)}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all ${
                        local.fontSize === size
                          ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-200'
                          : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                      }`}
                    >
                      {size === 'xl' ? 'XL' : size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PERFORMANCE */}
          {activeSection === 'performance' && (
            <div className="space-y-5">
              {/* Device info */}
              <div className="p-4 rounded-2xl glass-card space-y-2">
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <Cpu size={16} className="text-cyan-300" />
                  <span>Device Detected</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-white/60">
                  <div>RAM: <span className="text-cyan-300">~{device.ramGB} GB</span></div>
                  <div>CPU Cores: <span className="text-cyan-300">{device.cpuCores}</span></div>
                  <div>Device Refresh Rate: <span className="text-cyan-300">{device.refreshRate} Hz</span></div>
                  <div>Target Rendering FPS: <span className="text-cyan-300">{local.fpsLimit} FPS</span></div>
                  <div>Recommended Mode: <span className="text-cyan-300 capitalize">{device.recommendedMode}</span></div>
                </div>
                {local.fpsLimit > device.refreshRate && (
                  <div className="text-[11px] text-amber-400/80 mt-1">
                    Your display supports {device.refreshRate} Hz. The app internally targets {local.fpsLimit} FPS but cannot exceed the hardware refresh rate.
                  </div>
                )}
              </div>

              {/* Auto detect toggle */}
              <ToggleOption label="Auto-Detect Best Mode" value={local.perfAutoDetect} onChange={v => {
                update('perfAutoDetect', v);
                if (v) setPerfMode(device.recommendedMode);
              }} />

              {/* Performance modes */}
              <div className="space-y-2">
                <div className="text-xs text-white/50 uppercase tracking-wider">Performance Mode</div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'smooth', icon: Battery, label: 'Smooth', desc: '≤3GB RAM' },
                    { id: 'standard', icon: Gauge, label: 'Standard', desc: '4-6GB RAM' },
                    { id: 'ultra', icon: Zap, label: 'Ultra', desc: '≥8GB RAM' },
                  ] as const).map(mode => {
                    const Icon = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setPerfMode(mode.id)}
                        className={`p-3 rounded-xl text-center transition-all ${
                          local.performanceMode === mode.id
                            ? 'bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30'
                            : 'bg-white/5 border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <Icon size={20} className={local.performanceMode === mode.id ? 'text-cyan-300 mx-auto mb-1' : 'text-white/50 mx-auto mb-1'} />
                        <div className="text-xs font-semibold text-white">{mode.label}</div>
                        <div className="text-[10px] text-white/40">{mode.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom performance settings */}
              <SliderOption label="Animation Speed" value={local.animationSpeedFactor} min={0} max={200} suffix="%" onChange={v => update('animationSpeedFactor', v)} />
              <SliderOption label="FPS Limit" value={local.fpsLimit} min={30} max={120} step={30} suffix=" fps" onChange={v => update('fpsLimit', v)} />
              <SliderOption label="Blur Level" value={local.blurLevel} min={0} max={100} suffix="%" onChange={v => update('blurLevel', v)} />
              <SliderOption label="Shadow Level" value={local.shadowLevel} min={0} max={100} suffix="%" onChange={v => update('shadowLevel', v)} />
              <SliderOption label="Transition Speed" value={local.transitionSpeed} min={0} max={200} suffix="%" onChange={v => update('transitionSpeed', v)} />
              <ToggleOption label="Memory Optimization" value={local.memoryOptimization} onChange={v => update('memoryOptimization', v)} />
              <ToggleOption label="Background Effects" value={local.backgroundEffects} onChange={v => update('backgroundEffects', v)} />
              <ToggleOption label="Battery Saver" value={local.batterySaver} onChange={v => update('batterySaver', v)} />
              <div className="space-y-2">
                <div className="text-xs text-white/50 uppercase tracking-wider">Rendering Quality</div>
                <div className="flex gap-2">
                  {['low', 'medium', 'high', 'ultra'].map(q => (
                    <button
                      key={q}
                      onClick={() => update('renderingQuality', q)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                        local.renderingQuality === q
                          ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-200'
                          : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FEEDBACK */}
          {activeSection === 'feedback' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/80">Haptic Feedback</span>
                  <ToggleOption inline value={local.hapticEnabled} onChange={v => update('hapticEnabled', v)} />
                </div>
                {local.hapticEnabled && (
                  <div className="flex gap-2">
                    {(['light', 'medium', 'strong', 'premium'] as HapticStrength[]).map(strength => (
                      <button
                        key={strength}
                        onClick={() => { update('hapticStrength', strength); triggerHaptic(strength); }}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                          local.hapticStrength === strength
                            ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-200'
                            : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                        }`}
                      >
                        {strength}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/80">Sound Effects</span>
                  <ToggleOption inline value={local.soundEnabled} onChange={v => { update('soundEnabled', v); if (!v) playSound('click', true); }} />
                </div>
                {local.soundEnabled && (
                  <div className="grid grid-cols-4 gap-2">
                    {['click', 'success', 'navigation', 'notification'].map(sound => (
                      <button
                        key={sound}
                        onClick={() => playSound(sound as any, true)}
                        className="py-2 rounded-lg text-xs bg-white/5 border border-white/10 text-white/60 hover:border-white/20 capitalize"
                      >
                        {sound}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <ToggleOption label="High Performance (120 FPS)" value={local.highPerformance} onChange={v => update('highPerformance', v)} />
            </div>
          )}

          {/* Language Section */}
          {activeSection === 'language' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs text-white/50 uppercase tracking-wider mb-2">Interface Language</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => update('language', lang.code)}
                      className={`px-3 py-2.5 rounded-xl text-sm transition-all ${
                        local.language === lang.code
                          ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-200'
                          : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <div className="font-medium">{lang.native}</div>
                      <div className="text-[10px] text-white/40">{lang.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Data Section */}
          {activeSection === 'data' && (
            <div className="space-y-4">
              <div className="text-xs text-white/50 uppercase tracking-wider">Chat Data</div>
              <button
                onClick={() => { if (onClearChat) onClearChat(); }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 hover:bg-red-500/15 transition text-sm"
              >
                <Trash2 size={16} />
                Clear Current Chat
              </button>
              <button
                onClick={() => { if (onExportChat) onExportChat(); }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition text-sm"
              >
                <Download size={16} />
                Export Chat as JSON
              </button>
              <div className="text-xs text-white/50 uppercase tracking-wider mt-4">Privacy</div>
              <div className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white/50 leading-relaxed">
                Your API keys are stored locally in your browser and Supabase. Chat messages are stored in your Supabase database. No data is sent to third parties except the AI providers you configure.
              </div>
            </div>
          )}

          {/* About Section */}
          {activeSection === 'about' && (
            <div className="space-y-4">
              <div className="text-center py-6">
                <div className="text-2xl font-bold gradient-text mb-1">VIDYA AI</div>
                <div className="text-xs text-white/40">Ultimate Edition v2.0.0</div>
              </div>
              <div className="space-y-2 text-xs text-white/50">
                <div className="flex justify-between"><span>Build</span><span className="text-white/70">2026.07.04</span></div>
                <div className="flex justify-between"><span>AI Providers</span><span className="text-white/70">7 Online + Offline</span></div>
                <div className="flex justify-between"><span>Languages</span><span className="text-white/70">21 Indian + English</span></div>
                <div className="flex justify-between"><span>Storage</span><span className="text-white/70">Supabase</span></div>
              </div>
              <div className="text-[11px] text-white/30 text-center pt-4 border-t border-white/5">
                Made with care for students across India
              </div>
            </div>
          )}

          {/* Reset */}
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-sm transition w-full justify-center"
          >
            <RotateCcw size={14} />
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
});

function SliderOption({ label, value, min, max, step, suffix, onChange }: { label: string; value: number; min: number; max: number; step?: number; suffix: string; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-white/50">
        <span>{label}</span>
        <span className="text-cyan-300">{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step || 1}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer"
        style={{ accentColor: '#a855f7' }}
      />
    </div>
  );
}

function AnimationOption({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <div className="text-xs text-white/50 uppercase tracking-wider">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
              value === opt
                ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-200'
                : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
            }`}
          >
            {opt.replace('_', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToggleOption({ label, value, onChange, inline }: { label?: string; value: boolean; onChange: (v: boolean) => void; inline?: boolean }) {
  const toggle = (
    <div
      onClick={() => onChange(!value)}
      className={`w-10 h-5 rounded-full transition-all cursor-pointer ${value ? 'bg-cyan-500' : 'bg-white/10'}`}
    >
      <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </div>
  );
  if (inline) return toggle;
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer" onClick={() => onChange(!value)}>
      <span className="text-sm text-white/80">{label}</span>
      {toggle}
    </div>
  );
}
