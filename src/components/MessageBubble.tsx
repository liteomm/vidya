import { useState, memo, useCallback } from 'react';
import { Copy, Share2, Bookmark, Languages, RefreshCw, FileDown, Volume2, CheckCircle2, Brain, Loader2 } from 'lucide-react';
import { ChatMessage } from '../lib/types';

const LANGUAGES = [
  'Hindi', 'English', 'Odia', 'Bengali', 'Tamil', 'Telugu',
  'Kannada', 'Malayalam', 'Gujarati', 'Marathi', 'Punjabi', 'Urdu',
  'Konkani', 'Sindhi', 'Kashmiri', 'Dogri', 'Maithili', 'Bodo',
  'Manipuri', 'Santali', 'Nepali', 'Sanskrit', 'Tulu', 'Bhojpuri',
  'Rajasthani', 'Mizo', 'Khasi', 'Garo', 'Nagamese', 'Ladakhi',
];

const EXPLAIN_STYLES = [
  'Teacher', 'Professor', 'Friend', 'Mentor', 'Beginner', 'Step-by-Step',
  'Detailed', 'Simple', 'Interview', 'Exam Notes', 'Bullet Points',
  'Story Style', 'Child Friendly', 'Research', 'Professional', 'Analogy',
  'Flowchart', 'Comparison', 'Case Study', 'Quick Revision', 'Real-Life Examples',
];

interface MessageBubbleProps {
  msg: ChatMessage;
  pending?: boolean;
  onRegenerate?: () => void;
  onTranslate?: (language: string) => Promise<void>;
  onExplain?: (style: string) => Promise<void>;
}

export const MessageBubble = memo(function MessageBubble({
  msg, pending, onRegenerate, onTranslate, onExplain,
}: MessageBubbleProps) {
  const isUser = msg.role === 'user';
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [expandedSection, setExpandedSection] = useState<'none' | 'translate' | 'explain'>('none');
  const [selectedLang, setSelectedLang] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = async () => {
    await navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'VIDYA LITE Answer', text: msg.content }); } catch {}
    } else {
      await navigator.clipboard.writeText(msg.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const save = () => {
    const blob = new Blob([msg.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vidya-answer-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const speak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const utter = new SpeechSynthesisUtterance(msg.content.replace(/[*#_`>]/g, ''));
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const exportPDF = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>VIDYA LITE Answer</title>
      <style>body{font-family:Inter,Arial,sans-serif;max-width:720px;margin:40px auto;padding:0 24px;color:#1a1a2e;line-height:1.6}pre{white-space:pre-wrap}</style></head><body>
      <h1 style="color:#3b82f6">VIDYA LITE</h1>
      <div style="color:#666;font-size:12px;margin-bottom:16px">Provider: ${msg.provider ?? 'local'} · ${new Date(msg.created_at).toLocaleString()}</div>
      <pre>${msg.content.replace(/</g, '&lt;')}</pre></body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 250);
  };

  const toggleSection = useCallback((section: 'translate' | 'explain') => {
    setError(null);
    setExpandedSection(prev => prev === section ? 'none' : section);
  }, []);

  const handleTranslate = useCallback(async (lang: string) => {
    if (!onTranslate || translating) return;
    setSelectedLang(lang);
    setTranslating(true);
    setError(null);
    try {
      await onTranslate(lang);
      setExpandedSection('none');
    } catch {
      setError('Translation failed. Please try again.');
    } finally {
      setTranslating(false);
    }
  }, [onTranslate, translating]);

  const handleExplain = useCallback(async (style: string) => {
    if (!onExplain || explaining) return;
    setSelectedStyle(style);
    setExplaining(true);
    setError(null);
    try {
      await onExplain(style);
      setExpandedSection('none');
    } catch {
      setError('Failed to regenerate. Please try again.');
    } finally {
      setExplaining(false);
    }
  }, [onExplain, explaining]);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}>
      <div className={`max-w-[88%] ${isUser ? 'items-end' : 'items-start'} flex flex-col w-full`}>
        <div
          className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words transition-opacity w-full ${
            pending ? 'opacity-60' : 'opacity-100'
          } ${
            isUser
              ? 'bg-gradient-to-br from-cyan-500/30 to-blue-600/20 border border-cyan-400/30 rounded-br-md text-white'
              : 'glass-card rounded-bl-md text-white/90'
          }`}
        >
          {renderMarkdown(msg.content)}
          {pending && isUser && (
            <div className="mt-1 text-[10px] text-cyan-300/50 text-right">Sending…</div>
          )}
          {!isUser && msg.provider && (
            <div className="mt-2 pt-2 border-t border-white/5 text-[10px] text-white/40 flex items-center gap-2 flex-wrap">
              <span className={`px-1.5 py-0.5 rounded ${msg.subject === 'error' ? 'bg-red-500/15 text-red-300' : msg.subject === 'offline' ? 'bg-amber-500/15 text-amber-300' : 'bg-cyan-500/10 text-cyan-300'}`}>
                {msg.provider === 'gemini-2.5-flash' ? 'Gemini 2.5 Flash' :
                 msg.provider === 'gpt-4.1' ? 'GPT-4.1' :
                 msg.provider === 'groq' ? 'Groq Llama 4' :
                 msg.provider === 'deepseek' ? 'DeepSeek V3' :
                 msg.provider === 'qwen' ? 'Qwen 3' :
                 msg.provider === 'mistral' ? 'Mistral Large' :
                 msg.provider === 'cohere' ? 'Cohere Command R+' :
                 msg.provider}
              </span>
              {msg.subject === 'error' && <span className="text-red-300">· No online model available</span>}
              {msg.subject === 'offline' && <span className="text-amber-300">· Offline mode</span>}
              {msg.subject === 'Translation' && <span>· Translated</span>}
              {msg.subject === 'Explanation' && <span>· Explained</span>}
            </div>
          )}
        </div>

        {!isUser && !pending && (
          <>
            {/* Action Buttons */}
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              <ActionBtn onClick={copy} label={copied ? 'Copied' : 'Copy'} icon={copied ? <CheckCircle2 size={13} className="text-emerald-400" /> : <Copy size={13} />} />
              <ActionBtn onClick={share} label="Share" icon={<Share2 size={13} />} />
              <ActionBtn onClick={save} label="Save" icon={<Bookmark size={13} />} />
              <ActionBtn
                onClick={() => toggleSection('translate')}
                label="Translate"
                icon={<Languages size={13} className={expandedSection === 'translate' ? 'text-cyan-300' : ''} />}
                active={expandedSection === 'translate'}
              />
              <ActionBtn
                onClick={() => toggleSection('explain')}
                label="Explain"
                icon={<Brain size={13} className={expandedSection === 'explain' ? 'text-cyan-300' : ''} />}
                active={expandedSection === 'explain'}
              />
              <ActionBtn onClick={exportPDF} label="PDF" icon={<FileDown size={13} />} />
              <ActionBtn onClick={speak} label={speaking ? 'Stop' : 'Speak'} icon={<Volume2 size={13} className={speaking ? 'text-cyan-300' : ''} />} />
              <ActionBtn onClick={() => onRegenerate?.()} label="Retry" icon={<RefreshCw size={13} />} />
            </div>

            {/* Error message */}
            {error && (
              <div className="mt-1.5 text-[11px] text-red-400/80 px-2">{error}</div>
            )}

            {/* Inline Translate Section */}
            <div
              className="overflow-hidden transition-all duration-300 ease-out"
              style={{
                maxHeight: expandedSection === 'translate' ? '500px' : '0px',
                opacity: expandedSection === 'translate' ? 1 : 0,
              }}
            >
              <div className="mt-2 p-3 rounded-2xl glass-card">
                <div className="flex items-center gap-1.5 mb-2 text-[11px] text-white/50 uppercase tracking-wider">
                  <Languages size={12} />
                  Translate
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang}
                      onPointerDown={() => handleTranslate(lang)}
                      disabled={translating}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all active:scale-95 ${
                        selectedLang === lang && translating
                          ? 'bg-cyan-500/30 border border-cyan-400/50 text-cyan-200'
                          : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/20 hover:bg-white/10'
                      } ${translating ? 'opacity-50' : ''}`}
                    >
                      {selectedLang === lang && translating ? (
                        <span className="flex items-center gap-1">
                          <Loader2 size={10} className="animate-spin" />
                          {lang}
                        </span>
                      ) : lang}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Inline Explain Section */}
            <div
              className="overflow-hidden transition-all duration-300 ease-out"
              style={{
                maxHeight: expandedSection === 'explain' ? '500px' : '0px',
                opacity: expandedSection === 'explain' ? 1 : 0,
              }}
            >
              <div className="mt-2 p-3 rounded-2xl glass-card">
                <div className="flex items-center gap-1.5 mb-2 text-[11px] text-white/50 uppercase tracking-wider">
                  <Brain size={12} />
                  Explain Style
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EXPLAIN_STYLES.map(style => (
                    <button
                      key={style}
                      onPointerDown={() => handleExplain(style)}
                      disabled={explaining}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all active:scale-95 ${
                        selectedStyle === style && explaining
                          ? 'bg-cyan-500/30 border border-cyan-400/50 text-cyan-200'
                          : 'bg-white/5 border border-white/10 text-white/70 hover:border-white/20 hover:bg-white/10'
                      } ${explaining ? 'opacity-50' : ''}`}
                    >
                      {selectedStyle === style && explaining ? (
                        <span className="flex items-center gap-1">
                          <Loader2 size={10} className="animate-spin" />
                          {style}
                        </span>
                      ) : style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
});

function ActionBtn({ onClick, label, icon, active }: { onClick: () => void; label: string; icon: React.ReactNode; active?: boolean }) {
  return (
    <button
      onPointerDown={onClick}
      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] transition touch-manipulation active:scale-95 ${
        active
          ? 'text-cyan-300 bg-cyan-500/10'
          : 'text-white/60 hover:text-white hover:bg-white/10'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    let html = line
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#67e8f9">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code style="padding:2px 6px;border-radius:4px;background:rgba(255,255,255,0.1);color:#a5f3fc;font-size:13px">$1</code>');
    if (i < lines.length - 1) html += '<br />';
    return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
  });
}
