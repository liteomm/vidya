import { useState, useEffect } from 'react';
import { X, Timer, Play, Pause, RotateCw, Flag, Calendar, Target, AlertTriangle } from 'lucide-react';
import { loadAnalytics } from '../lib/store';

interface StudyToolsModalProps {
  open: boolean;
  onClose: () => void;
  toolId: string;
  label: string;
}

export function StudyToolsModal({ open, onClose, toolId, label }: StudyToolsModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto scrollbar-thin glass-card rounded-t-3xl sm:rounded-3xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold gradient-text flex items-center gap-2">
            {toolId === 'pomodoro' && <Timer size={18} />}
            {toolId === 'study-timer' && <Timer size={18} />}
            {toolId === 'daily-goals' && <Flag size={18} />}
            {toolId === 'study-planner' && <Calendar size={18} />}
            {toolId === 'exam-prep' && <Target size={18} />}
            {toolId === 'weak-topic' && <AlertTriangle size={18} />}
            {toolId === 'revision-manager' && <RotateCw size={18} />}
            {label}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10"><X size={18} /></button>
        </div>
        <div className="p-4">
          {(toolId === 'pomodoro' || toolId === 'study-timer') && <Pomodoro mode={toolId} />}
          {toolId === 'daily-goals' && <DailyGoals />}
          {toolId === 'study-planner' && <Planner />}
          {toolId === 'exam-prep' && <ExamPrep />}
          {toolId === 'revision-manager' && <RevisionManager />}
          {toolId === 'weak-topic' && <WeakTopicDetector />}
        </div>
      </div>
    </div>
  );
}

function Pomodoro({ mode }: { mode: string }) {
  const WORK = mode === 'pomodoro' ? 25 * 60 : 50 * 60;
  const BREAK = 5 * 60;
  const [seconds, setSeconds] = useState(WORK);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'work' | 'break'>('work');

  useEffect(() => {
    if (!running) return;
    const i = setInterval(() => {
      setSeconds((s) => {
        if (s <= 0) {
          const next = phase === 'work' ? 'break' : 'work';
          setPhase(next);
          return next === 'work' ? WORK : BREAK;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(i);
  }, [running, phase, WORK, BREAK]);


  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  const cycle = phase === 'work' ? WORK : BREAK;
  const pct = cycle > 0 ? ((cycle - seconds) / cycle) * 100 : 0;

  return (
    <div className="text-center py-4">
      <div className={`text-sm uppercase tracking-widest mb-3 ${phase === 'work' ? 'text-cyan-300' : 'text-emerald-300'}`}>
        {phase === 'work' ? 'Focus' : 'Break'}
      </div>
      <div className="text-6xl font-bold gradient-text tabular-nums">{m}:{s}</div>
      <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex items-center justify-center gap-3 mt-5">
        <button onClick={() => setRunning((r) => !r)} className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-medium active:scale-95 flex items-center gap-2">
          {running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Start</>}
        </button>
        <button onClick={() => { setSeconds(phase === 'work' ? WORK : BREAK); setRunning(false); }} className="p-3 rounded-xl glass-card hover:bg-white/10">
          <RotateCw size={16} />
        </button>
      </div>
    </div>
  );
}

function DailyGoals() {
  const [goals, setGoals] = useState<{ text: string; done: boolean }[]>(() => {
    try { return JSON.parse(localStorage.getItem('vidya_goals') ?? '[]'); } catch { return []; }
  });
  const [input, setInput] = useState('');

  const save = (g: typeof goals) => {
    setGoals(g);
    localStorage.setItem('vidya_goals', JSON.stringify(g));
  };
  return (
    <div>
      <div className="flex gap-2 mb-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Add a goal…" className="flex-1 glass-card px-3 py-2 rounded-xl bg-transparent placeholder:text-white/30 outline-none text-sm"
          onKeyDown={(e) => { if (e.key === 'Enter' && input.trim()) { save([...goals, { text: input.trim(), done: false }]); setInput(''); } }} />
        <button onClick={() => { if (input.trim()) { save([...goals, { text: input.trim(), done: false }]); setInput(''); } }} className="px-3 rounded-xl bg-cyan-500 text-white text-sm">Add</button>
      </div>
      {goals.length === 0 && <div className="text-center text-white/40 py-6 text-sm">No goals yet. Add one above.</div>}
      {goals.map((g, i) => (
        <button key={i} onClick={() => save(goals.map((x, j) => j === i ? { ...x, done: !x.done } : x))} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl glass-card mb-1.5 text-left">
          <div className={`w-5 h-5 rounded-md border ${g.done ? 'bg-emerald-500 border-emerald-400' : 'border-white/20'}`} />
          <span className={`text-sm ${g.done ? 'line-through text-white/40' : 'text-white/90'}`}>{g.text}</span>
        </button>
      ))}
    </div>
  );
}

function Planner() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const [plan, setPlan] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('vidya_planner') ?? '{}'); } catch { return {}; }
  });
  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Revision'];
  return (
    <div className="space-y-2">
      {days.map((d) => (
        <div key={d} className="flex items-center gap-2">
          <div className="w-12 text-xs uppercase text-cyan-300">{d}</div>
          <select
            value={plan[d] ?? ''}
            onChange={(e) => {
              const next = { ...plan, [d]: e.target.value };
              setPlan(next);
              localStorage.setItem('vidya_planner', JSON.stringify(next));
            }}
            className="flex-1 glass-card px-3 py-2 rounded-xl bg-transparent text-sm"
          >
            <option value="" className="bg-black">— Rest —</option>
            {subjects.map((s) => <option key={s} value={s} className="bg-black">{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function ExamPrep() {
  return (
    <div className="text-sm text-white/70 space-y-2">
      <div className="glass-card p-3 rounded-xl">
        <div className="text-cyan-300 font-medium mb-1">7-Day Strategy</div>
        <ul className="text-xs text-white/60 space-y-1">
          <li>Day 1-2: Revise notes + flashcards</li>
          <li>Day 3-4: Solve past papers / quizzes</li>
          <li>Day 5: Fix weak topics</li>
          <li>Day 6: Full mock test</li>
          <li>Day 7: Light revision + rest</li>
        </ul>
      </div>
      <div className="glass-card p-3 rounded-xl text-xs text-white/60">
        Tip: Use the Quiz & Flashcards generators from the AI Tools menu for daily practice.
      </div>
    </div>
  );
}

function RevisionManager() {
  const [items, setItems] = useState<{ topic: string; date: string }[]>(() => {
    try { return JSON.parse(localStorage.getItem('vidya_revision') ?? '[]'); } catch { return []; }
  });
  const [topic, setTopic] = useState('');
  const today = new Date();
  return (
    <div>
      <div className="flex gap-2 mb-3">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic to revise…" className="flex-1 glass-card px-3 py-2 rounded-xl bg-transparent placeholder:text-white/30 outline-none text-sm" />
        <button onClick={() => { if (topic.trim()) { const next = [...items, { topic: topic.trim(), date: new Date(today.getTime() + 7 * 86400000).toISOString().slice(0, 10) }]; setItems(next); localStorage.setItem('vidya_revision', JSON.stringify(next)); setTopic(''); } }} className="px-3 rounded-xl bg-cyan-500 text-white text-sm">Add</button>
      </div>
      {items.map((it, i) => (
        <div key={i} className="flex items-center justify-between px-3 py-2 rounded-xl glass-card mb-1.5">
          <span className="text-sm">{it.topic}</span>
          <span className="text-xs text-cyan-300">{it.date}</span>
        </div>
      ))}
    </div>
  );
}

function WeakTopicDetector() {
  const [data, setData] = useState<any[]>([]);
  useEffect(() => {
    loadAnalytics().then((d) => setData(d));
  }, []);
  const practice = data.filter((e) => e.event_type === 'practice');
  const bySubject: Record<string, { correct: number; total: number }> = {};
  practice.forEach((e) => {
    const s = e.subject ?? 'General';
    bySubject[s] = bySubject[s] ?? { correct: 0, total: 0 };
    bySubject[s].total++;
    if (e.meta?.correct) bySubject[s].correct++;
  });
  const weak = Object.entries(bySubject)
    .map(([s, v]) => ({ subject: s, acc: v.total > 0 ? (v.correct / v.total) * 100 : 100 }))
    .sort((a, b) => a.acc - b.acc);
  return (
    <div>
      <div className="text-xs text-white/50 mb-2">Auto-detected from quiz/practice history.</div>
      {weak.length === 0 ? (
        <div className="text-center text-white/40 py-8 text-sm">No practice data yet. Take a quiz to see your weak topics.</div>
      ) : (
        weak.map((w) => (
          <div key={w.subject} className="mb-2">
            <div className="flex justify-between text-xs mb-1"><span className="text-white/70">{w.subject}</span><span className={w.acc < 50 ? 'text-rose-300' : 'text-emerald-300'}>{Math.round(w.acc)}%</span></div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden"><div className={`h-full ${w.acc < 50 ? 'bg-rose-400' : 'bg-emerald-400'}`} style={{ width: `${w.acc}%` }} /></div>
          </div>
        ))
      )}
    </div>
  );
}
