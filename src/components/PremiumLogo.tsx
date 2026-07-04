import { memo } from 'react';

interface PremiumLogoProps {
  size?: number;
  animated?: boolean;
  showText?: boolean;
  variant?: 'default' | 'orbit' | 'neural' | 'galaxy';
  className?: string;
}

export const PremiumLogo = memo(function PremiumLogo({
  size = 64,
  animated = true,
  showText = false,
  variant = 'default',
  className = '',
}: PremiumLogoProps) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        className={`relative ${animated ? 'animate-float' : ''}`}
        style={{ width: size, height: size }}
      >
        {/* Outer glow halo */}
        <div
          className="absolute inset-0 rounded-3xl animate-glow-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(34, 211, 238, 0.5), rgba(168, 85, 247, 0.3), transparent)',
            filter: 'blur(12px)',
            transform: 'scale(1.3)',
          }}
        />

        {/* Inner glow */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: 'radial-gradient(circle at 30% 30%, rgba(34, 211, 238, 0.3), transparent 50%)',
            filter: 'blur(4px)',
          }}
        />

        {/* Main SVG */}
        <svg viewBox="0 0 128 128" width={size} height={size} className="relative z-10">
          <defs>
            <linearGradient id="prem-g1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="prem-g2" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <radialGradient id="prem-core" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#3b82f6" />
            </radialGradient>
            <filter id="prem-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="prem-blur">
              <feGaussianBlur stdDeviation="1" />
            </filter>
          </defs>

          {/* Glass chip body with inner shadow */}
          <rect x="14" y="14" width="100" height="100" rx="26" fill="#05060a" stroke="url(#prem-g1)" strokeWidth="1.5" opacity="0.95" />
          {/* Inner highlight */}
          <rect x="16" y="16" width="96" height="48" rx="24" fill="url(#prem-g1)" opacity="0.03" />

          {variant === 'orbit' && (
            <>
              {/* Orbit ring */}
              <g filter="url(#prem-glow)">
                <ellipse cx="64" cy="64" rx="48" ry="20" fill="none" stroke="url(#prem-g1)" strokeWidth="1" opacity="0.5" className={animated ? 'animate-spin-slow' : ''} style={{ transformOrigin: '64px 64px' }} />
                {/* Orbiting dots */}
                <circle cx="64" cy="44" r="3" fill="#22d3ee" className={animated ? 'animate-spin-slow' : ''} style={{ transformOrigin: '64px 64px' }} />
                <circle cx="64" cy="84" r="2" fill="#a855f7" className={animated ? 'animate-spin-slow' : ''} style={{ transformOrigin: '64px 64px', animationDirection: 'reverse' }} />
              </g>
            </>
          )}

          {(variant === 'default' || variant === 'neural') && (
            <g filter="url(#prem-glow)">
              {/* Neural ring */}
              <circle cx="64" cy="64" r="36" fill="none" stroke="url(#prem-g1)" strokeWidth="2.5" opacity="0.85" />
              <circle cx="64" cy="64" r="48" fill="none" stroke="url(#prem-g2)" strokeWidth="1" opacity="0.5" />

              {/* Synapses */}
              <line x1="36" y1="36" x2="64" y2="64" stroke="#3b82f6" strokeWidth="1.4" opacity="0.7" />
              <line x1="92" y1="36" x2="64" y2="64" stroke="#a855f7" strokeWidth="1.4" opacity="0.7" />
              <line x1="36" y1="92" x2="64" y2="64" stroke="#22d3ee" strokeWidth="1.4" opacity="0.7" />
              <line x1="92" y1="92" x2="64" y2="64" stroke="#3b82f6" strokeWidth="1.4" opacity="0.7" />

              {/* Node dots */}
              <circle cx="36" cy="36" r="3.5" fill="#22d3ee" />
              <circle cx="92" cy="36" r="3.5" fill="#a855f7" />
              <circle cx="36" cy="92" r="3.5" fill="#3b82f6" />
              <circle cx="92" cy="92" r="3.5" fill="#22d3ee" />

              {/* V book spine */}
              <path d="M48 80 L64 48 L80 80" fill="none" stroke="url(#prem-g2)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Pulse waveform */}
              <path d="M44 64 h8 l5 -10 l7 18 l6 -14 l4 6 h14" fill="none" stroke="url(#prem-g1)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}

          {variant === 'galaxy' && (
            <g filter="url(#prem-glow)">
              {/* Spiral galaxy effect */}
              <path
                d="M64 64 Q 74 54 84 64 Q 74 74 64 64"
                fill="none"
                stroke="url(#prem-g1)"
                strokeWidth="2"
                opacity="0.6"
                className={animated ? 'animate-spin-slow' : ''}
                style={{ transformOrigin: '64px 64px' }}
              />
              <circle cx="64" cy="64" r="40" fill="none" stroke="url(#prem-g2)" strokeWidth="1" opacity="0.4" strokeDasharray="4 4" />
              <circle cx="64" cy="64" r="32" fill="none" stroke="url(#prem-g1)" strokeWidth="1.5" opacity="0.6" strokeDasharray="6 6" className={animated ? 'animate-spin-slow' : ''} style={{ transformOrigin: '64px 64px', animationDirection: 'reverse' }} />

              {/* Star dots */}
              {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <circle
                  key={i}
                  cx={64 + 36 * Math.cos((angle * Math.PI) / 180)}
                  cy={64 + 36 * Math.sin((angle * Math.PI) / 180)}
                  r={i % 2 === 0 ? 2.5 : 1.5}
                  fill={['#22d3ee', '#a855f7', '#3b82f6'][i % 3]}
                />
              ))}
            </g>
          )}

          {/* Knowledge core - animated pulse */}
          <circle
            cx="64"
            cy="64"
            r="8"
            fill="url(#prem-core)"
            className={animated ? 'animate-breathe' : ''}
            style={{ transformOrigin: '64px 64px' }}
          />
          <circle
            cx="64"
            cy="64"
            r="12"
            fill="none"
            stroke="url(#prem-g1)"
            strokeWidth="1"
            opacity="0.3"
            className={animated ? 'animate-pulse' : ''}
          />
        </svg>
      </div>

      {showText && (
        <div className="text-center mt-4">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400"
            style={{
              textShadow: '0 0 30px rgba(34, 211, 238, 0.5), 0 0 60px rgba(168, 85, 247, 0.3)',
            }}
          >
            VIDYA AI
          </h1>
          <div className="text-sm font-semibold text-cyan-300/80 tracking-[0.2em] uppercase mt-0.5">
            Ultimate X
          </div>
          <div className="text-[11px] text-white/40 tracking-widest uppercase mt-2">
            Powered by Advanced AI
          </div>
        </div>
      )}
    </div>
  );
});

// Animated Hero Logo with particles
export function HeroLogo({ size = 120, animated = true }: { size?: number; animated?: boolean }) {
  return (
    <div className="relative" style={{ width: size * 1.5, height: size * 1.2 }}>
      {/* Orbital particles */}
      {animated && (
        <>
          <div
            className="absolute rounded-full animate-spin-slow"
            style={{
              width: size * 1.3,
              height: size * 1.3,
              left: size * 0.1,
              top: '5%',
              border: '1px solid rgba(34, 211, 238, 0.15)',
              borderRadius: '50%',
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              width: size * 1.5,
              height: size * 1.5,
              left: 0,
              top: 0,
              border: '1px dashed rgba(168, 85, 247, 0.1)',
              borderRadius: '50%',
              animation: 'spin 15s linear infinite reverse',
            }}
          />
          {/* Orbiting particles */}
          {[0, 120, 240].map((deg, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-spin-slow"
              style={{
                background: i === 0 ? '#22d3ee' : i === 1 ? '#a855f7' : '#3b82f6',
                left: '50%',
                top: '50%',
                transform: `rotate(${deg}deg) translateX(${size * 0.65}px) translateY(-50%)`,
                boxShadow: `0 0 10px ${i === 0 ? '#22d3ee' : i === 1 ? '#a855f7' : '#3b82f6'}`,
              }}
            />
          ))}
        </>
      )}

      {/* Main logo */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <PremiumLogo size={size} animated={animated} variant="neural" />
      </div>
    </div>
  );
}
