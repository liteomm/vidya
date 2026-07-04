import { memo, useState, useRef, useCallback, useEffect } from 'react';
import { Home, MessageCircle, Cpu, Wrench, Settings } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';
import { triggerHaptic, playSound, HapticStrength } from '../lib/themes';

type NavItem = 'home' | 'chat' | 'models' | 'tools' | 'settings';

interface GlassBottomNavProps {
  active: NavItem;
  onChange: (item: NavItem) => void;
  lang: LangCode;
  glassBlur: number;
  glowIntensity: number;
  cornerRadius: number;
  hapticEnabled: boolean;
  hapticStrength: HapticStrength;
  soundEnabled: boolean;
  variant: 'material' | 'floating' | 'premium';
}

const NAV_ITEMS: { id: NavItem; icon: React.ElementType; labelKey: string; color: string }[] = [
  { id: 'home', icon: Home, labelKey: 'nav_home', color: '#22d3ee' },
  { id: 'chat', icon: MessageCircle, labelKey: 'nav_chat', color: '#a855f7' },
  { id: 'models', icon: Cpu, labelKey: 'nav_models', color: '#3b82f6' },
  { id: 'tools', icon: Wrench, labelKey: 'nav_tools', color: '#f59e0b' },
  { id: 'settings', icon: Settings, labelKey: 'nav_settings', color: '#64748b' },
];

export const GlassBottomNav = memo(function GlassBottomNav({
  active,
  onChange,
  lang,
  glassBlur,
  glowIntensity,
  cornerRadius,
  hapticEnabled,
  hapticStrength,
  soundEnabled,
  variant,
}: GlassBottomNavProps) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; item: NavItem }[]>([]);
  const [hoveredItem, setHoveredItem] = useState<NavItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  const itemRefs = useRef<Record<NavItem, HTMLButtonElement | null>>({
    home: null,
    chat: null,
    models: null,
    tools: null,
    settings: null,
  });

  // Update indicator position — centered under the active item, relative to the nav container
  useEffect(() => {
    const activeEl = itemRefs.current[active];
    const container = containerRef.current;
    if (activeEl && container) {
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      // Center a 50%-width indicator under the item
      setIndicatorStyle({
        left: itemRect.left - containerRect.left + itemRect.width * 0.25,
        width: itemRect.width * 0.5,
      });
    }
  }, [active, cornerRadius]);

  const handlePointerDown = useCallback((e: React.PointerEvent, item: NavItem) => {
    // Ripple effect
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples(prev => [...prev, { id, x, y, item }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);

    // Haptic
    if (hapticEnabled) {
      triggerHaptic(hapticStrength);
    }

    // Sound
    playSound('navigation', soundEnabled);

    onChange(item);
  }, [hapticEnabled, hapticStrength, soundEnabled, onChange]);

  const blurValue = Math.max(8, glassBlur * 0.2);

  return (
    <nav
      ref={containerRef}
      className="fixed bottom-0 left-0 right-0 z-50 px-3 pb-3 pt-1 pointer-events-none"
      style={{
        background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
    >
      <div
        className={`relative max-w-lg mx-auto pointer-events-auto overflow-visible ${
          variant === 'floating' ? 'mx-4' : ''
        }`}
        style={{
          borderRadius: cornerRadius * 1.5,
          background: `linear-gradient(135deg, rgba(255,255,255,${0.08 + glowIntensity * 0.001}) 0%, rgba(255,255,255,${0.02 + glowIntensity * 0.0005}) 100%)`,
          backdropFilter: `blur(${blurValue}px) saturate(180%)`,
          WebkitBackdropFilter: `blur(${blurValue}px) saturate(180%)`,
          boxShadow: `
            0 -4px 30px rgba(0,0,0,0.3),
            0 0 40px rgba(34,211,238,${glowIntensity * 0.002}),
            inset 0 1px 0 rgba(255,255,255,0.1),
            inset 0 -1px 0 rgba(0,0,0,0.2)
          `,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {/* Animated glow border */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ borderRadius: cornerRadius * 1.5 }}
        >
          <div
            className="absolute inset-0 opacity-50"
            style={{
              background: `linear-gradient(90deg, transparent 0%, rgba(34,211,238,${glowIntensity * 0.003}) 25%, rgba(168,85,247,${glowIntensity * 0.003}) 50%, rgba(34,211,238,${glowIntensity * 0.003}) 75%, transparent 100%)`,
              backgroundSize: '200% 100%',
              animation: 'gradientShift 8s linear infinite',
            }}
          />
        </div>

        {/* Active indicator */}
        <div
          ref={indicatorRef}
          className="absolute top-1 h-1 rounded-full transition-all duration-300 ease-out"
          style={{
            left: indicatorStyle.left,
            width: indicatorStyle.width,
            background: 'linear-gradient(90deg, #22d3ee, #a855f7)',
            boxShadow: '0 0 12px rgba(34,211,238,0.5)',
          }}
        />

        {/* Nav items */}
        <div className="flex items-center justify-around py-2.5 px-1 relative z-10">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            const isHovered = hoveredItem === item.id;

            return (
              <button
                key={item.id}
                ref={el => { itemRefs.current[item.id] = el; }}
                onPointerDown={(e) => handlePointerDown(e, item.id)}
                onPointerEnter={() => setHoveredItem(item.id)}
                onPointerLeave={() => setHoveredItem(null)}
                className={`relative flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-200 ${
                  isActive ? '' : 'hover:bg-white/5'
                }`}
              >
                {/* Ripple effects */}
                {ripples
                  .filter(r => r.item === item.id)
                  .map(r => (
                    <span
                      key={r.id}
                      className="absolute rounded-full bg-white/30 animate-ripple pointer-events-none"
                      style={{
                        left: r.x - 25,
                        top: r.y - 25,
                        width: 50,
                        height: 50,
                      }}
                    />
                  ))}

                {/* Glow background for active */}
                {isActive && (
                  <div
                    className="absolute inset-0 rounded-xl transition-opacity duration-200"
                    style={{
                      background: `radial-gradient(circle at center, ${item.color}15 0%, transparent 70%)`,
                      boxShadow: `0 0 20px ${item.color}20`,
                    }}
                  />
                )}

                {/* Icon container */}
                <div
                  className={`relative p-1.5 rounded-lg transition-all duration-200 ${
                    isActive ? '' : isHovered ? 'bg-white/5' : ''
                  }`}
                  style={{
                    boxShadow: isActive ? `0 0 16px ${item.color}50` : undefined,
                    transform: isActive || isHovered ? 'scale(1.1)' : 'scale(1)',
                  }}
                >
                  <Icon
                    size={22}
                    className={`transition-all duration-200 ${
                      isActive ? 'text-cyan-300' : 'text-white/50'
                    }`}
                    strokeWidth={isActive ? 2.5 : 2}
                    style={{
                      filter: isActive ? `drop-shadow(0 0 8px ${item.color})` : undefined,
                    }}
                  />

                  {/* Active dot indicator */}
                  {isActive && (
                    <div
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                      style={{ background: item.color }}
                    />
                  )}
                </div>

                {/* Label */}
                <span
                  className={`text-[10px] font-medium transition-all duration-200 ${
                    isActive ? 'text-cyan-200' : 'text-white/40'
                  }`}
                >
                  {t(item.labelKey, lang)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
});
