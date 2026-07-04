import { memo, useState, useEffect, useRef } from 'react';
import {
  MessageCircle, Zap, Globe, BookOpen, Clock, Wifi, Cpu,
  Activity, TrendingUp, Award, Target, Timer, Sparkles
} from 'lucide-react';
import { t, LangCode, getGreeting } from '../lib/i18n';
import { AiAvatar } from './AiAvatar';

interface AiDashboardProps {
  lang: LangCode;
  questionsAnswered: number;
  currentAI: string;
  currentLanguage: string;
  teachingStyle: string;
  avgResponseSpeed: number;
  connectedProviders: number;
  appVersion: string;
}

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}

function AnimatedCounter({ value, duration = 1000, prefix = '', suffix = '' }: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const startTime = useRef<number | null>(null);
  const frameRef = useRef<number>();

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / duration, 1);

      // Easing function
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.floor(eased * value));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [value, duration]);

  return (
    <span>
      {prefix}{displayValue}{suffix}
    </span>
  );
}

export const AiDashboard = memo(function AiDashboard({
  lang,
  questionsAnswered,
  currentAI,
  currentLanguage,
  teachingStyle,
  avgResponseSpeed,
  connectedProviders,
  appVersion,
}: AiDashboardProps) {
  const greeting = getGreeting(lang);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { icon: MessageCircle, label: 'Questions Today', value: questionsAnswered, suffix: '', color: 'cyan' },
    { icon: Clock, label: 'Avg Response', value: avgResponseSpeed, suffix: 'ms', color: 'amber' },
    { icon: Wifi, label: 'Connected AI', value: connectedProviders, suffix: '', color: 'emerald' },
    { icon: Target, label: 'Accuracy', value: 98, suffix: '%', color: 'purple' },
  ];

  return (
    <div className="min-h-full pb-28 overflow-y-auto scrollbar-thin">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Greeting Header */}
        <section className="animate-slide-up">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">{greeting}</p>
              <h1 className="text-2xl font-bold text-white mt-0.5">AI Dashboard</h1>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/40">Version</p>
              <p className="text-sm font-medium text-cyan-300">v{appVersion}</p>
            </div>
          </div>
        </section>

        {/* Current AI Card */}
        <section className="animate-slide-up" style={{ animationDelay: '50ms' }}>
          <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/10">
            {/* Glow accents */}
            <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl bg-purple-500/10" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-3xl bg-cyan-500/10" />

            <div className="relative flex items-center gap-4">
              <AiAvatar providerId={currentAI} size="lg" animated showGlow />
              <div className="flex-1">
                <div className="text-xs text-white/40 uppercase tracking-wider">Current AI</div>
                <div className="text-lg font-semibold text-white mt-0.5">{currentAI}</div>
                <div className="flex items-center gap-3 mt-2 text-xs text-white/50">
                  <span className="flex items-center gap-1">
                    <Globe size={12} className="text-cyan-400" />
                    {currentLanguage}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen size={12} className="text-purple-400" />
                    {teachingStyle}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-medium border border-emerald-500/25 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active
                </span>
                <span className="text-xs text-white/40 flex items-center gap-1">
                  <Activity size={10} />
                  {avgResponseSpeed}ms
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/[0.08] group hover:border-white/20 transition-all"
                style={{ animationDelay: `${100 + i * 50}ms` }}
              >
                {/* Glow on hover */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `radial-gradient(circle at center, ${
                      stat.color === 'cyan' ? 'rgba(34,211,238,0.1)' :
                      stat.color === 'amber' ? 'rgba(245,158,11,0.1)' :
                      stat.color === 'emerald' ? 'rgba(16,185,129,0.1)' :
                      'rgba(168,85,247,0.1)'
                    } 0%, transparent 70%)`,
                  }}
                />

                <div className="relative">
                  <div className={`flex items-center gap-2 mb-2 ${
                    stat.color === 'cyan' ? 'text-cyan-300' :
                    stat.color === 'amber' ? 'text-amber-300' :
                    stat.color === 'emerald' ? 'text-emerald-300' :
                    'text-purple-300'
                  }`}>
                    <stat.icon size={16} />
                    <span className="text-[11px] uppercase tracking-wider text-white/50">{stat.label}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Weekly Progress */}
        <section className="animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="rounded-2xl p-4 bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/[0.08]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-white/80">Weekly Progress</span>
              <TrendingUp size={16} className="text-emerald-400" />
            </div>

            {/* Bar chart */}
            <div className="flex items-end justify-between h-20 gap-2">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                const height = [40, 65, 45, 80, 55, 70, 30][i];
                const isToday = i === new Date().getDay() - 1 || (new Date().getDay() === 0 && i === 6);
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isToday
                          ? 'bg-gradient-to-t from-cyan-500 to-purple-500'
                          : 'bg-white/10'
                      }`}
                      style={{
                        height: `${height}%`,
                        boxShadow: isToday ? '0 0 12px rgba(34,211,238,0.3)' : undefined,
                      }}
                    />
                    <span className={`text-[10px] ${isToday ? 'text-cyan-300 font-medium' : 'text-white/40'}`}>
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Achievements */}
        <section className="animate-slide-up" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-white/80">Achievements</span>
            <Award size={16} className="text-amber-400" />
          </div>

          <div className="flex gap-3 overflow-x-auto scrollbar-thin pb-2 -mx-4 px-4">
            {[
              { icon: '🔥', label: '7 Day Streak', unlocked: true },
              { icon: '📚', label: '100 Questions', unlocked: true },
              { icon: '⚡', label: 'Speed Demon', unlocked: true },
              { icon: '🎯', label: 'Perfect Score', unlocked: true },
              { icon: '🌟', label: 'Top Student', unlocked: false },
              { icon: '🏆', label: 'All Subjects', unlocked: false },
            ].map((achievement, i) => (
              <div
                key={i}
                className={`flex-shrink-0 w-20 p-3 rounded-xl text-center transition-all ${
                  achievement.unlocked
                    ? 'bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/20'
                    : 'bg-white/[0.02] border border-white/5 opacity-40'
                }`}
              >
                <span className={`text-2xl ${achievement.unlocked ? '' : 'grayscale'}`}>
                  {achievement.icon}
                </span>
                <p className="text-[10px] text-white/60 mt-1 truncate">{achievement.label}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
});
