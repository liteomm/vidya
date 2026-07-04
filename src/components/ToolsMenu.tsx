import { X } from 'lucide-react';
import { Tool } from '../lib/types';

export const TOOLS: Tool[] = [
  { id: 'question-solver', label: 'Question Solver', desc: 'Get step-by-step solutions', icon: 'HelpCircle', category: 'ai' },
  { id: 'ai-teacher', label: 'AI Teacher', desc: 'Learn from a patient tutor', icon: 'GraduationCap', category: 'ai' },
  { id: 'teach-me', label: 'Teach Me', desc: 'Start a guided lesson', icon: 'BookOpen', category: 'ai' },
  { id: 'explain-me', label: 'Explain Me', desc: 'Break down any concept', icon: 'Lightbulb', category: 'ai' },
  { id: 'practice-me', label: 'Practice Me', desc: 'Solve guided problems', icon: 'PenTool', category: 'ai' },
  { id: 'test-me', label: 'Test Me', desc: 'Test your knowledge', icon: 'ClipboardCheck', category: 'ai' },
  { id: 'revise-me', label: 'Revise Me', desc: 'Quick revision snapshots', icon: 'RotateCw', category: 'ai' },
  { id: 'notes-generator', label: 'Notes Generator', desc: 'Structured study notes', icon: 'NotebookPen', category: 'content' },
  { id: 'quiz-generator', label: 'Quiz Generator', desc: 'Auto-make quizzes', icon: 'ListChecks', category: 'content' },
  { id: 'flashcards-generator', label: 'Flashcards', desc: 'Flip & revise', icon: 'Layers', category: 'content' },
  { id: 'pdf-solver', label: 'PDF Solver', desc: 'Upload & extract', icon: 'FileText', category: 'files' },
  { id: 'homework-scanner', label: 'Homework Scanner', desc: 'Camera → solution', icon: 'ScanLine', category: 'files' },
  { id: 'ocr-reader', label: 'OCR Reader', desc: 'Image → text → answer', icon: 'Eye', category: 'files' },
];

export const STUDY_TOOLS = [
  { id: 'study-planner', label: 'Study Planner', icon: 'Calendar' },
  { id: 'exam-prep', label: 'Exam Preparation', icon: 'Target' },
  { id: 'revision-manager', label: 'Revision Manager', icon: 'RefreshCw' },
  { id: 'weak-topic', label: 'Weak Topic Detector', icon: 'AlertTriangle' },
  { id: 'daily-goals', label: 'Daily Goals', icon: 'Flag' },
  { id: 'study-timer', label: 'Study Timer', icon: 'Timer' },
  { id: 'pomodoro', label: 'Pomodoro Timer', icon: 'Clock' },
];

export const SUBJECTS_SCHOOL = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Odia', 'History', 'Geography'];
export const SUBJECTS_COLLEGE = ['Commerce', 'Economics', 'Statistics', 'Accountancy', 'Business Studies'];
export const SUBJECTS_TECH = ['Computer Science', 'IT', 'Programming', 'Artificial Intelligence'];

export const ODISHA_BOARDS = [
  { id: 'bse-odisha', label: 'BSE Odisha', desc: 'Classes 1–10 board', classes: '1-10' },
  { id: 'chse-odisha', label: 'CHSE Odisha', desc: '+2 streams', classes: '11-12' },
  { id: 'odisha-notes', label: 'Odisha Notes', desc: 'Subject notes', classes: '1-12' },
  { id: 'odisha-papers', label: 'Previous Papers', desc: 'Past year papers', classes: '1-12' },
];

interface ToolsMenuProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (tool: Tool) => void;
  onSelectSubject: (subject: string) => void;
  onSelectStudyTool: (id: string, label: string) => void;
  onSelectOdisha: (id: string, label: string) => void;
}

import {
  HelpCircle, GraduationCap, BookOpen, Lightbulb, PenTool, ClipboardCheck, RotateCw,
  NotebookPen, ListChecks, Layers, FileText, ScanLine, Eye,
  Calendar, Target, RefreshCw, AlertTriangle, Flag, Timer, Clock,
} from 'lucide-react';

const ICONS: Record<string, any> = {
  HelpCircle, GraduationCap, BookOpen, Lightbulb, PenTool, ClipboardCheck, RotateCw,
  NotebookPen, ListChecks, Layers, FileText, ScanLine, Eye,
  Calendar, Target, RefreshCw, AlertTriangle, Flag, Timer, Clock,
};

export function ToolsMenu({ open, onClose, onSelectTool, onSelectSubject, onSelectStudyTool, onSelectOdisha }: ToolsMenuProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" />
      <div
        className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto scrollbar-thin glass-card rounded-t-3xl border-b-0 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold gradient-text">AI Tools & Subjects</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-5">
          <Section title="AI Tools">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {TOOLS.map((t) => {
                const Icon = ICONS[t.icon] ?? HelpCircle;
                return (
                  <ToolCard
                    key={t.id}
                    icon={<Icon size={18} className="text-cyan-300" />}
                    label={t.label}
                    desc={t.desc}
                    onClick={() => onSelectTool(t)}
                  />
                );
              })}
            </div>
          </Section>

          <Section title="Study Tools">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {STUDY_TOOLS.map((t) => {
                const Icon = ICONS[t.icon] ?? Timer;
                return (
                  <ToolCard
                    key={t.id}
                    icon={<Icon size={18} className="text-purple-300" />}
                    label={t.label}
                    onClick={() => onSelectStudyTool(t.id, t.label)}
                  />
                );
              })}
            </div>
          </Section>

          <Section title="School Subjects">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS_SCHOOL.map((s) => (
                <Chip key={s} label={s} onClick={() => onSelectSubject(s)} />
              ))}
            </div>
          </Section>

          <Section title="College Subjects">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS_COLLEGE.map((s) => (
                <Chip key={s} label={s} onClick={() => onSelectSubject(s)} />
              ))}
            </div>
          </Section>

          <Section title="Technology">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS_TECH.map((s) => (
                <Chip key={s} label={s} onClick={() => onSelectSubject(s)} />
              ))}
            </div>
          </Section>

          <Section title="Odisha Education">
            <div className="grid grid-cols-2 gap-2.5">
              {ODISHA_BOARDS.map((o) => (
                <ToolCard
                  key={o.id}
                  icon={<BookOpen size={18} className="text-emerald-300" />}
                  label={o.label}
                  desc={`${o.desc} · ${o.classes}`}
                  onClick={() => onSelectOdisha(o.id, o.label)}
                />
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-widest text-white/40 mb-2">{title}</h3>
      {children}
    </div>
  );
}

function ToolCard({ icon, label, desc, onClick }: { icon: React.ReactNode; label: string; desc?: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left p-3 rounded-2xl glass-card hover:bg-white/[0.08] active:scale-[0.97] transition group"
    >
      <div className="flex items-start gap-2">
        <div className="p-1.5 rounded-lg bg-white/5 group-hover:bg-white/10 transition shrink-0">{icon}</div>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-white truncate">{label}</div>
          {desc && <div className="text-[10px] text-white/50 truncate">{desc}</div>}
        </div>
      </div>
    </button>
  );
}

function Chip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full glass-card text-[12px] text-white/80 hover:text-cyan-200 hover:bg-white/10 active:scale-95 transition"
    >
      {label}
    </button>
  );
}
