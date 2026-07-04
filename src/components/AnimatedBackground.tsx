import { useEffect, useRef, memo } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  hue: number;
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
  type: 'circle' | 'square' | 'triangle' | 'hexagon';
  hue: number;
}

interface AnimatedBackgroundProps {
  variant?: 'aurora' | 'neural' | 'particles' | 'galaxy' | 'premium';
  intensity?: 'subtle' | 'normal' | 'intense';
  colorScheme?: 'cyan-purple' | 'blue-green' | 'rose-gold' | 'rainbow';
  particleCount?: number;
  showFloatingShapes?: boolean;
  showGrid?: boolean;
  showNoise?: boolean;
  className?: string;
}

export const AnimatedBackground = memo(function AnimatedBackground({
  variant = 'premium',
  intensity = 'normal',
  colorScheme = 'cyan-purple',
  particleCount = 50,
  showFloatingShapes = true,
  showGrid = false,
  className = '',
}: AnimatedBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shapesRef = useRef<FloatingShape[]>([]);
  const animationRef = useRef<number>();
  const mouseRef = useRef({ x: 0, y: 0 });

  const colors = {
    'cyan-purple': { primary: 180, secondary: 280, accent: 220 },
    'blue-green': { primary: 200, secondary: 160, accent: 180 },
    'rose-gold': { primary: 340, secondary: 30, accent: 45 },
    'rainbow': { primary: 0, secondary: 120, accent: 240 },
  }[colorScheme];

  const intensityMultiplier = { subtle: 0.4, normal: 0.7, intense: 1 }[intensity];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
      initShapes();
    };

    const initParticles = () => {
      particlesRef.current = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5 * intensityMultiplier,
        vy: (Math.random() - 0.5) * 0.5 * intensityMultiplier,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.5 + 0.2,
        hue: colors.primary + Math.random() * 60 - 30,
      }));
    };

    const initShapes = () => {
      if (!showFloatingShapes) {
        shapesRef.current = [];
        return;
      }
      const shapeTypes = ['circle', 'square', 'triangle', 'hexagon'] as const;
      shapesRef.current = Array.from({ length: 8 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 60 + 30,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.005 * intensityMultiplier,
        driftX: (Math.random() - 0.5) * 0.3 * intensityMultiplier,
        driftY: (Math.random() - 0.5) * 0.3 * intensityMultiplier,
        opacity: Math.random() * 0.08 + 0.02,
        type: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
        hue: colors.secondary + Math.random() * 40 - 20,
      }));
    };

    const drawNeuralConnection = (p1: Particle, p2: Particle, distance: number) => {
      const maxDist = 120;
      if (distance > maxDist) return;
      const opacity = (1 - distance / maxDist) * 0.15 * intensityMultiplier;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = `hsla(${colors.accent}, 70%, 60%, ${opacity})`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    };

    const drawShape = (shape: FloatingShape) => {
      ctx.save();
      ctx.translate(shape.x, shape.y);
      ctx.rotate(shape.rotation);
      ctx.globalAlpha = shape.opacity * intensityMultiplier;

      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, shape.size);
      gradient.addColorStop(0, `hsla(${shape.hue}, 60%, 50%, 0.3)`);
      gradient.addColorStop(1, `hsla(${shape.hue}, 60%, 50%, 0)`);

      ctx.fillStyle = gradient;
      ctx.strokeStyle = `hsla(${shape.hue}, 70%, 60%, ${shape.opacity * 2})`;
      ctx.lineWidth = 1;

      const s = shape.size;

      switch (shape.type) {
        case 'circle':
          ctx.beginPath();
          ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
          ctx.fill();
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

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw aurora gradient background
      const auroraGradient = ctx.createRadialGradient(
        canvas.width * 0.3, canvas.height * 0.3, 0,
        canvas.width * 0.3, canvas.height * 0.3, canvas.width * 0.8
      );
      auroraGradient.addColorStop(0, `hsla(${colors.primary}, 60%, 15%, ${0.15 * intensityMultiplier})`);
      auroraGradient.addColorStop(0.5, `hsla(${colors.secondary}, 50%, 10%, ${0.08 * intensityMultiplier})`);
      auroraGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = auroraGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Second aurora layer
      const aurora2 = ctx.createRadialGradient(
        canvas.width * 0.7, canvas.height * 0.6, 0,
        canvas.width * 0.7, canvas.height * 0.6, canvas.width * 0.6
      );
      aurora2.addColorStop(0, `hsla(${colors.secondary}, 50%, 20%, ${0.1 * intensityMultiplier})`);
      aurora2.addColorStop(0.6, `hsla(${colors.accent}, 40%, 15%, ${0.05 * intensityMultiplier})`);
      aurora2.addColorStop(1, 'transparent');
      ctx.fillStyle = aurora2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw floating shapes
      shapesRef.current.forEach((shape) => {
        shape.x += shape.driftX;
        shape.y += shape.driftY;
        shape.rotation += shape.rotationSpeed;

        // Wrap around
        if (shape.x < -shape.size) shape.x = canvas.width + shape.size;
        if (shape.x > canvas.width + shape.size) shape.x = -shape.size;
        if (shape.y < -shape.size) shape.y = canvas.height + shape.size;
        if (shape.y > canvas.height + shape.size) shape.y = -shape.size;

        drawShape(shape);
      });

      // Update and draw particles
      particlesRef.current.forEach((p, i) => {
        // Mouse influence
        const dx = mouseRef.current.x - p.x;
        const dy = mouseRef.current.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150 && dist > 0) {
          const force = (150 - dist) / 150 * 0.02;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Friction
        p.vx *= 0.99;
        p.vy *= 0.99;

        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
        gradient.addColorStop(0, `hsla(${p.hue}, 80%, 70%, ${p.opacity})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 80%, 70%, 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Neural connections
        if (variant === 'neural' || variant === 'premium') {
          for (let j = i + 1; j < Math.min(i + 10, particlesRef.current.length); j++) {
            const p2 = particlesRef.current[j];
            const distance = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
            drawNeuralConnection(p, p2, distance);
          }
        }
      });

      // Grid overlay
      if (showGrid) {
        ctx.strokeStyle = `hsla(${colors.primary}, 30%, 40%, 0.05)`;
        ctx.lineWidth = 0.5;
        const gridSize = 40;
        for (let x = 0; x < canvas.width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    resizeCanvas();
    animate();

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [variant, intensity, colorScheme, particleCount, showFloatingShapes, showGrid, intensityMultiplier, colors]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
    />
  );
});

// Aurora Background - simpler CSS-based variant for performance
export function AuroraBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-[#050710] to-[#0a0515]" />

      {/* Aurora layers */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 20% 30%, rgba(34, 211, 238, 0.15), transparent),
            radial-gradient(ellipse 60% 40% at 80% 60%, rgba(168, 85, 247, 0.12), transparent),
            radial-gradient(ellipse 70% 45% at 50% 80%, rgba(59, 130, 246, 0.1), transparent)
          `,
          animation: 'auroraShift 20s ease-in-out infinite',
        }}
      />

      {/* Animated light streaks */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `
            linear-gradient(115deg, transparent 40%, rgba(34, 211, 238, 0.1) 50%, transparent 60%),
            linear-gradient(150deg, transparent 30%, rgba(168, 85, 247, 0.08) 45%, transparent 55%)
          `,
          animation: 'lightStreak 15s linear infinite',
          backgroundSize: '200% 200%',
        }}
      />

      {/* Floating orbs */}
      <div className="absolute w-96 h-96 rounded-full blur-3xl animate-float opacity-10"
        style={{
          background: 'radial-gradient(circle, rgba(34, 211, 238, 0.4), transparent)',
          left: '10%',
          top: '20%',
        }} />
      <div className="absolute w-72 h-72 rounded-full blur-3xl animate-float opacity-8"
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.3), transparent)',
          right: '15%',
          top: '50%',
          animationDelay: '-3s',
        }} />
      <div className="absolute w-64 h-64 rounded-full blur-3xl animate-float opacity-6"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3), transparent)',
          left: '50%',
          bottom: '10%',
          animationDelay: '-6s',
        }} />

      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

// Particle system component
export function ParticleSystem({ count = 60, color = 'cyan' }: { count?: number; color?: 'cyan' | 'purple' | 'blue' | 'mixed' }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: count }).map((_, i) => {
        const hue = color === 'mixed'
          ? [180, 220, 260, 280][i % 4]
          : color === 'cyan' ? 180
          : color === 'purple' ? 280
          : 220;
        const size = Math.random() * 4 + 1;
        const duration = 15 + Math.random() * 20;
        const delay = Math.random() * -20;
        const left = Math.random() * 100;
        const top = Math.random() * 100;

        return (
          <div
            key={i}
            className="absolute rounded-full animate-float"
            style={{
              width: size,
              height: size,
              left: `${left}%`,
              top: `${top}%`,
              background: `radial-gradient(circle, hsla(${hue}, 80%, 70%, 0.6), transparent)`,
              boxShadow: `0 0 ${size * 2}px hsla(${hue}, 80%, 70%, 0.3)`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}
