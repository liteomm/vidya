import { memo, useEffect, useRef, useMemo, useCallback } from 'react';
import { BACKGROUND_THEMES, BackgroundTheme } from '../lib/themes';

interface DynamicBackgroundProps {
  themeId: string;
  particleDensity: number;
  glowIntensity: number;
  animated: boolean;
}

export const DynamicBackground = memo(function DynamicBackground({
  themeId,
  particleDensity,
  glowIntensity,
  animated,
}: DynamicBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = BACKGROUND_THEMES.find(t => t.id === themeId) || BACKGROUND_THEMES[0];
  const animationRef = useRef<number>();
  const particlesRef = useRef<Particle[]>([]);
  const shapesRef = useRef<FloatingShape[]>([]);
  const starsRef = useRef<Star[]>([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Enhanced particle count based on density
    const particleCount = Math.floor((particleDensity / 100) * 150) + 30;
    const shapeCount = Math.floor((particleDensity / 100) * 10) + 3;
    const starCount = Math.floor((particleDensity / 100) * 200) + 50;

    const getThemeHue = (): number => {
      const hues: Record<string, number> = {
        aurora: 180,
        galaxy: 280,
        neural: 200,
        gradient: 220,
        glass: 200,
        education: 160,
        space: 240,
        ai: 280,
        amoled: 200,
        minimal: 200,
      };
      return hues[themeId] || 200;
    };

    const initParticles = () => {
      particlesRef.current = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 4 + 2,
        opacity: Math.random() * 0.8 + 0.3,
        hue: getThemeHue() + Math.random() * 40 - 20,
        pulsePhase: Math.random() * Math.PI * 2,
      }));
    };

    const initShapes = () => {
      const shapeTypes = ['circle', 'square', 'triangle', 'hexagon', 'ring'] as const;
      shapesRef.current = Array.from({ length: shapeCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 120 + 60,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.005,
        driftX: (Math.random() - 0.5) * 0.3,
        driftY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.08 + 0.03,
        type: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
        hue: getThemeHue() + Math.random() * 60 - 30,
        pulsePhase: Math.random() * Math.PI * 2,
      }));
    };

    const initStars = () => {
      starsRef.current = Array.from({ length: starCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2,
      }));
    };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
      initShapes();
      initStars();
    };

    const drawShape = (shape: FloatingShape, time: number) => {
      if (!theme.shapes) return;

      ctx.save();
      ctx.translate(shape.x, shape.y);
      ctx.rotate(shape.rotation);

      const pulse = Math.sin(time * 0.001 + shape.pulsePhase) * 0.1 + 1;
      const finalOpacity = shape.opacity * (glowIntensity / 100) * pulse;

      ctx.globalAlpha = finalOpacity;

      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, shape.size);
      gradient.addColorStop(0, `hsla(${shape.hue}, 70%, 60%, 0.3)`);
      gradient.addColorStop(0.5, `hsla(${shape.hue}, 60%, 50%, 0.1)`);
      gradient.addColorStop(1, `hsla(${shape.hue}, 60%, 50%, 0)`);

      ctx.fillStyle = gradient;
      ctx.strokeStyle = `hsla(${shape.hue}, 80%, 70%, ${finalOpacity * 3})`;
      ctx.lineWidth = 2;

      const s = shape.size * pulse;

      switch (shape.type) {
        case 'circle':
          ctx.beginPath();
          ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case 'ring':
          ctx.beginPath();
          ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
          ctx.stroke();
          break;
        case 'square':
          ctx.beginPath();
          ctx.rect(-s / 2, -s / 2, s, s);
          ctx.fill();
          ctx.stroke();
          break;
        case 'triangle':
          ctx.beginPath();
          ctx.moveTo(0, -s / 2);
          ctx.lineTo(s / 2, s / 2);
          ctx.lineTo(-s / 2, s / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case 'hexagon':
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3 - Math.PI / 6;
            const x = Math.cos(angle) * (s / 2);
            const y = Math.sin(angle) * (s / 2);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
      }

      ctx.restore();
    };

    const drawStar = (star: Star, time: number) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
      const finalOpacity = star.opacity * twinkle;

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${finalOpacity})`;
      ctx.fill();
    };

    const drawParticle = (p: Particle, time: number) => {
      const pulse = Math.sin(time * 0.002 + p.pulsePhase) * 0.2 + 1;
      const finalOpacity = p.opacity * (glowIntensity / 100) * pulse;

      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      gradient.addColorStop(0, `hsla(${p.hue}, 90%, 75%, ${finalOpacity})`);
      gradient.addColorStop(0.3, `hsla(${p.hue}, 80%, 65%, ${finalOpacity * 0.5})`);
      gradient.addColorStop(1, `hsla(${p.hue}, 80%, 70%, 0)`);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 3 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    };

    const drawNeuralNetwork = (time: number) => {
      const hue = getThemeHue();
      const particles = particlesRef.current.slice(0, 30);

      ctx.strokeStyle = `hsla(${hue}, 70%, 60%, ${0.05 * (glowIntensity / 100)})`;
      ctx.lineWidth = 1;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            const opacity = (1 - dist / 150) * 0.15 * (glowIntensity / 100);
            ctx.strokeStyle = `hsla(${hue}, 80%, 70%, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const drawAuroraWaves = (time: number) => {
      const hue = getThemeHue();
      const waveCount = 3;

      for (let w = 0; w < waveCount; w++) {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, `hsla(${hue + w * 20}, 60%, 30%, 0)`);
        gradient.addColorStop(0.3, `hsla(${hue + w * 20}, 70%, 40%, ${0.05 * (glowIntensity / 100)})`);
        gradient.addColorStop(0.7, `hsla(${hue + w * 20 + 30}, 70%, 40%, ${0.05 * (glowIntensity / 100)})`);
        gradient.addColorStop(1, `hsla(${hue + w * 20 + 30}, 60%, 30%, 0)`);

        ctx.beginPath();
        ctx.moveTo(0, canvas.height * 0.3 + w * 50);

        for (let x = 0; x <= canvas.width; x += 10) {
          const y = canvas.height * 0.3 + w * 50 +
            Math.sin(x * 0.005 + time * 0.001 + w) * 50 +
            Math.sin(x * 0.01 + time * 0.002 + w * 2) * 30;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    };

    const animate = (timestamp: number) => {
      if (!animated) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        starsRef.current.forEach(s => drawStar(s, 0));
        particlesRef.current.forEach(p => drawParticle(p, 0));
        shapesRef.current.forEach(s => drawShape(s, 0));
        return;
      }

      timeRef.current = timestamp;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw aurora waves for aurora theme
      if (themeId === 'aurora' || themeId === 'ai') {
        drawAuroraWaves(timestamp);
      }

      // Draw neural network connections
      if (themeId === 'neural' || themeId === 'ai') {
        drawNeuralNetwork(timestamp);
      }

      // Draw stars (for galaxy and space themes)
      if (themeId === 'galaxy' || themeId === 'space') {
        starsRef.current.forEach(s => {
          drawStar(s, timestamp);
        });
      }

      // Draw aurora gradient layers
      if (theme.blur) {
        const auroraGradient = ctx.createRadialGradient(
          canvas.width * 0.3, canvas.height * 0.3, 0,
          canvas.width * 0.3, canvas.height * 0.3, canvas.width * 0.8
        );
        const hue = getThemeHue();
        auroraGradient.addColorStop(0, `hsla(${hue}, 70%, 20%, ${0.15 * (glowIntensity / 100)})`);
        auroraGradient.addColorStop(0.5, `hsla(${hue + 40}, 60%, 15%, ${0.08 * (glowIntensity / 100)})`);
        auroraGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = auroraGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const aurora2 = ctx.createRadialGradient(
          canvas.width * 0.7, canvas.height * 0.6, 0,
          canvas.width * 0.7, canvas.height * 0.6, canvas.width * 0.6
        );
        aurora2.addColorStop(0, `hsla(${hue + 60}, 60%, 25%, ${0.12 * (glowIntensity / 100)})`);
        aurora2.addColorStop(0.6, `hsla(${hue + 20}, 50%, 20%, ${0.06 * (glowIntensity / 100)})`);
        aurora2.addColorStop(1, 'transparent');
        ctx.fillStyle = aurora2;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw floating shapes
      shapesRef.current.forEach(shape => {
        shape.x += shape.driftX;
        shape.y += shape.driftY;
        shape.rotation += shape.rotationSpeed;

        if (shape.x < -shape.size) shape.x = canvas.width + shape.size;
        if (shape.x > canvas.width + shape.size) shape.x = -shape.size;
        if (shape.y < -shape.size) shape.y = canvas.height + shape.size;
        if (shape.y > canvas.height + shape.size) shape.y = -shape.size;

        drawShape(shape, timestamp);
      });

      // Draw particles
      if (theme.particles) {
        particlesRef.current.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = canvas.width;
          if (p.x > canvas.width) p.x = 0;
          if (p.y < 0) p.y = canvas.height;
          if (p.y > canvas.height) p.y = 0;

          drawParticle(p, timestamp);
        });
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    resizeCanvas();
    if (animated) {
      animate(0);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      starsRef.current.forEach(s => drawStar(s, 0));
      shapesRef.current.forEach(s => drawShape(s, 0));
      particlesRef.current.forEach(p => drawParticle(p, 0));
    }

    const handleResize = () => {
      resizeCanvas();
      if (!animated) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        starsRef.current.forEach(s => drawStar(s, 0));
        shapesRef.current.forEach(s => drawShape(s, 0));
        particlesRef.current.forEach(p => drawParticle(p, 0));
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [themeId, particleDensity, glowIntensity, animated, theme]);

  return (
    <>
      {/* Base gradient layer */}
      <div
        className={`fixed inset-0 bg-gradient-to-br ${theme.gradient} transition-all duration-500`}
        style={{ zIndex: 0 }}
      />

      {/* Canvas for particles/shapes */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 1 }}
      />

      {/* Noise texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          zIndex: 2,
        }}
      />
    </>
  );
});

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  hue: number;
  pulsePhase: number;
}

interface FloatingShape {
  x: number;
  y: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  driftX: number;
  driftY: number;
  opacity: number;
  type: 'circle' | 'square' | 'triangle' | 'hexagon' | 'ring';
  hue: number;
  pulsePhase: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

// Theme preview card
export const ThemePreviewCard = memo(function ThemePreviewCard({
  theme,
  isSelected,
  onSelect,
}: {
  theme: BackgroundTheme;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const hue = useMemo(() => {
    const hues: Record<string, number> = {
      aurora: 180,
      galaxy: 280,
      neural: 200,
      gradient: 220,
      glass: 200,
      education: 160,
      space: 240,
      ai: 280,
      amoled: 0,
      minimal: 0,
    };
    return hues[theme.id] || 200;
  }, [theme.id]);

  return (
    <button
      onClick={onSelect}
      className={`relative overflow-hidden rounded-xl transition-all duration-300 ${
        isSelected
          ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/20'
          : 'hover:ring-1 hover:ring-white/20'
      }`}
    >
      <div
        className={`w-full aspect-video bg-gradient-to-br ${theme.gradient}`}
      >
        {/* Mini particles */}
        {theme.particles && (
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full animate-float"
                style={{
                  left: `${10 + Math.random() * 80}%`,
                  top: `${10 + Math.random() * 80}%`,
                  background: `hsla(${hue}, 80%, 70%, 0.7)`,
                  boxShadow: `0 0 6px hsla(${hue}, 80%, 70%, 0.5)`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${3 + Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Mini shapes */}
        {theme.shapes && (
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute w-10 h-10 rounded-lg opacity-15 rotate-12"
              style={{
                left: '20%',
                top: '30%',
                background: `hsla(${hue}, 60%, 50%, 0.4)`,
                boxShadow: `0 0 10px hsla(${hue}, 60%, 50%, 0.3)`,
              }}
            />
            <div
              className="absolute w-6 h-6 rounded-full opacity-15 -rotate-12"
              style={{
                right: '25%',
                bottom: '20%',
                background: `hsla(${hue + 40}, 60%, 50%, 0.4)`,
                boxShadow: `0 0 8px hsla(${hue + 40}, 60%, 50%, 0.3)`,
              }}
            />
          </div>
        )}
      </div>
      <div className="p-2 bg-black/50 backdrop-blur-sm">
        <span className="text-xs text-white/80">{theme.name}</span>
      </div>
    </button>
  );
});

export { BACKGROUND_THEMES };
