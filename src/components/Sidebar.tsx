import { useEffect, useState } from 'react';
import { X, MessageSquare, Search, Pin, Trash2, FileText, BarChart3, Settings as SettingsIcon, Trophy, FolderOpen, Home, BookOpen } from 'lucide-react';
import { Logo } from './Logo';
import { Chat } from '../lib/types';
import { listChats, togglePin, deleteChat, listFiles, loadAnalytics } from '../lib/store';
import { levelForXP, badgeLabel } from '../lib/gamification';

type Tab = 'chats' | 'files' | 'analytics' | 'settings';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  refreshKey: number;
}

export function Sidebar({ open, onClose, activeChatId, onSelectChat, onNewChat, onOpenSettings, refreshKey }: SidebarProps) {
  const [tab, setTab] = useState<Tab>('chats');
  const [chats, setChats] = useState<Chat[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) {
      refresh();
    }
  }, [open, refreshKey]);

  const refresh = async () => {
    const [c, f, a] = await Promise.all([
      listChats(),
      listFiles(),
      loadAnalytics(),
    ]);
    setChats(c as Chat[]);
    setFiles(f);
    setAnalytics(a);
  };

  const handlePin = async (id: string, pinned: boolean) => {
    await togglePin(id, pinned);
    refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteChat(id);
    refresh();
  };

  const xp = analytics.filter((a) => a.event_type === 'xp').reduce((s, a) => s + Number(a.value), 0);
  const questions = analytics.filter((a) => a.event_type === 'question_solved').length;
  const correctPractice = analytics.filter((a) => a.event_type === 'practice' && a.meta?.correct).length;
  const totalPractice = analytics.filter((a) => a.event_type === 'practice').length;
  const accuracy = totalPractice > 0 ? Math.round((correctPractice / totalPractice) * 100) : 0;
  const lvl = levelForXP(xp);
  const badges = analytics.filter((a) => a.event_type === 'badge').map((a) => a.meta?.badge);

  const filtered = chats.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in md:hidden" onClick={onClose} />}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[84vw] max-w-xs glass-card border-l border-white/5 transition-transform duration-300 flex flex-col safe-top safe-bottom ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-white/5">
          <Logo size={36} animated={false} showText />
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="p-3">
          <button
            onClick={onNewChat}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium text-sm flex items-center justify-center gap-2 active:scale-95 transition shadow-lg shadow-cyan-500/20"
          >
            <Home size={16} /> New Chat
          </button>
        </div>

        <div className="px-3 flex items-center gap-1 border-b border-white/5">
          <TabBtn active={tab === 'chats'} onClick={() => setTab('chats')} icon={<MessageSquare size={14} />} label="Chats" />
          <TabBtn active={tab === 'files'} onClick={() => setTab('files')} icon={<FolderOpen size={14} />} label="Files" />
          <TabBtn active={tab === 'analytics'} onClick={() => setTab('analytics')} icon={<BarChart3 size={14} />} label="Stats" />
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
          {tab === 'chats' && (
            <>
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search chats…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl glass-card text-sm placeholder:text-white/40 outline-none"
                />
              </div>
              {filtered.length === 0 && <EmptyState icon={<MessageSquare size={20} />} text="No chats yet" />}
              {filtered.map((c) => (
                <div
                  key={c.id}
                  className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl mb-1 cursor-pointer transition ${
                    activeChatId === c.id ? 'bg-cyan-500/10 neon-border' : 'hover:bg-white/5'
                  }`}
                  onClick={() => onSelectChat(c.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white/90 truncate">{c.title}</div>
                    <div className="text-[10px] text-white/40">{new Date(c.updated_at).toLocaleDateString()}</div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); handlePin(c.id, !c.pinned); }} className="p-1 rounded hover:bg-white/10 opacity-60 group-hover:opacity-100">
                    <Pin size={13} className={c.pinned ? 'text-cyan-300 fill-cyan-300' : ''} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }} className="p-1 rounded hover:bg-white/10 opacity-60 group-hover:opacity-100">
                    <Trash2 size={13} className="text-rose-300" />
                  </button>
                </div>
              ))}
            </>
          )}

          {tab === 'files' && (
            <>
              {files.length === 0 && <EmptyState icon={<FileText size={20} />} text="No uploaded files" />}
              {files.map((f) => (
                <div key={f.id} className="flex items-center gap-2 px-3 py-2.5 rounded-xl mb-1 glass-card">
                  <FileText size={16} className="text-cyan-300 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white/90 truncate">{f.name}</div>
                    <div className="text-[10px] text-white/40 uppercase">{f.kind}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {tab === 'analytics' && (
            <div className="space-y-3">
              <div className="glass-card p-4 text-center">
                <Trophy size={28} className="text-amber-300 mx-auto mb-1" />
                <div className="text-[11px] text-white/50 uppercase tracking-widest">Level</div>
                <div className="text-lg font-bold gradient-text">{lvl.level}</div>
                <div className="mt-2 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-400 to-purple-500" style={{ width: `${lvl.progress}%` }} />
                </div>
                <div className="text-[10px] text-white/40 mt-1.5">{xp} XP · {lvl.toNext > 0 ? `${lvl.toNext} to ${lvl.nextLevel}` : 'Maxed'}</div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <StatCard label="Questions" value={questions} />
                <StatCard label="Accuracy" value={`${accuracy}%`} />
                <StatCard label="Practice" value={totalPractice} />
              </div>

              <div>
                <div className="text-[11px] uppercase tracking-widest text-white/40 mb-2">Badges</div>
                {badges.length === 0 ? (
                  <div className="text-xs text-white/40">Earn badges by solving questions and practicing.</div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {badges.map((b, i) => (
                      <span key={i} className="px-2 py-1 rounded-full glass-card text-xs text-amber-200">
                        {badgeLabel(String(b))}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <SubjectPerformance events={analytics} />
            </div>
          )}
        </div>

        <div className="p-3 border-t border-white/5">
          <button
            onClick={onOpenSettings}
            className="w-full py-2 rounded-xl glass-card text-sm flex items-center justify-center gap-2 hover:bg-white/10 active:scale-95 transition"
          >
            <SettingsIcon size={16} /> Settings
          </button>
        </div>
      </aside>
    </>
  );
}

function TabBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs rounded-lg transition ${
        active ? 'text-cyan-300 bg-white/5' : 'text-white/50 hover:text-white'
      }`}
    >
      {icon} {label}
    </button>
  );
}

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="glass-card p-3 text-center">
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-[10px] text-white/50 uppercase tracking-wide">{label}</div>
    </div>
  );
}

function SubjectPerformance({ events }: { events: any[] }) {
  const bySubject: Record<string, number> = {};
  events.filter((e) => e.event_type === 'question_solved' && e.subject).forEach((e) => {
    bySubject[e.subject] = (bySubject[e.subject] ?? 0) + 1;
  });
  const entries = Object.entries(bySubject).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;
  const max = Math.max(...entries.map((e) => e[1]));
  return (
    <div>
      <div className="text-[11px] uppercase tracking-widest text-white/40 mb-2 flex items-center gap-1">
        <BookOpen size={11} /> Subject Performance
      </div>
      <div className="space-y-2">
        {entries.map(([subj, count]) => (
          <div key={subj}>
            <div className="flex justify-between text-[11px] mb-0.5">
              <span className="text-white/70">{subj}</span>
              <span className="text-white/40">{count}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 to-purple-500" style={{ width: `${(count / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-white/40">
      {icon}
      <div className="text-xs mt-2">{text}</div>
    </div>
  );
}
