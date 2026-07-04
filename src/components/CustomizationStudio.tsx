import { memo, useState, useCallback, useEffect, useRef, useReducer } from 'react';
import {
  X, Palette, Sparkles, Cpu, Globe, Gauge, Volume2, Bell,
  Eye, RotateCcw, Play, ChevronRight, Check
} from 'lucide-react';
import { t, LangCode } from '../lib/i18n';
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
import { forceReducer } from '../lib/forceReducer';

interface CustomizationStudioProps {
  open: boolean;
  onClose: () => void;
  customization: AppCustomization;
  onSave: (c: AppCustomization) => void;
  lang: LangCode;
}

type CustomizationAction =
  | { type: 'SET'; key: keyof AppCustomization; value: any }
  | { type: 'RESET' };

function customizationReducer(state: AppCustomization, action: CustomizationAction): AppCustomization {
  switch (action.type) {
    case 'SET':
      return { ...state, [action.key]: action.value };
    case 'RESET':
      return DEFAULT_CUSTOMIZATION;
    default:
      return state;
  }
}

export const CustomizationStudio = memo(function CustomizationStudio({
  open,
  onClose,
  customization,
  onSave,
  lang,
}: CustomizationStudioProps) {
  const [local, dispatch] = useReducer(customizationReducer, customization);
  const [activeSection, setActiveSection] = useState<string>('themes');
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dispatch({ type: 'RESET' });
    Object.entries(customization).forEach(([key, value]) => {
      dispatch({ type: 'SET', key: key as keyof AppCustomization, value });
    });
  }, [customization, open]);

  if (!open) return null;

  const update = <K extends keyof AppCustomization>(key: K, value: AppCustomization[K]) => {
    dispatch({ type: 'SET', key, value });
    // Instant haptic feedback
    if (local.hapticEnabled) {
      triggerHaptic('light');
    }
  };

  const sections = [
    { id: 'themes', icon: Palette, label: 'Theme' },
    { id: 'backgrounds', icon: Globe, label: 'Background' },
    { id: 'animations', icon: Sparkles, label: 'Animations' },
    { id: 'ui', icon: Gauge, label: 'UI Style' },
    { id: 'feedback', icon: Volume2, label: 'Feedback' },
  ];

  const handleSave = () => {
    if (local.hapticEnabled) {
      triggerHaptic('medium');
    }
    playSound('success', local.soundEnabled);
    onSave(local);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-gradient-to-br from-[#0a0c12] to-[#05060a] border border-white/10 animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4 border-b border-white/5 bg-black/70 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
              <Palette size={20} className="text-purple-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Customization Studio</h2>
              <p className="text-xs text-white/40">Live Preview • Instant Updates</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition">
            <X size={22} className="text-white/60" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-[70vh]">
          {/* Section tabs */}
          <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-thin border-b border-white/5">
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  activeSection === section.id
                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-200'
                    : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                }`}
              >
                <section.icon size={16} />
                {section.label}
              </button>
            ))}
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-5">
            {/* THEMES SECTION */}
            {activeSection === 'themes' && (
              <>
                {/* Accent Colors */}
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

                {/* Quick Theme Presets */}
                <div className="space-y-3">
                  <div className="text-xs text-white/50 uppercase tracking-wider">Quick Presets</div>
                  <div className="grid grid-cols-3 gap-3">
                    {['aurora', 'galaxy', 'neural'].map(preset => (
                      <button
                        key={preset}
                        onClick={() => {
                          update('theme', preset);
                          update('backgroundTheme', preset);
                        }}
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

            {/* BACKGROUNDS SECTION */}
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

                {/* Particle Density */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>Particle Density</span>
                    <span className="text-cyan-300">{local.particleDensity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={local.particleDensity}
                    onChange={e => update('particleDensity', parseInt(e.target.value))}
                    className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer"
                    style={{ accentColor: '#a855f7' }}
                  />
                </div>

                {/* Glow Intensity */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>Glow Intensity</span>
                    <span className="text-purple-300">{local.glowIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={local.glowIntensity}
                    onChange={e => update('glowIntensity', parseInt(e.target.value))}
                    className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer"
                    style={{ accentColor: '#a855f7' }}
                  />
                </div>
              </div>
            )}

            {/* ANIMATIONS SECTION */}
            {activeSection === 'animations' && (
              <div className="space-y-4">
                {/* Animation Speed */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>Animation Speed</span>
                    <span className="text-amber-300 capitalize">{local.animationSpeed}</span>
                  </div>
                  <div className="flex gap-2">
                    {['slow', 'normal', 'fast', 'ultra_fast', 'instant'].map(speed => (
                      <button
                        key={speed}
                        onClick={() => update('animationSpeed', speed)}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                          local.animationSpeed === speed
                            ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-200'
                            : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                        }`}
                      >
                        {speed.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Page Transition */}
                <AnimationOption
                  label="Page Transition"
                  value={local.pageTransition}
                  options={['fade', 'slide', 'zoom', 'scale', 'flip', 'hero', 'premium']}
                  onChange={v => update('pageTransition', v)}
                />

                {/* Card Animation */}
                <AnimationOption
                  label="Card Animation"
                  value={local.cardAnimation}
                  options={['fade', 'lift', 'hover', 'glow', 'scale', 'tilt', 'glass']}
                  onChange={v => update('cardAnimation', v)}
                />

                {/* Button Animation */}
                <AnimationOption
                  label="Button Animation"
                  value={local.buttonAnimation}
                  options={['ripple', 'glow', 'scale', 'magnetic', 'elastic']}
                  onChange={v => update('buttonAnimation', v)}
                />

                {/* Loading Animation */}
                <AnimationOption
                  label="Loading Animation"
                  value={local.loadingAnimation}
                  options={['classic', 'orbit', 'neural', 'particle', 'galaxy', 'premium']}
                  onChange={v => update('loadingAnimation', v)}
                />

                {/* Bottom Nav Animation */}
                <AnimationOption
                  label="Navigation Style"
                  value={local.bottomNavAnimation}
                  options={['material', 'floating', 'premium', 'minimal']}
                  onChange={v => update('bottomNavAnimation', v)}
                />

                {/* Reduced Motion */}
                <div
                  onClick={() => update('reducedMotion', !local.reducedMotion)}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer"
                >
                  <span className="text-sm text-white/80">Reduced Motion</span>
                  <div className={`w-10 h-5 rounded-full transition-all ${local.reducedMotion ? 'bg-cyan-500' : 'bg-white/10'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${local.reducedMotion ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                </div>
              </div>
            )}

            {/* UI STYLE SECTION */}
            {activeSection === 'ui' && (
              <div className="space-y-4">
                {/* Glass Blur */}
                <SliderOption
                  label="Glass Blur"
                  value={local.glassBlur}
                  min={0}
                  max={100}
                  suffix="%"
                  onChange={v => update('glassBlur', v)}
                />

                {/* Corner Radius */}
                <SliderOption
                  label="Corner Radius"
                  value={local.cornerRadius}
                  min={8}
                  max={32}
                  suffix="px"
                  onChange={v => update('cornerRadius', v)}
                />

                {/* Shadow Depth */}
                <SliderOption
                  label="Shadow Depth"
                  value={local.shadowDepth}
                  min={0}
                  max={100}
                  suffix="%"
                  onChange={v => update('shadowDepth', v)}
                />

                {/* Font Size */}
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

            {/* FEEDBACK SECTION */}
            {activeSection === 'feedback' && (
              <div className="space-y-4">
                {/* Haptic Feedback */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white/80">Haptic Feedback</span>
                    <div
                      onClick={() => update('hapticEnabled', !local.hapticEnabled)}
                      className={`w-10 h-5 rounded-full transition-all cursor-pointer ${local.hapticEnabled ? 'bg-cyan-500' : 'bg-white/10'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${local.hapticEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                  </div>

                  {local.hapticEnabled && (
                    <div className="flex gap-2">
                      {(['light', 'medium', 'strong', 'premium'] as HapticStrength[]).map(strength => (
                        <button
                          key={strength}
                          onClick={() => {
                            update('hapticStrength', strength);
                            triggerHaptic(strength);
                          }}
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

                {/* Sound Effects */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white/80">Sound Effects</span>
                    <div
                      onClick={() => {
                        update('soundEnabled', !local.soundEnabled);
                        if (!local.soundEnabled) playSound('click', true);
                      }}
                      className={`w-10 h-5 rounded-full transition-all cursor-pointer ${local.soundEnabled ? 'bg-cyan-500' : 'bg-white/10'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${local.soundEnabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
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

                {/* High Performance Mode */}
                <div
                  onClick={() => update('highPerformance', !local.highPerformance)}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer"
                >
                  <div>
                    <span className="text-sm text-white/80">High Performance</span>
                    <p className="text-xs text-white/40 mt-0.5">Target 120 FPS where supported</p>
                  </div>
                  <div className={`w-10 h-5 rounded-full transition-all ${local.highPerformance ? 'bg-cyan-500' : 'bg-white/10'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${local.highPerformance ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center gap-3 px-4 py-3 border-t border-white/5 bg-black/70 backdrop-blur-xl">
          <button
            onClick={() => dispatch({ type: 'RESET' })}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-sm transition"
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 text-white font-medium text-sm active:scale-[0.98] transition shadow-lg shadow-purple-500/20"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
});

// Slider component
function SliderOption({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (v: number) => void;
}) {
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
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer"
        style={{ accentColor: '#a855f7' }}
      />
    </div>
  );
}

// Animation option with selector
function AnimationOption({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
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
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export { DEFAULT_CUSTOMIZATION };
export type { AppCustomization };
