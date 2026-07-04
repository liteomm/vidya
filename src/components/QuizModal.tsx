import { useState } from 'react';
import { X, Check, XCircle, Trophy, RotateCw, ListChecks } from 'lucide-react';
import { generateQuiz } from '../lib/knowledge';
import { recordPractice, awardBadge } from '../lib/gamification';

interface QuizModalProps {
  open: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultTopic?: string;
}

export function QuizModal({ open, onClose, defaultSubject, defaultTopic }: QuizModalProps) {
  const [subject, setSubject] = useState(defaultSubject ?? 'Mathematics');
  const [topic, setTopic] = useState(defaultTopic ?? '');
  const [count, setCount] = useState(5);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [questions, setQuestions] = useState<ReturnType<typeof generateQuiz>>([]);

  if (!open) return null;

  const start = () => {
    const q = generateQuiz(subject, topic || subject, count, 'en');
    setQuestions(q);
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setStarted(true);
  };

  const answer = async (opt: string) => {
    if (selected !== null) return;
    setSelected(opt);
    const correct = opt === questions[current].answer;
    if (correct) setScore((s) => s + 1);
    await recordPractice(correct, subject);
    setTimeout(() => {
      if (current + 1 >= questions.length) {
        setFinished(true);
        if (score + (correct ? 1 : 0) === questions.length) awardBadge('quiz_master');
      } else {
        setCurrent((c) => c + 1);
        setSelected(null);
      }
    }, 1200);
  };

  const reset = () => {
    setStarted(false);
    setFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin glass-card rounded-t-3xl sm:rounded-3xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold gradient-text flex items-center gap-2"><ListChecks size={18} /> Quiz</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10"><X size={18} /></button>
        </div>
        <div className="p-4">
          {!started && !finished && (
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
                <label className="text-xs text-white/50 uppercase tracking-wide">Topic (optional)</label>
                <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Newton's Laws" className="w-full glass-card px-3 py-2.5 rounded-xl bg-transparent mt-1 placeholder:text-white/30 outline-none" />
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wide">Number of questions</label>
                <input type="number" min={3} max={10} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-full glass-card px-3 py-2.5 rounded-xl bg-transparent mt-1 outline-none" />
              </div>
              <button onClick={start} className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-medium active:scale-95 transition">
                Start Quiz
              </button>
            </div>
          )}

          {started && !finished && questions[current] && (
            <div>
              <div className="flex justify-between text-xs text-white/50 mb-3">
                <span>Question {current + 1} of {questions.length}</span>
                <span>Score: {score}</span>
              </div>
              <div className="glass-card p-4 rounded-2xl mb-3">
                <div className="text-sm uppercase tracking-wide text-cyan-300 mb-1">{questions[current].type}</div>
                <div className="text-white font-medium">{questions[current].question}</div>
              </div>
              <div className="space-y-2">
                {questions[current].options?.map((opt) => {
                  const isCorrect = selected !== null && opt === questions[current].answer;
                  const isWrong = selected === opt && opt !== questions[current].answer;
                  return (
                    <button
                      key={opt}
                      onClick={() => answer(opt)}
                      disabled={selected !== null}
                      className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                        isCorrect ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200' :
                        isWrong ? 'border-rose-400 bg-rose-500/15 text-rose-200' :
                        'border-white/10 glass-card text-white/80 hover:bg-white/5'
                      }`}
                    >
                      <span className="text-sm">{opt}</span>
                      {isCorrect && <Check size={16} className="text-emerald-400" />}
                      {isWrong && <XCircle size={16} className="text-rose-400" />}
                    </button>
                  );
                })}
              </div>
              {selected !== null && questions[current].explanation && (
                <div className="mt-3 p-3 rounded-xl bg-cyan-500/10 text-xs text-cyan-200">
                  {questions[current].explanation}
                </div>
              )}
            </div>
          )}

          {finished && (
            <div className="text-center py-6">
              <Trophy size={48} className="text-amber-300 mx-auto mb-3 animate-float" />
              <div className="text-2xl font-bold gradient-text">{score} / {questions.length}</div>
              <div className="text-sm text-white/50 mt-1">
                {score === questions.length ? 'Perfect! Quiz Master badge earned.' : score >= questions.length / 2 ? 'Good job!' : 'Keep practicing!'}
              </div>
              <button onClick={reset} className="mt-4 px-4 py-2.5 rounded-xl glass-card flex items-center gap-2 mx-auto hover:bg-white/10">
                <RotateCw size={16} /> New Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
