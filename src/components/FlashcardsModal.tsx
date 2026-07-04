import { useState } from 'react';
import { X, Layers, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { generateFlashcards } from '../lib/knowledge';
import { saveFile } from '../lib/store';

interface FlashcardsModalProps {
  open: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultTopic?: string;
}

export function FlashcardsModal({ open, onClose, defaultSubject, defaultTopic }: FlashcardsModalProps) {
  const [subject, setSubject] = useState(defaultSubject ?? 'Physics');
  const [topic, setTopic] = useState(defaultTopic ?? '');
  const [count, setCount] = useState(6);
  const [cards, setCards] = useState<ReturnType<typeof generateFlashcards>>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (!open) return null;

  const generate = async () => {
    const c = generateFlashcards(subject, topic || subject, count, 'en');
    setCards(c);
    setIdx(0);
    setFlipped(false);
    await saveFile({ name: `${subject} flashcards`, kind: 'flashcards', content: JSON.stringify(c), meta: { subject, topic } });
  };

  const next = () => { setFlipped(false); setIdx((i) => (i + 1) % cards.length); };
  const prev = () => { setFlipped(false); setIdx((i) => (i - 1 + cards.length) % cards.length); };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin glass-card rounded-t-3xl sm:rounded-3xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold gradient-text flex items-center gap-2"><Layers size={18} /> Flashcards</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10"><X size={18} /></button>
        </div>
        <div className="p-4">
          {cards.length === 0 ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wide">Subject</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full glass-card px-3 py-2.5 rounded-xl bg-transparent mt-1">
                  {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Computer Science', 'Commerce'].map((s) => (
                    <option key={s} value={s} className="bg-black">{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wide">Topic</label>
                <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Newton's Laws" className="w-full glass-card px-3 py-2.5 rounded-xl bg-transparent mt-1 placeholder:text-white/30 outline-none" />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wide">Number of cards</label>
                <input type="number" min={3} max={12} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-full glass-card px-3 py-2.5 rounded-xl bg-transparent mt-1 outline-none" />
              </div>
              <button onClick={generate} className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-medium active:scale-95">
                Generate Flashcards
              </button>
            </div>
          ) : (
            <div>
              <div className="text-center text-xs text-white/50 mb-3">Card {idx + 1} of {cards.length} · Tap to flip</div>
              <button
                onClick={() => setFlipped((f) => !f)}
                className="w-full h-56 rounded-3xl glass-card flex items-center justify-center p-6 text-center active:scale-95 transition relative overflow-hidden"
                style={{ perspective: 1000 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5" />
                <div className="relative">
                  {!flipped ? (
                    <>
                      <div className="text-[10px] uppercase tracking-widest text-cyan-300 mb-2">Question</div>
                      <div className="text-lg font-medium text-white">{cards[idx].front}</div>
                    </>
                  ) : (
                    <>
                      <div className="text-[10px] uppercase tracking-widest text-purple-300 mb-2">Answer</div>
                      <div className="text-lg text-white/90">{cards[idx].back}</div>
                    </>
                  )}
                </div>
              </button>
              <div className="flex items-center justify-center gap-3 mt-4">
                <button onClick={prev} className="p-3 rounded-full glass-card hover:bg-white/10 active:scale-95"><ChevronLeft size={20} /></button>
                <button onClick={() => setFlipped((f) => !f)} className="p-3 rounded-full glass-card hover:bg-white/10 active:scale-95"><RotateCw size={16} className="text-cyan-300" /></button>
                <button onClick={next} className="p-3 rounded-full glass-card hover:bg-white/10 active:scale-95"><ChevronRight size={20} /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
