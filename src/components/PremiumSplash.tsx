import { useEffect, useState, useRef, memo } from 'react';
import { PremiumLogo } from './PremiumLogo';

interface PremiumSplashProps {
  onDone: () => void;
  variant?: 'premium' | 'minimal' | 'fast' | 'none';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  hue: number;
  life: number;
  maxLife: number;
}

export const PremiumSplash = memo(function PremiumSplash({
  onDone,
  variant = 'premium',
}: PremiumSplashProps) {
  const [showLogo, setShowLogo] = useState(false);
  const [showGlow, setShowGlow] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [showLightSweep, setShowLightSweep] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (variant === 'none') {
      onDone();
      return;
    }

    if (variant === 'minimal' || variant === 'fast') {
      const duration = variant === 'minimal' ? 500 : 300;
      setShowLogo(true);
      setProgress(100);
      const t1 = setTimeout(() => {
        setFadeOut(true);
        const t2 = setTimeout(onDone, 200);
        timersRef.current.push(t2);
      }, duration);
      timersRef.current.push(t1);
      return () => {
        timersRef.current.forEach(clearTimeout);
      };
    }

    // Premium sequence — 1.5s total: logo fade-in -> glow -> scale -> pulse -> fade-out
    const phases = [
      { delay: 0, action: () => { setShowLogo(true); } },
      { delay: 200, action: () => { setShowGlow(true); } },
      { delay: 600, action: () => { setShowParticles(true); } },
      { delay: 1100, action: () => { setFadeOut(true); } },
      { delay: 1500, action: () => onDone() },
    ];

    phases.forEach(({ delay, action }) => {
      const t = setTimeout(action, delay);
      timersRef.current.push(t);
    });

    // Canvas particle animation — starts after particles are shown (600ms delay)
    const canvasTimer = setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      const createExplosionParticles = () => {
        const count = 80;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        particlesRef.current = Array.from({ length: count }, () => {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 6;
          return {
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2 + Math.random() * 4,
            opacity: 0.8 + Math.random() * 0.2,
            hue: 180 + Math.random() * 100,
            life: 0,
            maxLife: 60 + Math.random() * 40,
          };
        });
      };

      createExplosionParticles();

      const animate = (timestamp: number) => {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const particles = particlesRef.current.filter(p => p.life < p.maxLife);
        if (particles.length > 0) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
          ctx.lineWidth = 0.5;

          particles.forEach((p1, i) => {
            p1.x += p1.vx;
            p1.y += p1.vy;
            p1.vx *= 0.98;
            p1.vy *= 0.98;
            p1.life++;

            particles.slice(i + 1).forEach(p2 => {
              const d = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
              if (d < 80) {
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            });

            const lifeRatio = 1 - (p1.life / p1.maxLife);
            if (lifeRatio <= 0) return;
            const gradient = ctx.createRadialGradient(p1.x, p1.y, 0, p1.x, p1.y, p1.size * 3);
            gradient.addColorStop(0, `hsla(${p1.hue}, 90%, 70%, ${p1.opacity * lifeRatio})`);
            gradient.addColorStop(1, `hsla(${p1.hue}, 90%, 70%, 0)`);
            ctx.beginPath();
            ctx.arc(p1.x, p1.y, p1.size * 3 * lifeRatio, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
          });
        }

        animationRef.current = requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);

      return () => {
        window.removeEventListener('resize', resizeCanvas);
      };
    }, 650);

    timersRef.current.push(canvasTimer);

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [onDone, variant]);

  if (variant === 'none') return null;

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-300 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#050710] via-black to-[#0a0515]" />

      {/* Logo glow effect */}
      {showGlow && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `
              radial-gradient(ellipse 50% 40% at 50% 50%, rgba(34,211,238,0.2), transparent),
              radial-gradient(ellipse 40% 30% at 50% 50%, rgba(168,85,247,0.15), transparent)
            `,
            animation: 'glowPulse 2s ease-in-out infinite',
          }}
        />
      )}

      {/* Particle canvas — rendered when showParticles is true so ref is available for animation */}
      {showParticles && variant === 'premium' && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none"
        />
      )}

      {/* Light sweep effect */}
      {showLightSweep && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.1) 45%, rgba(255,255,255,0.2) 50%, rgba(168,85,247,0.1) 55%, transparent 100%)',
            backgroundSize: '200% 100%',
            animation: 'lightStreak 0.6s ease-out forwards',
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        {showLogo && (
          <div style={{ animation: 'scaleIn 0.5s ease-out forwards' }}>
            <PremiumLogo size={140} animated showText />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 text-center">
        <div className="text-[10px] text-white/20 tracking-[0.3em] uppercase">
          Powered by Advanced AI
        </div>
      </div>

      <style>{`
        @keyframes scaleIn {
          from { transform: scale(0.6); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        @keyframes lightStreak {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
});

export const FastSplash = memo(function FastSplash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 400);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div className="text-center animate-pulse">
        <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-purple-400">
          VIDYA AI
        </div>
        <div className="text-xs text-cyan-300/50 tracking-[0.2em] uppercase mt-1">
          Ultimate X
        </div>
      </div>
    </div>
  );
});
