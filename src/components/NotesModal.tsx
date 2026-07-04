import { useState } from 'react';
import { X, NotebookPen, FileDown, Save } from 'lucide-react';
import { generateNotes } from '../lib/knowledge';
import { saveFile } from '../lib/store';

interface NotesModalProps {
  open: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultTopic?: string;
}

export function NotesModal({ open, onClose, defaultSubject, defaultTopic }: NotesModalProps) {
  const [subject, setSubject] = useState(defaultSubject ?? 'Biology');
  const [topic, setTopic] = useState(defaultTopic ?? '');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const generate = async () => {
    const n = generateNotes(subject, topic || subject, 'en');
    setNotes(n);
    setSaved(false);
  };

  const saveToFiles = async () => {
    await saveFile({ name: `${subject} notes`, kind: 'notes', content: notes, meta: { subject, topic } });
    setSaved(true);
  };

  const exportPDF = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>${subject} Notes</title><style>body{font-family:Inter,Arial;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.6;color:#1a1a2e}pre{white-space:pre-wrap}</style></head><body><pre>${notes.replace(/</g, '&lt;')}</pre></body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 250);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin glass-card rounded-t-3xl sm:rounded-3xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold gradient-text flex items-center gap-2"><NotebookPen size={18} /> Notes Generator</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex gap-2">
            <select value={subject} onChange={(e) => setSubject(e.target.value)} className="flex-1 glass-card px-3 py-2.5 rounded-xl bg-transparent">
              {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Computer Science', 'Commerce', 'English'].map((s) => (
                <option key={s} value={s} className="bg-black">{s}</option>
              ))}
            </select>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic…" className="flex-1 glass-card px-3 py-2.5 rounded-xl bg-transparent placeholder:text-white/30 outline-none" />
            <button onClick={generate} className="px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-medium active:scale-95">Generate</button>
          </div>
          {notes && (
            <>
              <pre className="glass-card p-4 rounded-2xl text-sm whitespace-pre-wrap font-sans leading-relaxed text-white/90 max-h-96 overflow-y-auto scrollbar-thin">{notes}</pre>
              <div className="flex gap-2">
                <button onClick={saveToFiles} className="flex-1 py-2.5 rounded-xl glass-card flex items-center justify-center gap-2 text-sm hover:bg-white/10">
                  <Save size={15} className="text-cyan-300" /> {saved ? 'Saved!' : 'Save to Files'}
                </button>
                <button onClick={exportPDF} className="flex-1 py-2.5 rounded-xl glass-card flex items-center justify-center gap-2 text-sm hover:bg-white/10">
                  <FileDown size={15} className="text-purple-300" /> Export PDF
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
