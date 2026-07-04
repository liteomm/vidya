import { useEffect, useState } from 'react';
import { Logo } from './Logo';

export function Splash({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + Math.random() * 18 + 6);
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(onDone, 350);
        }
        return next;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center neural-bg">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-purple-500/10" />
      <Logo size={128} showText />
      <div className="relative z-10 mt-8 w-56">
        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-center text-xs text-cyan-300/70 mt-3 tracking-wide">Initializing AI Core…</div>
      </div>
      <div className="absolute bottom-8 text-[10px] text-white/40 tracking-[0.3em] uppercase">Powered by Lite OMM</div>
    </div>
  );
}
