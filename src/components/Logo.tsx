interface LogoProps {
  size?: number;
  animated?: boolean;
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 64, animated = true, showText = false, className = '' }: LogoProps) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className={`relative ${animated ? 'animate-float' : ''}`} style={{ width: size, height: size }}>
        {/* Glow halo */}
        <div
          className="absolute inset-0 rounded-2xl animate-glow-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(34,211,238,0.45), rgba(168,85,247,0.25), transparent)',
            filter: 'blur(8px)',
          }}
        />
        <svg viewBox="0 0 128 128" width={size} height={size} className="relative z-10">
          <defs>
            <linearGradient id="vidya-g1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="vidya-g2" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <radialGradient id="vidya-core" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#3b82f6" />
            </radialGradient>
            <filter id="vidya-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Glass chip body */}
          <rect x="14" y="14" width="100" height="100" rx="26" fill="#05060a" stroke="url(#vidya-g1)" strokeWidth="1.5" opacity="0.95" />
          {/* Neural ring */}
          <g filter="url(#vidya-glow)">
            <circle cx="64" cy="64" r="36" fill="none" stroke="url(#vidya-g1)" strokeWidth="2.5" opacity="0.85" />
            <circle cx="64" cy="64" r="48" fill="none" stroke="url(#vidya-g2)" strokeWidth="1" opacity="0.5" />
            {/* Synapses */}
            <line x1="36" y1="36" x2="64" y2="64" stroke="#3b82f6" strokeWidth="1.4" opacity="0.7" />
            <line x1="92" y1="36" x2="64" y2="64" stroke="#a855f7" strokeWidth="1.4" opacity="0.7" />
            <line x1="36" y1="92" x2="64" y2="64" stroke="#22d3ee" strokeWidth="1.4" opacity="0.7" />
            <line x1="92" y1="92" x2="64" y2="64" stroke="#3b82f6" strokeWidth="1.4" opacity="0.7" />
            <circle cx="36" cy="36" r="3.5" fill="#22d3ee" />
            <circle cx="92" cy="36" r="3.5" fill="#a855f7" />
            <circle cx="36" cy="92" r="3.5" fill="#3b82f6" />
            <circle cx="92" cy="92" r="3.5" fill="#22d3ee" />
            {/* Book spine forming a "V" */}
            <path d="M48 80 L64 48 L80 80" fill="none" stroke="url(#vidya-g2)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Pulse waveform across the book */}
            <path d="M44 64 h8 l5 -10 l7 18 l6 -14 l4 6 h14" fill="none" stroke="url(#vidya-g1)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Knowledge core */}
            <circle cx="64" cy="64" r="7" fill="url(#vidya-core)" className={animated ? 'animate-breathe' : ''} style={{ transformOrigin: '64px 64px' }} />
          </g>
        </svg>
      </div>
      {showText && (
        <div className="text-center mt-3">
          <div className="text-2xl font-bold gradient-text neon-text tracking-tight">VIDYA LITE</div>
          <div className="text-[11px] text-cyan-300/70 tracking-[0.3em] uppercase mt-0.5">Powered by Lite OMM</div>
        </div>
      )}
    </div>
  );
}
