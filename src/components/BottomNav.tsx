import { memo, useState, useRef, useEffect } from 'react';
import { Home, MessageCircle, Cpu, Wrench, Settings } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';

type NavItem = 'home' | 'chat' | 'models' | 'tools' | 'settings';

interface BottomNavProps {
  active: NavItem;
  onChange: (item: NavItem) => void;
  lang: LangCode;
  variant: 'material' | 'floating' | 'slide' | 'scale' | 'bounce' | 'premium';
}

const NAV_ITEMS: { id: NavItem; icon: React.ElementType; labelKey: string }[] = [
  { id: 'home', icon: Home, labelKey: 'nav_home' },
  { id: 'chat', icon: MessageCircle, labelKey: 'nav_chat' },
  { id: 'models', icon: Cpu, labelKey: 'nav_models' },
  { id: 'tools', icon: Wrench, labelKey: 'nav_tools' },
  { id: 'settings', icon: Settings, labelKey: 'nav_settings' },
];

export const BottomNav = memo(function BottomNav({ active, onChange, lang, variant }: BottomNavProps) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; item: NavItem }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent, item: NavItem) => {
    if (variant === 'material' || variant === 'premium') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const id = Date.now();
      setRipples(prev => [...prev, { id, x, y, item }]);
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
    }
    onChange(item);
  };

  // Container styles based on variant
  const containerStyle: Record<string, string> = {
    material: 'bg-black/50 backdrop-blur-xl border-t border-white/5',
    floating: 'mx-4 mb-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl',
    slide: 'bg-black/50 backdrop-blur-xl border-t border-white/5',
    scale: 'bg-black/50 backdrop-blur-xl border-t border-white/5',
    bounce: 'bg-black/50 backdrop-blur-xl border-t border-white/5',
    premium: 'mx-3 mb-3 rounded-3xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-xl border border-white/[0.08] shadow-2xl',
  };

  return (
    <nav
      ref={containerRef}
      className={`sticky bottom-0 z-30 safe-bottom ${containerStyle[variant]}`}
      style={{
        boxShadow: variant === 'premium' ? '0 -10px 40px rgba(34, 211, 238, 0.1), 0 -5px 20px rgba(168, 85, 247, 0.1)' : undefined,
      }}
    >
      {/* Gradient top border for premium */}
      {variant === 'premium' && (
        <div
          className="absolute top-0 left-0 right-0 h-px opacity-50"
          style={{
            background: 'linear-gradient(90deg, transparent 10%, rgba(34, 211, 238, 0.5) 50%, rgba(168, 85, 247, 0.5) 50%, transparent 90%)',
          }}
        />
      )}

      <div className="flex items-center justify-around py-2 px-2 relative">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <button
              key={item.id}
              onPointerDown={(e) => handlePointerDown(e, item.id)}
              className={`relative flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all ${
                variant === 'scale' && isActive ? 'scale-110' :
                variant === 'bounce' && isActive ? 'animate-bounce' : ''
              }`}
              style={{
                flex: variant === 'material' ? 1 : undefined,
                minWidth: 60,
              }}
            >
              {/* Ripple effects */}
              {ripples
                .filter(r => r.item === item.id)
                .map(r => (
                  <span
                    key={r.id}
                    className="absolute rounded-full bg-white/30 animate-ripple pointer-events-none"
                    style={{ left: r.x - 20, top: r.y - 20, width: 40, height: 40 }}
                  />
                ))}

              {/* Active background */}
              {isActive && (
                <div
                  className={`absolute inset-1 rounded-xl transition-all ${
                    variant === 'premium'
                      ? 'bg-gradient-to-br from-cyan-500/15 to-purple-500/15 border border-cyan-500/20'
                      : variant === 'floating'
                        ? 'bg-white/10'
                        : 'bg-cyan-500/15'
                  }`}
                  style={{
                    animation: variant === 'slide' ? 'slideIn 0.2s ease-out' : undefined,
                  }}
                />
              )}

              {/* Icon */}
              <Icon
                size={22}
                className={`relative z-10 transition-all ${
                  isActive
                    ? 'text-cyan-300'
                    : 'text-white/40 group-hover:text-white/60'
                }`}
                strokeWidth={isActive ? 2.5 : 2}
              />

              {/* Label */}
              <span
                className={`text-[10px] font-medium transition-all ${
                  isActive
                    ? 'text-cyan-200/80'
                    : 'text-white/40'
                }`}
              >
                {t(item.labelKey, lang)}
              </span>

              {/* Active dot */}
              {isActive && variant === 'premium' && (
                <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
});

// Compact floating action button variant
export function FloatingNavButton({ onClick, lang }: { onClick: () => void; lang: LangCode }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 text-white shadow-lg shadow-cyan-500/30 flex items-center justify-center active:scale-90 transition-transform"
      style={{
        boxShadow: '0 4px 20px rgba(34, 211, 238, 0.3), 0 0 40px rgba(168, 85, 247, 0.2)',
      }}
    >
      <Home size={24} />
    </button>
  );
}
