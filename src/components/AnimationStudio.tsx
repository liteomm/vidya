import { memo, useState, useEffect, useRef } from 'react';
import { X, Play, Sparkles, Zap, Palette, RotateCcw, Eye } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';

interface AnimationOptions {
  pageTransition: string;
  cardAnimation: string;
  buttonAnimation: string;
  bottomNavAnimation: string;
  loadingAnimation: string;
  startupAnimation: string;
  chatAnimation: string;
  scrollingPhysics: string;
  animationSpeed: string;
}

interface AnimationStudioProps {
  open: boolean;
  onClose: () => void;
  animations: AnimationOptions;
  onSave: (animations: AnimationOptions) => void;
  lang: LangCode;
}

const ANIMATION_OPTIONS: Record<keyof AnimationOptions, string[]> = {
  pageTransition: ['fade', 'slide', 'zoom', 'scale', 'cube', 'flip', 'hero', 'elastic', 'spring', 'bounce', 'smooth', 'premium'],
  cardAnimation: ['fade', 'lift', 'hover', 'glow', 'scale', 'tilt', 'glass'],
  buttonAnimation: ['ripple', 'glow', 'magnetic', 'elastic', 'material'],
  bottomNavAnimation: ['material', 'floating', 'slide', 'scale', 'bounce', 'premium'],
  loadingAnimation: ['classic', 'orbit', 'neural', 'particle', 'dna', 'infinity', 'galaxy', 'premium'],
  startupAnimation: ['premium', 'minimal', 'fast', 'none'],
  chatAnimation: ['typing', 'streaming', 'word', 'sentence', 'line', 'fade', 'zoom'],
  scrollingPhysics: ['material', 'ios', 'elastic', 'premium'],
  animationSpeed: ['slow', 'normal', 'fast', 'ultra_fast', 'instant'],
};

const DEFAULT_ANIMATIONS: AnimationOptions = {
  pageTransition: 'premium',
  cardAnimation: 'lift',
  buttonAnimation: 'ripple',
  bottomNavAnimation: 'floating',
  loadingAnimation: 'orbit',
  startupAnimation: 'premium',
  chatAnimation: 'streaming',
  scrollingPhysics: 'ios',
  animationSpeed: 'normal',
};

// Animation preview component
function AnimationPreview({ type, value }: { type: string; value: string }) {
  const canvasRef = useRef<HTMLDivElement>(null);

  // Generate demo elements based on type
  const renderPreview = () => {
    switch (type) {
      case 'pageTransition':
        return <PageTransitionPreview variant={value} />;
      case 'cardAnimation':
        return <CardAnimationPreview variant={value} />;
      case 'buttonAnimation':
        return <ButtonAnimationPreview variant={value} />;
      case 'loadingAnimation':
        return <LoadingAnimationPreview variant={value} />;
      case 'bottomNavAnimation':
        return <BottomNavPreview variant={value} />;
      case 'chatAnimation':
        return <ChatAnimationPreview variant={value} />;
      default:
        return <div className="text-white/40 text-sm">Select an option to preview</div>;
    }
  };

  return (
    <div
      ref={canvasRef}
      className="w-full h-40 rounded-xl bg-gradient-to-br from-white/[0.05] to-black/20 border border-white/10 flex items-center justify-center overflow-hidden relative"
    >
      {renderPreview()}
    </div>
  );
}

// Page transition preview
function PageTransitionPreview({ variant }: { variant: string }) {
  const [page, setPage] = useState(0);
  const [transition, setTransition] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransition(true);
      setTimeout(() => {
        setPage(p => p === 0 ? 1 : 0);
        setTransition(false);
      }, 300);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const transitionStyles: Record<string, string> = {
    fade: transition ? 'opacity-0' : 'opacity-100',
    slide: transition ? 'translate-x-4 opacity-0' : 'translate-x-0 opacity-100',
    zoom: transition ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
    scale: transition ? 'scale-75 opacity-0' : 'scale-100 opacity-100',
    flip: transition ? 'rotate-y-90 opacity-0' : 'rotate-y-0 opacity-100',
    hero: transition ? 'scale-105 opacity-0' : 'scale-100 opacity-100',
    elastic: transition ? 'scale-75 -translate-x-4 opacity-0' : 'scale-100 translate-x-0 opacity-100',
    premium: transition ? 'scale-95 blur-sm opacity-0' : 'scale-100 blur-0 opacity-100',
  };

  return (
    <div className="w-full h-full relative">
      <div
        className={`absolute inset-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center transition-all duration-300 ${transitionStyles[variant] || transitionStyles.fade}`}
      >
        <div className="text-lg font-bold text-white/70">Page {page + 1}</div>
      </div>
    </div>
  );
}

// Card animation preview
function CardAnimationPreview({ variant }: { variant: string }) {
  const [hovered, setHovered] = useState(false);

  const cardStyles: Record<string, Record<string, string>> = {
    fade: { base: '', hover: 'opacity-80' },
    lift: { base: '', hover: '-translate-y-2 shadow-xl' },
    hover: { base: '', hover: 'scale-105' },
    glow: { base: '', hover: 'shadow-lg shadow-cyan-500/30' },
    scale: { base: '', hover: 'scale-110' },
    tilt: { base: '', hover: 'rotate-3' },
    glass: { base: '', hover: 'backdrop-blur-xl bg-white/10' },
  };

  const style = cardStyles[variant] || cardStyles.lift;

  return (
    <div
      className={`w-32 h-24 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center cursor-pointer transition-all duration-300 ${hovered ? style.hover : style.base}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="text-sm text-white/70">Hover Me</span>
    </div>
  );
}

// Button animation preview
function ButtonAnimationPreview({ variant }: { variant: string }) {
  const [clicked, setClicked] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: React.MouseEvent) => {
    if (variant === 'ripple') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now();
      setRipples(prev => [...prev, { id, x, y }]);
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
    }
    setClicked(true);
    setTimeout(() => setClicked(false), 300);
  };

  const buttonStyles: Record<string, string> = {
    ripple: 'relative overflow-hidden',
    glow: clicked ? 'shadow-lg shadow-cyan-500/50' : '',
    magnetic: clicked ? '-translate-y-0.5' : '',
    elastic: clicked ? 'scale-90' : 'scale-100',
    material: clicked ? 'bg-white/20' : '',
  };

  return (
    <button
      onClick={handleClick}
      className={`relative w-32 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium transition-all duration-150 ${buttonStyles[variant] || ''}`}
    >
      {ripples.map(r => (
        <span
          key={r.id}
          className="absolute bg-white/40 rounded-full animate-ripple"
          style={{ left: r.x - 10, top: r.y - 10, width: 20, height: 20 }}
        />
      ))}
      <span className="relative z-10">Click Me</span>
    </button>
  );
}

// Loading animation preview
function LoadingAnimationPreview({ variant }: { variant: string }) {
  // Different loading animations
  switch (variant) {
    case 'orbit':
      return (
        <div className="w-20 h-20 relative">
          <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
        </div>
      );
    case 'neural':
      return (
        <svg viewBox="0 0 100 100" className="w-20 h-20 animate-pulse">
          <circle cx="50" cy="25" r="8" fill="#22d3ee" className="animate-ping" />
          <circle cx="25" cy="75" r="8" fill="#a855f7" className="animate-ping" style={{ animationDelay: '0.2s' }} />
          <circle cx="75" cy="75" r="8" fill="#3b82f6" className="animate-ping" style={{ animationDelay: '0.4s' }} />
          <line x1="50" y1="25" x2="25" y2="75" stroke="#22d3ee" strokeWidth="2" opacity="0.5" />
          <line x1="50" y1="25" x2="75" y2="75" stroke="#a855f7" strokeWidth="2" opacity="0.5" />
        </svg>
      );
    case 'particle':
      return (
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="w-2 h-4 bg-gradient-to-b from-cyan-400 to-purple-500 rounded animate-bounce"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      );
    case 'dna':
      return (
        <div className="w-12 h-20 flex items-center justify-center">
          <div className="w-10 h-16 relative animate-spin" style={{ animationDuration: '2s' }}>
            <div className="absolute w-2 h-2 rounded-full bg-cyan-400 left-0 animate-ping" />
            <div className="absolute w-2 h-2 rounded-full bg-purple-500 right-0 animate-ping" style={{ animationDelay: '0.5s' }} />
          </div>
        </div>
      );
    case 'galaxy':
      return (
        <div className="w-20 h-20 relative animate-spin-slow">
          <div className="absolute inset-4 rounded-full border border-cyan-500/30" />
          <div className="absolute inset-2 rounded-full border border-purple-500/20" style={{ animation: 'spin 3s linear infinite reverse' }} />
          <div className="absolute top-1/2 left-0 w-2 h-2 rounded-full bg-cyan-400 -translate-y-1/2" />
          <div className="absolute top-1/2 right-0 w-2 h-2 rounded-full bg-purple-500 -translate-y-1/2" />
        </div>
      );
    case 'infinity':
      return (
        <div className="w-20 h-10 relative">
          <svg viewBox="0 0 100 50" className="w-full h-full">
            <path
              d="M25 25 C25 10 40 10 50 25 C60 40 75 40 75 25 C75 10 60 10 50 25 C40 40 25 40 25 25"
              fill="none"
              stroke="url(#infGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              className="animate-dash"
            />
            <defs>
              <linearGradient id="infGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );
    case 'premium':
      return (
        <div className="w-16 h-16 relative">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 animate-pulse" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-r from-cyan-500/30 to-purple-500/30 animate-ping" />
          <div className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600" />
        </div>
      );
    default:
      return (
        <div className="flex gap-2">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-3 h-3 rounded-full bg-cyan-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      );
  }
}

// Bottom nav preview
function BottomNavPreview({ variant }: { variant: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="flex justify-around p-2 rounded-2xl bg-white/5 border border-white/10">
        {['H', 'C', 'M', 'S'].map((item, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-all duration-300 ${
              active === i
                ? 'bg-gradient-to-br from-cyan-500 to-purple-600 text-white'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

// Chat animation preview
function ChatAnimationPreview({ variant }: { variant: string }) {
  return (
    <div className="w-full px-4 space-y-2">
      <div className="flex justify-end">
        <div className="px-3 py-2 rounded-xl bg-cyan-500/20 text-xs text-white/80 max-w-[70%]">
          Hello!
        </div>
      </div>
      <div className="flex justify-start">
        <div className="px-3 py-2 rounded-xl bg-white/5 text-xs text-white/70 max-w-[70%] animate-fade-in">
          Hi! How can I help?
        </div>
      </div>
    </div>
  );
}

export const AnimationStudio = memo(function AnimationStudio({
  open,
  onClose,
  animations,
  onSave,
  lang,
}: AnimationStudioProps) {
  const [local, setLocal] = useState<AnimationOptions>(animations);
  const [activeCategory, setActiveCategory] = useState<keyof AnimationOptions>('pageTransition');
  const [previewKey, setPreviewKey] = useState(0);

  useEffect(() => {
    setLocal(animations);
  }, [animations, open]);

  if (!open) return null;

  const categories: { key: keyof AnimationOptions; icon: React.ElementType; title: string }[] = [
    { key: 'pageTransition', icon: Sparkles, title: t('page_transition', lang) },
    { key: 'cardAnimation', icon: Zap, title: t('card_animation', lang) },
    { key: 'buttonAnimation', icon: Sparkles, title: t('button_animation', lang) },
    { key: 'bottomNavAnimation', icon: Zap, title: 'Navigation' },
    { key: 'loadingAnimation', icon: Play, title: t('loading_animation', lang) },
    { key: 'startupAnimation', icon: Zap, title: t('startup_animation', lang) },
    { key: 'chatAnimation', icon: Sparkles, title: t('chat_animation', lang) },
    { key: 'scrollingPhysics', icon: Zap, title: t('scrolling_physics', lang) },
    { key: 'animationSpeed', icon: Zap, title: t('animation_speed', lang) },
  ];

  const updateAnimation = (key: keyof AnimationOptions, value: string) => {
    setLocal(prev => ({ ...prev, [key]: value }));
    setPreviewKey(k => k + 1); // Force preview refresh
  };

  const handleSave = async () => {
    onSave(local);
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30">
              <Play size={20} className="text-cyan-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{t('animation_studio', lang)}</h2>
              <p className="text-xs text-white/40">Live preview • No restart needed</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition">
            <X size={22} className="text-white/60" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto scrollbar-thin max-h-[70vh]">
          <div className="p-4 space-y-4">
            {/* Category tabs */}
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    activeCategory === cat.key
                      ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-200'
                      : 'bg-white/5 border border-white/10 text-white/60 hover:text-white/80'
                  }`}
                >
                  <cat.icon size={14} />
                  {cat.title}
                </button>
              ))}
            </div>

            {/* Live preview */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-white/50">
                <Eye size={14} />
                Live Preview
              </div>
              <AnimationPreview type={activeCategory} value={local[activeCategory]} />
            </div>

            {/* Options for active category */}
            <div className="space-y-2">
              <div className="text-xs text-white/50 uppercase tracking-wider">Options</div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {ANIMATION_OPTIONS[activeCategory].map(opt => (
                  <button
                    key={opt}
                    onClick={() => updateAnimation(activeCategory, opt)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all capitalize ${
                      local[activeCategory] === opt
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-lg shadow-cyan-500/20'
                        : 'bg-white/5 border border-white/10 text-white/60 hover:border-white/20'
                    }`}
                  >
                    {t(opt, lang)}
                  </button>
                ))}
              </div>
            </div>

            {/* Speed slider for animation speed */}
            {activeCategory === 'animationSpeed' && (
              <div className="mt-4">
                <input
                  type="range"
                  min="0"
                  max="4"
                  value={['slow', 'normal', 'fast', 'ultra_fast', 'instant'].indexOf(local.animationSpeed)}
                  onChange={e => {
                    const speeds = ['slow', 'normal', 'fast', 'ultra_fast', 'instant'];
                    updateAnimation('animationSpeed', speeds[parseInt(e.target.value)]);
                  }}
                  className="w-full h-2 rounded-full bg-white/10 appearance-none cursor-pointer"
                  style={{ accentColor: '#22d3ee' }}
                />
                <div className="flex justify-between text-xs text-white/40 mt-1">
                  <span>Slow</span>
                  <span>Instant</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center gap-3 px-4 py-3 border-t border-white/5 bg-black/50 backdrop-blur-xl">
          <button
            onClick={() => setLocal(DEFAULT_ANIMATIONS)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-sm transition"
          >
            <RotateCcw size={14} />
            Reset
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

export { DEFAULT_ANIMATIONS, ANIMATION_OPTIONS };
export type { AnimationOptions };
