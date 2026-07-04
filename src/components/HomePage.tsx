import { memo, useState, useCallback, useRef, useEffect } from 'react';
import { Send, Mic, Sparkles, X, Camera, Paperclip, XCircle } from 'lucide-react';
import { PremiumLogo, HeroLogo } from './PremiumLogo';
import { AiStatusCard } from './AiStatusCard';
import { QuestionCards } from './QuestionCards';
import { AuroraBackground, ParticleSystem } from './AnimatedBackground';
import { getGreeting, t, LangCode } from '../lib/i18n';
import { LANGUAGES } from '../lib/types';

interface HomePageProps {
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
  animations: {
    pageTransition: string;
    cardAnimation: string;
    buttonAnimation: string;
    loadingAnimation: string;
    chatAnimation: string;
    scrollingPhysics: string;
    animationSpeed: string;
  };
}

export const HomePage = memo(function HomePage({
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
  animations,
}: HomePageProps) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<any>(null);
  const textRef = useRef('');
  const sentRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Dynamic greeting based on time
  const greeting = getGreeting(language);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    textRef.current = e.target.value;
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
  }, []);

  const triggerSend = useCallback(() => {
    const t = textRef.current.trim();
    if (!t || sentRef.current) return;
    sentRef.current = true;
    setText('');
    textRef.current = '';
    const ta = inputRef.current;
    if (ta) ta.style.height = '52px';
    onSend(t);
    setTimeout(() => { sentRef.current = false; }, 300);
  }, [onSend]);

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
      setText((prev) => {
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

  const handleCardSelect = useCallback((card: any) => {
    const prompts: Record<string, string> = {
      math: 'Solve this math problem: ',
      science: 'Explain this science concept: ',
      history: 'Tell me about: ',
      language: 'Help me learn: ',
      programming: 'Help me code: ',
      general: '',
    };
    const prompt = prompts[card.id] || '';
    setText(prompt);
    textRef.current = prompt;
    inputRef.current?.focus();
  }, []);

  const canSend = text.trim().length > 0;

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      {/* Animated background */}
      <AuroraBackground />
      <ParticleSystem count={40} color="mixed" />

      {/* Main content */}
      <div className="relative z-10 flex-1 overflow-y-auto scrollbar-thin px-4 py-4 pb-40">
        <div className="max-w-lg mx-auto space-y-6">
          {/* Hero Section */}
          <section className="flex flex-col items-center pt-4 pb-2 animate-fade-in">
            {/* Dynamic Greeting */}
            <div className="text-lg font-medium text-white/80 mb-3 animate-slide-up">
              {greeting}
            </div>

            {/* Animated Logo */}
            <HeroLogo size={100} animated={true} />

            {/* App Title */}
            <h1 className="text-3xl font-bold mt-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400"
              style={{
                textShadow: '0 0 30px rgba(34, 211, 238, 0.5), 0 0 60px rgba(168, 85, 247, 0.3)',
              }}
            >
              VIDYA AI
            </h1>
            <div className="text-sm font-semibold text-cyan-300/70 tracking-[0.25em] uppercase mt-0.5">
              Ultimate X
            </div>
            <p className="text-xs text-white/40 mt-2 max-w-xs text-center">
              {t('app_subtitle', language)}
            </p>
          </section>

          {/* AI Status Card */}
          <section className="animate-slide-up" style={{ animationDelay: '100ms' }}>
            <AiStatusCard
              lang={language}
              primaryAI={primaryAI}
              currentAI={currentAI}
              responseSpeed={responseSpeed}
              connectedAIs={connectedAIs}
              currentLanguage={LANGUAGES.find(l => l.code === language)?.native || 'English'}
              teachingStyle="Adaptive"
              online={true}
              compact={false}
            />
          </section>

          {/* Question Cards */}
          <section className="animate-slide-up" style={{ animationDelay: '200ms' }}>
            <div className="text-xs text-white/50 uppercase tracking-wider mb-3 px-1">
              Quick Questions
            </div>
            <QuestionCards
              onSelect={handleCardSelect}
              lang={language}
              cardAnimation={animations.cardAnimation as any}
            />
          </section>
        </div>
      </div>

      {/* Premium Input Box */}
      <div className="fixed bottom-0 left-0 right-0 z-20 px-3 pb-3 pt-2 pointer-events-none">
        <div className="max-w-2xl mx-auto pointer-events-auto">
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

          {/* Main input container */}
          <div
            className={`relative rounded-3xl transition-all duration-300 ${
              isFocused
                ? 'bg-white/[0.08] shadow-2xl'
                : 'bg-white/[0.04]'
            }`}
            style={{
              boxShadow: isFocused
                ? '0 0 40px rgba(34, 211, 238, 0.15), 0 0 80px rgba(168, 85, 247, 0.1), inset 0 0 0 1px rgba(34, 211, 238, 0.2)'
                : 'inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
            }}
          >
            {/* Gradient animated border */}
            {isFocused && (
              <div
                className="absolute inset-0 rounded-3xl pointer-events-none"
                style={{
                  background: 'linear-gradient(90deg, rgba(34, 211, 238, 0.3), rgba(168, 85, 247, 0.3), rgba(34, 211, 238, 0.3))',
                  backgroundSize: '200% 100%',
                  animation: 'gradientShift 3s linear infinite',
                  padding: '1px',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                  borderRadius: 'inherit',
                }}
              />
            )}

            <div className="flex items-end gap-2 p-2 relative z-10">
              {/* Language selector */}
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="hidden sm:block bg-transparent border border-white/[0.08] rounded-xl px-2 py-2 text-[11px] text-white/70 outline-none shrink-0 appearance-none cursor-pointer hover:border-white/20 transition"
                style={{ minWidth: 70 }}
              >
                {LANGUAGES.slice(0, 6).map((l) => (
                  <option key={l.code} value={l.code} className="bg-black text-white">
                    {l.native}
                  </option>
                ))}
              </select>

              {/* Tools button */}
              <button
                onPointerDown={onOpenTools}
                className="p-3 rounded-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 text-cyan-300 hover:bg-white/10 active:scale-95 transition shrink-0"
              >
                <Sparkles size={20} />
              </button>

              {/* Attach button */}
              <button
                onPointerDown={() => setShowAttach((s) => !s)}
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

          {/* Clear button when text exists */}
          {text && (
            <button
              onPointerDown={() => { setText(''); textRef.current = ''; }}
              className="absolute right-16 bottom-20 p-1.5 rounded-full bg-white/10 text-white/50 hover:text-white active:scale-90 transition animate-fade-in"
            >
              <XCircle size={18} />
            </button>
          )}

          <input ref={fileRef} type="file" accept="application/pdf,image/*" className="hidden" onChange={handleAttach} />
          <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleAttach} />
        </div>
      </div>
    </div>
  );
});
