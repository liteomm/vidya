import { memo, useCallback } from 'react';
import { Tool } from '../lib/types';
import {
  TOOLS, STUDY_TOOLS,
  SUBJECTS_SCHOOL, SUBJECTS_COLLEGE, SUBJECTS_TECH,
  ODISHA_BOARDS,
} from './ToolsMenu';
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

interface ToolsPageProps {
  onSelectTool: (tool: Tool) => void;
  onSelectSubject: (subject: string) => void;
  onSelectStudyTool: (id: string, label: string) => void;
  onSelectOdisha: (id: string, label: string) => void;
}

export const ToolsPage = memo(function ToolsPage({
  onSelectTool,
  onSelectSubject,
  onSelectStudyTool,
  onSelectOdisha,
}: ToolsPageProps) {
  const handleTool = useCallback((t: Tool) => onSelectTool(t), [onSelectTool]);
  const handleSubject = useCallback((s: string) => onSelectSubject(s), [onSelectSubject]);
  const handleStudy = useCallback((id: string, label: string) => onSelectStudyTool(id, label), [onSelectStudyTool]);
  const handleOdisha = useCallback((id: string, label: string) => onSelectOdisha(id, label), [onSelectOdisha]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center px-4 py-3 border-b border-white/5 bg-black/30 backdrop-blur-xl">
        <h2 className="font-bold gradient-text">AI Tools & Subjects</h2>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="p-4 space-y-5 max-w-2xl mx-auto pb-24">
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
                    onClick={() => handleTool(t)}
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
                    onClick={() => handleStudy(t.id, t.label)}
                  />
                );
              })}
            </div>
          </Section>

          <Section title="School Subjects">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS_SCHOOL.map((s) => (
                <Chip key={s} label={s} onClick={() => handleSubject(s)} />
              ))}
            </div>
          </Section>

          <Section title="College Subjects">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS_COLLEGE.map((s) => (
                <Chip key={s} label={s} onClick={() => handleSubject(s)} />
              ))}
            </div>
          </Section>

          <Section title="Technology">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS_TECH.map((s) => (
                <Chip key={s} label={s} onClick={() => handleSubject(s)} />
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
                  onClick={() => handleOdisha(o.id, o.label)}
                />
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
});

const Section = memo(function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-widest text-white/40 mb-2">{title}</h3>
      {children}
    </div>
  );
});

const ToolCard = memo(function ToolCard({ icon, label, desc, onClick }: { icon: React.ReactNode; label: string; desc?: string; onClick: () => void }) {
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
});

const Chip = memo(function Chip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full glass-card text-[12px] text-white/80 hover:text-cyan-200 hover:bg-white/10 active:scale-95 transition"
    >
      {label}
    </button>
  );
});
