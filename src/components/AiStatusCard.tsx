import { memo } from 'react';
import { Wifi, Zap, Globe, BookOpen, Cpu, Activity, Signal } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';

interface AiStatusCardProps {
  lang: LangCode;
  primaryAI: string;
  currentAI: string;
  responseSpeed: number; // ms
  connectedAIs: number;
  currentLanguage: string;
  teachingStyle: string;
  online: boolean;
  compact?: boolean;
}

export const AiStatusCard = memo(function AiStatusCard({
  lang,
  primaryAI,
  currentAI,
  responseSpeed,
  connectedAIs,
  currentLanguage,
  teachingStyle,
  online,
  compact = false,
}: AiStatusCardProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl glass-card border border-white/[0.08]">
        {/* Status dot */}
        <div className={`w-2.5 h-2.5 rounded-full ${online ? 'bg-emerald-400' : 'bg-rose-400'} shadow-lg`}
          style={{ boxShadow: online ? '0 0 10px rgba(52, 211, 153, 0.5)' : '0 0 10px rgba(244, 63, 94, 0.5)' }}
        />

        {/* Smart Router badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
          <Signal size={12} className="text-cyan-300" />
          <span className="text-xs font-medium text-cyan-200">{t('smart_router', lang)}</span>
        </div>

        {/* Current AI */}
        <div className="flex items-center gap-1.5 text-sm text-white/70">
          <Cpu size={14} className="text-purple-300" />
          <span className="font-medium text-white/90">{currentAI}</span>
        </div>

        {/* Response speed */}
        <div className="flex items-center gap-1.5 text-xs text-white/60 ml-auto">
          <Zap size={12} className="text-amber-400" />
          <span>{responseSpeed}ms</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/[0.08] backdrop-blur-xl">
      {/* Animated gradient background */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background: 'linear-gradient(115deg, transparent 20%, rgba(34, 211, 238, 0.1) 40%, rgba(168, 85, 247, 0.1) 60%, transparent 80%)',
            backgroundSize: '200% 200%',
          }}
        />
      </div>

      {/* Glow accent */}
      <div
        className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-20"
        style={{ background: 'radial-gradient(circle, rgba(34, 211, 238, 0.3), transparent)' }}
      />
      <div
        className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-3xl opacity-15"
        style={{ background: 'radial-gradient(circle, rgba(168, 85, 247, 0.3), transparent)' }}
      />

      <div className="relative z-10 p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          {/* Smart Router status */}
          <div className="flex items-center gap-2.5">
            <div className={`w-3 h-3 rounded-full ${online ? 'bg-emerald-400' : 'bg-rose-400'} animate-pulse`}
              style={{ boxShadow: online ? '0 0 12px rgba(52, 211, 153, 0.6)' : '0 0 12px rgba(244, 63, 94, 0.6)' }}
            />
            <span className="font-semibold text-white/90">{t('smart_router', lang)}</span>
          </div>

          {/* Status badge */}
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${online ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-rose-500/15 text-rose-300 border border-rose-500/25'}`}>
            {online ? t('online', lang) : t('offline', lang)}
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {/* Primary AI */}
          <StatusItem
            icon={<Cpu size={15} />}
            label={t('primary_ai', lang)}
            value={primaryAI}
            accent="purple"
          />

          {/* Current AI */}
          <StatusItem
            icon={<Activity size={15} />}
            label={t('current_ai', lang)}
            value={currentAI}
            accent="cyan"
          />

          {/* Response Speed */}
          <StatusItem
            icon={<Zap size={15} />}
            label={t('response_speed', lang)}
            value={`${responseSpeed}ms`}
            accent="amber"
          />

          {/* Connected AIs */}
          <StatusItem
            icon={<Wifi size={15} />}
            label={t('connected_ais', lang)}
            value={connectedAIs.toString()}
            accent="blue"
          />

          {/* Language */}
          <StatusItem
            icon={<Globe size={15} />}
            label={t('current_language', lang)}
            value={currentLanguage}
            accent="emerald"
          />

          {/* Teaching Style */}
          <StatusItem
            icon={<BookOpen size={15} />}
            label={t('teaching_style', lang)}
            value={teachingStyle}
            accent="rose"
          />
        </div>
      </div>
    </div>
  );
});

interface StatusItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: 'cyan' | 'purple' | 'amber' | 'blue' | 'emerald' | 'rose';
}

function StatusItem({ icon, label, value, accent }: StatusItemProps) {
  const accentStyles = {
    cyan: 'border-cyan-500/20 text-cyan-300 bg-cyan-500/10',
    purple: 'border-purple-500/20 text-purple-300 bg-purple-500/10',
    amber: 'border-amber-500/20 text-amber-300 bg-amber-500/10',
    blue: 'border-blue-500/20 text-blue-300 bg-blue-500/10',
    emerald: 'border-emerald-500/20 text-emerald-300 bg-emerald-500/10',
    rose: 'border-rose-500/20 text-rose-300 bg-rose-500/10',
  };

  const style = accentStyles[accent];

  return (
    <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border ${style} bg-gradient-to-br from-white/[0.03] to-transparent`}>
      <div className="shrink-0 opacity-70">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] text-white/40 uppercase tracking-wider">{label}</div>
        <div className="text-sm font-medium text-white/90 truncate">{value}</div>
      </div>
    </div>
  );
}
