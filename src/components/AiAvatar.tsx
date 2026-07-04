import { memo, useEffect, useState } from 'react';
import { AI_AVATARS, getAvatar, ProviderAvatar } from '../lib/themes';

interface AiAvatarProps {
  providerId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  thinking?: boolean;
  showGlow?: boolean;
  className?: string;
}

export const AiAvatar = memo(function AiAvatar({
  providerId,
  size = 'md',
  animated = true,
  thinking = false,
  showGlow = true,
  className = '',
}: AiAvatarProps) {
  const avatar = getAvatar(providerId);
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    if (!animated || !thinking) return;
    const interval = setInterval(() => {
      setPulsePhase(p => (p + 1) % 4);
    }, 300);
    return () => clearInterval(interval);
  }, [animated, thinking]);

  const sizeClasses = {
    sm: 'w-8 h-8 text-lg',
    md: 'w-12 h-12 text-2xl',
    lg: 'w-16 h-16 text-3xl',
    xl: 'w-24 h-24 text-5xl',
  };

  const sizeClass = sizeClasses[size];

  return (
    <div className={`relative ${className}`}>
      {/* Glow background */}
      {showGlow && (
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${avatar.gradient} opacity-30 blur-lg transition-opacity duration-300 ${animated ? 'animate-pulse' : ''}`}
          style={{
            transform: thinking ? `scale(${1 + pulsePhase * 0.05})` : 'scale(1)',
          }}
        />
      )}

      {/* Avatar container */}
      <div
        className={`relative ${sizeClass} rounded-full bg-gradient-to-br ${avatar.gradient} flex items-center justify-center shadow-lg transition-transform duration-200 ${
          animated && thinking ? 'animate-bounce' : ''
        }`}
        style={{
          boxShadow: showGlow ? `0 0 20px ${avatar.glowColor}, inset 0 0 20px rgba(255,255,255,0.1)` : undefined,
          transform: thinking ? `scale(${1 + (pulsePhase % 2) * 0.05})` : 'scale(1)',
        }}
      >
        {/* Inner glow */}
        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/20 to-transparent" />

        {/* Emoji */}
        <span
          className={`relative z-10 ${thinking ? 'animate-pulse' : ''}`}
          role="img"
          aria-label={avatar.name}
        >
          {avatar.emoji}
        </span>
      </div>

      {/* Thinking indicator dots */}
      {thinking && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-white/80"
              style={{
                animation: `bounce 0.6s ease-in-out ${i * 0.1}s infinite`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
});

// AI Avatar with name and status
interface AiAvatarCardProps {
  providerId: string;
  showName?: boolean;
  showPersonality?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export const AiAvatarCard = memo(function AiAvatarCard({
  providerId,
  showName = true,
  showPersonality = true,
  active = false,
  onClick,
}: AiAvatarCardProps) {
  const avatar = getAvatar(providerId);

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 ${
        active
          ? 'bg-gradient-to-r from-white/[0.08] to-white/[0.04] border border-white/20 shadow-lg'
          : 'hover:bg-white/5'
      }`}
      style={{
        boxShadow: active ? `0 0 30px ${avatar.glowColor}` : undefined,
      }}
    >
      <AiAvatar providerId={providerId} size="md" animated={active} showGlow={active} />
      <div className="flex-1 text-left">
        {showName && (
          <div className="text-sm font-medium text-white/90">{avatar.name}</div>
        )}
        {showPersonality && (
          <div className="text-xs text-white/50 mt-0.5">{avatar.personality}</div>
        )}
      </div>
      {active && (
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      )}
    </button>
  );
});

// Animated thinking avatar for response generation
interface ThinkingAvatarProps {
  providerId: string;
  message?: string;
}

export const ThinkingAvatar = memo(function ThinkingAvatar({
  providerId,
  message = 'Thinking...',
}: ThinkingAvatarProps) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(d => (d.length >= 3 ? '' : d + '.'));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 px-4 py-3 animate-fade-in">
      <AiAvatar providerId={providerId} size="md" animated thinking showGlow />
      <div className="flex flex-col">
        <span className="text-sm text-white/70">{message}{dots}</span>
        <div className="flex gap-1 mt-1">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className="w-4 h-1 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
              style={{
                animation: `wave 1s ease-in-out ${i * 0.1}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
});

// Avatar grid for AI selection
interface AvatarGridProps {
  onSelect?: (providerId: string) => void;
  activeProvider?: string;
}

export const AvatarGrid = memo(function AvatarGrid({
  onSelect,
  activeProvider,
}: AvatarGridProps) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {Object.entries(AI_AVATARS).map(([id, avatar]) => (
        <button
          key={id}
          onClick={() => onSelect?.(id)}
          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all ${
            activeProvider === id
              ? 'bg-gradient-to-br from-white/[0.1] to-white/[0.05] border border-white/20'
              : 'hover:bg-white/5'
          }`}
        >
          <AiAvatar
            providerId={id}
            size="md"
            animated={activeProvider === id}
            showGlow={activeProvider === id}
          />
          <span className="text-[10px] text-white/60 truncate max-w-full">
            {avatar.emoji}
          </span>
        </button>
      ))}
    </div>
  );
});

// Streaming response avatar
interface StreamingAvatarProps {
  providerId: string;
  isActive: boolean;
}

export const StreamingAvatar = memo(function StreamingAvatar({
  providerId,
  isActive,
}: StreamingAvatarProps) {
  const [activeWave, setActiveWave] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setActiveWave(w => (w + 1) % 4);
    }, 150);
    return () => clearInterval(interval);
  }, [isActive]);

  const avatar = getAvatar(providerId);

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <AiAvatar providerId={providerId} size="sm" animated={isActive} showGlow={isActive} />
        {/* Sound wave indicator */}
        {isActive && (
          <div className="absolute -right-1 -bottom-1 flex gap-0.5">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-0.5 bg-gradient-to-t from-cyan-400 to-purple-500 rounded-full"
                style={{
                  height: `${4 + (activeWave === i ? 8 : 4)}px`,
                  transition: 'height 0.15s ease',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export { AI_AVATARS };
