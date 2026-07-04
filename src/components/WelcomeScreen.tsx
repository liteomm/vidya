import { memo, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Send, Mic, Sparkles, X, Camera, Paperclip, Volume2 } from 'lucide-react';
import { HeroLogo } from './PremiumLogo';
import { AiStatusCard } from './AiStatusCard';
import { getGreeting, t, LangCode } from '../lib/i18n';
import { LANGUAGES } from '../lib/types';
import { getRecentSuggestions, addRecentSuggestion } from '../lib/store';
import { triggerHaptic, playSound } from '../lib/themes';

// Educational topic suggestions
const EDUCATIONAL_TOPICS = [
  // MIL (Modern Indian Languages)
  { text: 'Learn Odia (Odia MIL)', category: 'mil', emoji: 'ଓ' },
  { text: 'Learn Hindi (Hindi MIL)', category: 'mil', emoji: 'ह' },
  { text: 'Odia Grammar and Literature', category: 'mil', emoji: '📚' },

  // Geography
  { text: 'Physical Geography of India', category: 'geography', emoji: '🗺️' },
  { text: 'Maps and Cartography', category: 'geography', emoji: '🌍' },
  { text: 'Indian Rivers and Mountains', category: 'geography', emoji: '🏔️' },
  { text: 'Climate and Monsoons', category: 'geography', emoji: '🌤️' },

  // History
  { text: 'Indian Freedom Movement', category: 'history', emoji: '🇮🇳' },
  { text: 'Ancient Indian Civilizations', category: 'history', emoji: '🏛️' },
  { text: 'Medieval India', category: 'history', emoji: '⚔️' },
  { text: 'Modern World History', category: 'history', emoji: '📜' },

  // Science
  { text: 'Physics: Laws of Motion', category: 'science', emoji: '⚛️' },
  { text: 'Chemistry: Periodic Table', category: 'science', emoji: '🧪' },
  { text: 'Biology: Human Body', category: 'science', emoji: '🧬' },
  { text: 'Environmental Science', category: 'science', emoji: '🌱' },

  // English
  { text: 'English Grammar', category: 'english', emoji: '📖' },
  { text: 'Essay Writing Skills', category: 'english', emoji: '✍️' },
  { text: 'Reading Comprehension', category: 'english', emoji: '👁️' },
  { text: 'Vocabulary Building', category: 'english', emoji: '📝' },

  // Mathematics
  { text: 'Algebra: Equations', category: 'math', emoji: '➗' },
  { text: 'Geometry: Shapes', category: 'math', emoji: '📐' },
  { text: 'Trigonometry Basics', category: 'math', emoji: '📊' },
  { text: 'Calculus Introduction', category: 'math', emoji: '∫' },

  // Social Science
  { text: 'Indian Constitution', category: 'social', emoji: '⚖️' },
  { text: 'Economics Basics', category: 'social', emoji: '💰' },
  { text: 'Civics and Governance', category: 'social', emoji: '🏛️' },

  // Computer Science
  { text: 'Programming with Python', category: 'computer', emoji: '💻' },
  { text: 'Data Structures', category: 'computer', emoji: '🗃️' },
  { text: 'Web Development', category: 'computer', emoji: '🌐' },

  // General Knowledge
  { text: 'Current Affairs', category: 'gk', emoji: '📰' },
  { text: 'Indian Culture', category: 'gk', emoji: '🎭' },
  { text: 'Scientific Discoveries', category: 'gk', emoji: '🔬' },
];

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface WelcomeScreenProps {
  onSend: (text: string) => void;
  onOpenTools: () => void;
  onAttach: (file: File, kind: 'pdf' | 'image') => void;
  language: LangCode;
  onLanguageChange: (lang: string) => void;
  busy: boolean;
  primaryAI: string;
  currentAI: string;
  responseSpeed: number;
  connectedAIs: number;
  hapticEnabled: boolean;
  hapticStrength: string;
  soundEnabled: boolean;
}

export const WelcomeScreen = memo(function WelcomeScreen({
  onSend,
  onOpenTools,
  onAttach,
  language,
  onLanguageChange,
  busy,
  primaryAI,
  currentAI,
  responseSpeed,
  connectedAIs,
  hapticEnabled,
  hapticStrength,
  soundEnabled,
}: WelcomeScreenProps) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<typeof EDUCATIONAL_TOPICS>([]);
  const [inputBottom, setInputBottom] = useState('var(--input-bottom)');
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<any>(null);
  const textRef = useRef('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Get unique suggestions (avoid recent ones)
  useEffect(() => {
    const loadSuggestions = async () => {
      const recent = await getRecentSuggestions();
      // Filter out recent suggestions
      const available = EDUCATIONAL_TOPICS.filter(s => !recent.includes(s.text));
      // Shuffle and pick 6
      const shuffled = shuffleArray(available.slice(0, Math.max(6, available.length)));
      setSuggestions(shuffled.slice(0, 6));
    };
    loadSuggestions();
  }, []);

  // Focus input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Keyboard awareness — move input above keyboard using visualViewport API
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const keyboardHeight = window.innerHeight - vv.height - vv.offsetTop;
      if (keyboardHeight > 50) {
        // Keyboard is open — sit right above it
        setInputBottom(`${keyboardHeight}px`);
      } else {
        // Keyboard closed — sit above bottom nav
        setInputBottom('var(--input-bottom)');
      }
    };
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);

  const greeting = getGreeting(language);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    textRef.current = e.target.value;
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
  }, []);

  const triggerSend = useCallback(() => {
    const t = textRef.current.trim();
    if (!t || busy) return;

    // Add to recent suggestions
    addRecentSuggestion(t);

    setText('');
    textRef.current = '';
    const ta = inputRef.current;
    if (ta) ta.style.height = '52px';

    if (hapticEnabled) {
      triggerHaptic(hapticStrength as any);
    }
    playSound('click', soundEnabled);
    onSend(t);
  }, [onSend, busy, hapticEnabled, hapticStrength, soundEnabled]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      triggerSend();
    }
  }, [triggerSend]);

  const startVoice = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert('Voice input not supported');
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    recRef.current = rec;
    rec.lang = language === 'en' ? 'en-IN' : language;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const t = e.results[0][0].transcript;
      setText(prev => {
        const next = prev ? prev + ' ' + t : t;
        textRef.current = next;
        return next;
      });
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    setListening(true);
  }, [language, listening]);

  const handleAttach = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const kind: 'pdf' | 'image' = f.type.includes('pdf') ? 'pdf' : 'image';
    onAttach(f, kind);
    setShowAttach(false);
    e.target.value = '';
  }, [onAttach]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    if (hapticEnabled) {
      triggerHaptic('light');
    }
    playSound('click', soundEnabled);
    onSend(suggestion);
  }, [onSend, hapticEnabled, soundEnabled]);

  const canSend = text.trim().length > 0;

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="max-w-lg mx-auto px-4 py-6 pb-40">
        {/* Welcome Header */}
        <section className="flex flex-col items-center pt-2 pb-4 animate-fade-in">
          {/* Dynamic Greeting */}
          <div className="text-lg font-medium text-white/80 mb-3 animate-slide-up">
            {greeting}
          </div>

          {/* Animated Logo */}
          <HeroLogo size={100} animated={true} />

          {/* App Title */}
          <h1 className="text-2xl font-bold mt-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400">
            Welcome to VIDYA AI
          </h1>
          <div className="text-sm font-semibold text-cyan-300/70 tracking-[0.2em] uppercase mt-0.5">
            Ultimate X
          </div>
          <p className="text-sm text-white/50 mt-4 max-w-sm text-center">
            What would you like to learn today?
          </p>
        </section>

        {/* Compact AI Status Card */}
        <section className="animate-slide-up mb-6" style={{ animationDelay: '50ms' }}>
          <AiStatusCard
            lang={language}
            primaryAI={primaryAI}
            currentAI={currentAI}
            responseSpeed={responseSpeed}
            connectedAIs={connectedAIs}
            currentLanguage={LANGUAGES.find(l => l.code === language)?.native || 'English'}
            teachingStyle="Adaptive"
            online={true}
            compact={true}
          />
        </section>

        {/* Quick Suggestions - 2x3 Grid */}
        <section className="animate-slide-up mb-4" style={{ animationDelay: '100ms' }}>
          <div className="text-xs text-white/40 uppercase tracking-wider mb-2">
            Topics to Explore
          </div>
          <div className="grid grid-cols-2 gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(s.text)}
                className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] hover:border-cyan-500/20 text-left transition-all group animate-slide-up active:scale-[0.97]"
                style={{ animationDelay: `${100 + i * 30}ms` }}
              >
                <div className="flex items-start gap-1.5">
                  <span className="text-sm shrink-0">
                    {(s as any).emoji || (
                      s.category === 'math' ? '🔢' :
                      s.category === 'science' ? '🔬' :
                      s.category === 'history' ? '📜' :
                      s.category === 'english' ? '📖' :
                      s.category === 'geography' ? '🗺️' :
                      s.category === 'mil' ? '📚' :
                      s.category === 'computer' ? '💻' :
                      s.category === 'social' ? '⚖️' : '🌍'
                    )}
                  </span>
                  <p className="text-[11px] leading-tight text-white/70 group-hover:text-white/90 line-clamp-2 transition">
                    {s.text}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Floating Input — sits above bottom nav, rises with keyboard */}
      <div
        className="fixed left-0 right-0 z-30 px-3 pt-2 pointer-events-none transition-[bottom] duration-200"
        style={{ bottom: inputBottom }}
      >
        <div className="max-w-lg mx-auto pointer-events-auto">
          {/* Attach options */}
          {showAttach && (
            <div className="flex gap-2 mb-2 animate-slide-up">
              <button
                onPointerDown={() => fileRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl glass-card text-sm font-medium hover:bg-white/10 active:scale-95 transition"
              >
                <Paperclip size={18} className="text-cyan-300" />
                PDF / Image
              </button>
              <button
                onPointerDown={() => camRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl glass-card text-sm font-medium hover:bg-white/10 active:scale-95 transition"
              >
                <Camera size={18} className="text-purple-300" />
                Camera
              </button>
              <button
                onPointerDown={() => setShowAttach(false)}
                className="p-3 rounded-2xl glass-card hover:bg-white/10 active:scale-95 transition"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Main input */}
          <div
            className={`relative rounded-3xl transition-all duration-300 ${
              isFocused ? 'bg-white/[0.08] shadow-2xl' : 'bg-white/[0.04]'
            }`}
            style={{
              boxShadow: isFocused
                ? '0 0 40px rgba(34, 211, 238, 0.15), 0 0 80px rgba(168, 85, 247, 0.1), inset 0 0 0 1px rgba(34, 211, 238, 0.2)'
                : 'inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
            }}
          >
            <div className="flex items-end gap-2 p-2 relative z-10">
              {/* Tools button */}
              <button
                onPointerDown={onOpenTools}
                className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 text-cyan-300 hover:bg-white/10 active:scale-95 transition shrink-0"
              >
                <Sparkles size={20} />
              </button>

              {/* Attach button */}
              <button
                onPointerDown={() => setShowAttach(s => !s)}
                className={`p-3 rounded-xl border transition shrink-0 ${
                  showAttach
                    ? 'bg-white/10 border-cyan-500/30 text-cyan-300'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                } active:scale-95`}
              >
                <Paperclip size={20} />
              </button>

              {/* Text input */}
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={text}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  rows={1}
                  placeholder={t('ask_anything', language)}
                  className="w-full resize-none bg-transparent px-3 py-3 rounded-xl text-[15px] placeholder:text-white/30 outline-none leading-snug max-h-32"
                  style={{ minHeight: 48 }}
                />
              </div>

              {/* Voice button */}
              <button
                onPointerDown={startVoice}
                className={`p-3 rounded-xl border transition shrink-0 ${
                  listening
                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-300 animate-pulse'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                } active:scale-95`}
              >
                <Mic size={20} />
              </button>

              {/* Send button */}
              <button
                onPointerDown={canSend && !busy ? triggerSend : undefined}
                disabled={!canSend || busy}
                className={`p-3 rounded-xl transition-all duration-300 shrink-0 ${
                  canSend
                    ? 'bg-gradient-to-br from-cyan-500 to-purple-600 text-white shadow-lg shadow-cyan-500/25 active:scale-90'
                    : 'bg-white/5 text-white/20 cursor-not-allowed'
                }`}
                style={{
                  boxShadow: canSend
                    ? '0 4px 20px rgba(34, 211, 238, 0.3), 0 0 40px rgba(168, 85, 247, 0.2)'
                    : 'none',
                }}
              >
                <Send size={20} />
              </button>
            </div>
          </div>

          {/* Hidden file inputs */}
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,image/*"
            onChange={handleAttach}
            className="hidden"
          />
          <input
            ref={camRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleAttach}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
});
