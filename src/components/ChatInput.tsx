import { memo, useCallback, useRef, useState } from 'react';
import { Send, Mic, Paperclip, Sparkles, X, Camera } from 'lucide-react';
import { LANGUAGES } from '../lib/types';

interface ChatInputProps {
  onSend: (text: string) => void;
  onOpenTools: () => void;
  onAttach: (file: File, kind: 'pdf' | 'image') => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  busy: boolean;
}

export const ChatInput = memo(function ChatInput({
  onSend,
  onOpenTools,
  onAttach,
  language,
  onLanguageChange,
  busy,
}: ChatInputProps) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<any>(null);
  const textRef = useRef('');
  const sentRef = useRef(false); // prevent double-send on fast taps

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    textRef.current = e.target.value;
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
  }, []);

  const triggerSend = useCallback(() => {
    const t = textRef.current.trim();
    if (!t || sentRef.current) return;
    sentRef.current = true;
    // Clear field FIRST — instant feedback
    setText('');
    textRef.current = '';
    // Reset textarea height
    const ta = document.getElementById('chat-textarea') as HTMLTextAreaElement | null;
    if (ta) ta.style.height = '44px';
    // Fire send (synchronous state update upstream, no await)
    onSend(t);
    // Allow next send after 300ms (prevents double-tap)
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
      alert('Voice input not supported. Try Chrome or Edge.');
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

  const canSend = text.trim().length > 0;

  return (
    <div className="sticky bottom-0 z-20 glass safe-bottom border-x-0 border-b-0">
      {showAttach && (
        <div className="px-3 pb-2 flex gap-2 animate-slide-up">
          <button
            onPointerDown={() => fileRef.current?.click()}
            className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl glass-card text-sm hover:bg-white/10 active:scale-95 transition touch-manipulation"
          >
            <Paperclip size={16} className="text-cyan-300" /> PDF / Image
          </button>
          <button
            onPointerDown={() => camRef.current?.click()}
            className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl glass-card text-sm hover:bg-white/10 active:scale-95 transition touch-manipulation"
          >
            <Camera size={16} className="text-purple-300" /> Camera
          </button>
          <button onPointerDown={() => setShowAttach(false)} className="p-2.5 rounded-xl glass-card hover:bg-white/10 touch-manipulation">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="px-2.5 py-2 flex items-end gap-1.5">
        {/* Language selector — hidden on very small screens to save space */}
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="hidden sm:block glass-card text-[11px] text-white/80 px-2 py-2 rounded-xl outline-none bg-transparent shrink-0"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="bg-black">
              {l.native}
            </option>
          ))}
        </select>

        <button
          onPointerDown={onOpenTools}
          className="p-2.5 rounded-xl glass-card text-cyan-300 hover:bg-white/10 active:scale-95 transition touch-manipulation shrink-0"
          aria-label="AI tools"
        >
          <Sparkles size={18} />
        </button>

        <button
          onPointerDown={() => setShowAttach((s) => !s)}
          className={`p-2.5 rounded-xl glass-card hover:bg-white/10 active:scale-95 transition touch-manipulation shrink-0 ${
            showAttach ? 'text-cyan-300 neon-border' : 'text-white/70'
          }`}
          aria-label="Attach file"
        >
          <Paperclip size={18} />
        </button>

        <textarea
          id="chat-textarea"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask anything…"
          className="flex-1 resize-none glass-card px-3 py-2.5 rounded-xl text-[15px] placeholder:text-white/40 outline-none scrollbar-thin leading-snug"
          style={{ minHeight: 44, maxHeight: 128 }}
        />

        <button
          onPointerDown={startVoice}
          className={`p-2.5 rounded-xl glass-card hover:bg-white/10 active:scale-95 transition touch-manipulation shrink-0 ${
            listening ? 'text-rose-300 animate-glow-pulse' : 'text-white/70'
          }`}
          aria-label="Voice input"
        >
          <Mic size={18} />
        </button>

        {/* Send — uses onPointerDown for <100ms response on mobile */}
        <button
          onPointerDown={canSend && !busy ? triggerSend : undefined}
          disabled={!canSend}
          className={`p-2.5 rounded-xl transition shadow-lg touch-manipulation shrink-0 ${
            canSend
              ? 'bg-gradient-to-br from-cyan-500 to-purple-600 text-white active:scale-95 shadow-cyan-500/20'
              : 'bg-white/5 text-white/30 cursor-not-allowed'
          }`}
          aria-label="Send"
        >
          <Send size={18} />
        </button>

        <input ref={fileRef} type="file" accept="application/pdf,image/*" className="hidden" onChange={handleAttach} />
        <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleAttach} />
      </div>
    </div>
  );
});
