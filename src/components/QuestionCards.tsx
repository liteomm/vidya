import { memo, useState } from 'react';
import { Calculator, Atom, Globe, BookOpen, Code, HelpCircle, Zap, Clock, Star } from 'lucide-react';
import { t, LangCode } from '../lib/i18n';

interface QuestionCard {
  id: string;
  icon: React.ElementType;
  titleKey: string;
  gradient: string;
  accentColor: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: number; // seconds
  subject: string;
}

const QUESTION_CARDS: QuestionCard[] = [
  {
    id: 'math',
    icon: Calculator,
    titleKey: 'ask_math',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    accentColor: 'cyan',
    difficulty: 'medium',
    estimatedTime: 45,
    subject: 'Mathematics',
  },
  {
    id: 'science',
    icon: Atom,
    titleKey: 'ask_science',
    gradient: 'from-green-500/20 to-emerald-500/20',
    accentColor: 'emerald',
    difficulty: 'hard',
    estimatedTime: 60,
    subject: 'Science',
  },
  {
    id: 'history',
    icon: Globe,
    titleKey: 'ask_history',
    gradient: 'from-amber-500/20 to-orange-500/20',
    accentColor: 'amber',
    difficulty: 'easy',
    estimatedTime: 30,
    subject: 'History',
  },
  {
    id: 'language',
    icon: BookOpen,
    titleKey: 'ask_language',
    gradient: 'from-pink-500/20 to-rose-500/20',
    accentColor: 'rose',
    difficulty: 'easy',
    estimatedTime: 25,
    subject: 'Language',
  },
  {
    id: 'programming',
    icon: Code,
    titleKey: 'ask_programming',
    gradient: 'from-violet-500/20 to-purple-500/20',
    accentColor: 'violet',
    difficulty: 'hard',
    estimatedTime: 90,
    subject: 'Programming',
  },
  {
    id: 'general',
    icon: HelpCircle,
    titleKey: 'ask_general',
    gradient: 'from-indigo-500/20 to-blue-500/20',
    accentColor: 'blue',
    difficulty: 'medium',
    estimatedTime: 35,
    subject: 'General',
  },
];

interface QuestionCardsProps {
  onSelect: (card: QuestionCard) => void;
  lang: LangCode;
  cardAnimation: 'fade' | 'lift' | 'hover' | 'glow' | 'scale' | 'tilt' | 'glass';
}

export const QuestionCards = memo(function QuestionCards({ onSelect, lang, cardAnimation }: QuestionCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 px-1">
      {QUESTION_CARDS.map((card, index) => (
        <QuestionCard
          key={card.id}
          card={card}
          onSelect={onSelect}
          lang={lang}
          animation={cardAnimation}
          index={index}
        />
      ))}
    </div>
  );
});

interface QuestionCardProps {
  card: QuestionCard;
  onSelect: (card: QuestionCard) => void;
  lang: LangCode;
  animation: string;
  index: number;
}

const QuestionCard = memo(function QuestionCard({ card, onSelect, lang, animation, index }: QuestionCardProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const Icon = card.icon;

  const difficultyColors = {
    easy: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    medium: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    hard: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  };

  const accentColors = {
    cyan: { glow: 'rgba(34, 211, 238, 0.4)', border: 'border-cyan-500/30', text: 'text-cyan-300' },
    emerald: { glow: 'rgba(16, 185, 129, 0.4)', border: 'border-emerald-500/30', text: 'text-emerald-300' },
    amber: { glow: 'rgba(245, 158, 11, 0.4)', border: 'border-amber-500/30', text: 'text-amber-300' },
    rose: { glow: 'rgba(244, 63, 94, 0.4)', border: 'border-rose-500/30', text: 'text-rose-300' },
    violet: { glow: 'rgba(139, 92, 246, 0.4)', border: 'border-violet-500/30', text: 'text-violet-300' },
    blue: { glow: 'rgba(59, 130, 246, 0.4)', border: 'border-blue-500/30', text: 'text-blue-300' },
  };

  const accent = accentColors[card.accentColor as keyof typeof accentColors] || accentColors.cyan;

  const handleClick = (e: React.MouseEvent) => {
    // Ripple effect
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600);

    onSelect(card);
  };

  // Animation classes based on type
  const animationClasses: Record<string, string> = {
    fade: 'hover:bg-white/[0.08]',
    lift: 'hover:-translate-y-1 hover:shadow-xl',
    hover: 'hover:scale-[1.02]',
    glow: 'hover:shadow-lg',
    scale: 'hover:scale-[1.03] active:scale-[0.97]',
    tilt: 'hover:perspective-500 hover:rotate-x-2 hover:rotate-y-2',
    glass: 'hover:bg-white/[0.1] hover:backdrop-blur-xl',
  };

  return (
    <button
      onClick={handleClick}
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      className={`
        relative overflow-hidden rounded-2xl p-4
        bg-gradient-to-br ${card.gradient}
        border border-white/[0.06] ${accent.border}
        transition-all duration-300 ease-out
        ${animationClasses[animation] || animationClasses.lift}
        ${isPressed ? 'scale-[0.97]' : ''}
        group
      `}
      style={{
        animationDelay: `${index * 50}ms`,
        boxShadow: isPressed ? `0 0 30px ${accent.glow}` : 'none',
      }}
    >
      {/* Ripple effects */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 animate-ripple"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}

      {/* Gradient overlay on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br ${card.gradient}`} />

      {/* Glow effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, ${accent.glow}, transparent 70%)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-2.5">
        {/* Icon with glow */}
        <div className="flex items-start justify-between">
          <div
            className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient} border border-white/10 ${accent.text}`}
            style={{
              boxShadow: `0 4px 15px ${accent.glow}`,
            }}
          >
            <Icon size={20} strokeWidth={2} />
          </div>

          {/* Difficulty badge */}
          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${difficultyColors[card.difficulty]}`}>
            {t(`difficulty_${card.difficulty}`, lang)}
          </span>
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-white/90 text-left leading-snug line-clamp-2">
          {t(card.titleKey, lang)}
        </p>

        {/* Footer */}
        <div className="flex items-center gap-3 text-[10px] text-white/50">
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {card.estimatedTime}s
          </span>
          <span className="flex items-center gap-1">
            <Star size={10} className="text-amber-400" />
            {card.subject}
          </span>
        </div>
      </div>

      {/* Animated border glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          boxShadow: `inset 0 0 0 1px ${accent.glow}`,
        }}
      />
    </button>
  );
});

// Export card type for use in other components
export type { QuestionCard };
