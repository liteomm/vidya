import { Menu, Wifi, Globe, Zap } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  activeProvider: string;
  fallbackProvider: string;
  online: boolean;
  replyLanguage: string;
  onOpenMenu: () => void;
  onNewChat: () => void;
}

export function Header({ activeProvider, fallbackProvider, online, replyLanguage, onOpenMenu, onNewChat }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 glass safe-top border-x-0 border-t-0">
      <div className="px-3 py-2.5 flex items-center gap-3">
        <button
          onClick={onOpenMenu}
          className="p-2 rounded-xl hover:bg-white/10 active:scale-95 transition"
          aria-label="Open menu"
        >
          <Menu size={22} className="text-cyan-300" />
        </button>

        <Logo size={34} animated={false} />
        <div className="flex-1 min-w-0">
          <div className="font-bold text-base gradient-text leading-tight">VIDYA LITE</div>
          <div className="text-[10px] text-white/50 tracking-wide -mt-0.5">Powered by Lite OMM</div>
        </div>

        <button
          onClick={onNewChat}
          className="px-3 py-2 rounded-xl glass-card text-cyan-200 text-sm font-medium hover:bg-white/10 active:scale-95 transition flex items-center gap-1"
        >
          <Zap size={15} />
          New
        </button>
      </div>

      <div className="px-3 pb-2 flex items-center gap-2 flex-wrap text-[11px]">
        <StatusPill icon={<Wifi size={11} />} label="AI" value={`${activeProvider} / ${fallbackProvider}`} ok={online} />
        <StatusPill label="Status" value={online ? '● Online' : '● Offline'} ok={online} muted />
        <StatusPill icon={<Globe size={11} />} label="Language" value={replyLanguage} ok={online} />
      </div>
    </header>
  );
}

function StatusPill({
  icon,
  label,
  value,
  ok,
  muted,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  ok: boolean;
  muted?: boolean;
}) {
  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-full glass-card ${muted ? 'text-white/60' : 'text-cyan-200'}`}>
      {icon}
      <span className="text-white/50">{label}:</span>
      <span className={ok ? 'text-emerald-300 font-medium' : 'text-rose-300 font-medium'}>{value}</span>
    </div>
  );
}
