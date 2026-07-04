import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import {
  X, MessageSquare, Search, Pin, Trash2, Star, MoreVertical,
  Download, Share2, Check, Clock, Cpu, Globe, ChevronRight,
  Home, Sparkles, Edit2, CheckCircle, XCircle
} from 'lucide-react';
import { PremiumLogo } from './PremiumLogo';
import { ChatInfo, listChats, togglePin, deleteChat, deleteMultipleChats, toggleFavorite, renameChat, exportChat, searchChats } from '../lib/store';
import { getAvatar, AI_AVATARS } from '../lib/themes';
import { t, LangCode, getGreeting } from '../lib/i18n';

interface ChatHistoryPanelProps {
  open: boolean;
  onClose: () => void;
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  refreshKey: number;
  lang: LangCode;
}

type ViewMode = 'list' | 'select';
type SortMode = 'recent' | 'favorites' | 'pinned';

export function ChatHistoryPanel({
  open,
  onClose,
  activeChatId,
  onSelectChat,
  onNewChat,
  onOpenSettings,
  refreshKey,
  lang,
}: ChatHistoryPanelProps) {
  const [chats, setChats] = useState<ChatInfo[]>([]);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load chats
  useEffect(() => {
    if (open) refresh();
  }, [open, refreshKey]);

  const refresh = useCallback(async () => {
    const data = await listChats();
    setChats(data);
  }, []);

  // Filter and sort chats
  const filteredChats = useMemo(() => {
    let filtered = query
      ? chats.filter(c =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.last_message?.toLowerCase().includes(query.toLowerCase())
        )
      : chats;

    if (sortMode === 'pinned') {
      filtered = filtered.filter(c => c.pinned);
    } else if (sortMode === 'favorites') {
      filtered = filtered.filter(c => c.is_favorite);
    }

    return filtered;
  }, [chats, query, sortMode]);

  // Handlers
  const handlePin = async (id: string, pinned: boolean) => {
    await togglePin(id, pinned);
    refresh();
  };

  const handleFavorite = async (id: string, is_favorite: boolean) => {
    await toggleFavorite(id, is_favorite);
    refresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this chat?')) {
      await deleteChat(id);
      if (activeChatId === id) {
        onNewChat();
      }
      refresh();
    }
  };

  const handleDeleteSelected = async () => {
    if (confirm(`Delete ${selectedIds.size} chats?`)) {
      await deleteMultipleChats(Array.from(selectedIds));
      setSelectedIds(new Set());
      setViewMode('list');
      refresh();
    }
  };

  const handleRename = async (id: string) => {
    if (editingTitle.trim()) {
      await renameChat(id, editingTitle.trim());
      setEditingId(null);
      setEditingTitle('');
      refresh();
    }
  };

  const handleExport = async (id: string) => {
    const data = await exportChat(id);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async (id: string) => {
    const chat = chats.find(c => c.id === id);
    if (chat && navigator.share) {
      try {
        await navigator.share({
          title: chat.title,
          text: `Chat from VIDYA AI: ${chat.title}`,
        });
      } catch {}
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const selectAll = () => {
    setSelectedIds(new Set(filteredChats.map(c => c.id)));
  };

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  // Get AI avatar for chat
  const getChatAvatar = (chat: ChatInfo) => {
    const providerId = chat.ai_model || 'gemini-2.5-flash';
    return getAvatar(providerId);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-full max-w-md glass-card border-r border-white/[0.08] transform transition-transform duration-300 flex flex-col safe-top safe-bottom ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'linear-gradient(135deg, rgba(10, 15, 25, 0.95) 0%, rgba(5, 10, 20, 0.98) 100%)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <PremiumLogo size={36} animated={false} />
            <div>
              <h2 className="text-lg font-bold text-white">{t('nav_history', lang)}</h2>
              <p className="text-xs text-white/40">{filteredChats.length} conversations</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition">
            <X size={20} className="text-white/60" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-lg shadow-cyan-500/20"
          >
            <Home size={18} /> {t('new_chat', lang)}
          </button>
        </div>

        {/* Search & Filters */}
        <div className="px-3 pb-3 space-y-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm placeholder:text-white/30 outline-none focus:border-cyan-500/50 transition"
            />
          </div>

          <div className="flex gap-2">
            {(['recent', 'pinned', 'favorites'] as SortMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => setSortMode(mode)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition ${
                  sortMode === mode
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Multi-select controls */}
          {viewMode === 'select' && (
            <div className="flex items-center justify-between py-2 px-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-300">{selectedIds.size} selected</span>
                <button onClick={selectAll} className="text-xs text-white/60 hover:text-white">
                  Select all
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleDeleteSelected}
                  className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                >
                  <Trash2 size={14} />
                </button>
                <button
                  onClick={() => { setSelectedIds(new Set()); setViewMode('list'); }}
                  className="p-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {viewMode === 'list' && (
            <button
              onClick={() => setViewMode('select')}
              className="text-xs text-white/40 hover:text-white/60 flex items-center gap-1"
            >
              <CheckCircle size={12} /> Select multiple
            </button>
          )}
        </div>

        {/* Chat List */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-3 pb-3">
          {filteredChats.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare size={32} className="text-white/20 mb-3" />
              <p className="text-sm text-white/40">No conversations yet</p>
              <p className="text-xs text-white/30 mt-1">Start a new chat to begin</p>
            </div>
          )}

          <div className="space-y-1.5">
            {filteredChats.map(chat => {
              const avatar = getChatAvatar(chat);
              const isActive = activeChatId === chat.id;
              const isEditing = editingId === chat.id;
              const isSelected = selectedIds.has(chat.id);

              return (
                <div
                  key={chat.id}
                  className={`group relative rounded-xl overflow-hidden transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/30'
                      : isSelected
                        ? 'bg-amber-500/10 border border-amber-500/30'
                        : 'bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] hover:border-white/10'
                  }`}
                >
                  <div
                    className="flex items-start gap-3 p-3 cursor-pointer"
                    onClick={() => {
                      if (viewMode === 'select') {
                        toggleSelect(chat.id);
                      } else {
                        onSelectChat(chat.id);
                        onClose();
                      }
                    }}
                  >
                    {/* Selection checkbox */}
                    {viewMode === 'select' && (
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          isSelected
                            ? 'bg-cyan-500 border-cyan-500'
                            : 'border-white/30'
                        }`}
                      >
                        {isSelected && <Check size={12} className="text-white" />}
                      </div>
                    )}

                    {/* Avatar */}
                    {viewMode === 'list' && (
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${avatar.glowColor.replace('0.5', '0.3')}, transparent)`,
                        }}
                      >
                        {avatar.emoji}
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Title */}
                      {isEditing ? (
                        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                          <input
                            value={editingTitle}
                            onChange={e => setEditingTitle(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleRename(chat.id);
                              if (e.key === 'Escape') { setEditingId(null); setEditingTitle(''); }
                            }}
                            className="flex-1 px-2 py-1 rounded bg-white/10 text-sm text-white border border-white/20 outline-none"
                            autoFocus
                          />
                          <button onClick={() => handleRename(chat.id)} className="p-1 rounded hover:bg-white/10">
                            <CheckCircle size={16} className="text-emerald-400" />
                          </button>
                          <button onClick={() => { setEditingId(null); setEditingTitle(''); }} className="p-1 rounded hover:bg-white/10">
                            <XCircle size={16} className="text-rose-400" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          {chat.pinned && <Pin size={10} className="text-cyan-400 fill-cyan-400" />}
                          {chat.is_favorite && <Star size={10} className="text-amber-400 fill-amber-400" />}
                          <h3 className="text-sm font-medium text-white/90 truncate">{chat.title}</h3>
                        </div>
                      )}

                      {/* Meta */}
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-white/40">
                        <span className="flex items-center gap-1">
                          <Clock size={10} />
                          {formatDate(chat.updated_at)}
                        </span>
                        {chat.ai_model && (
                          <span className="flex items-center gap-0.5">
                            <Cpu size={10} />
                            {chat.ai_model.split('-')[0]}
                          </span>
                        )}
                        {chat.message_count > 0 && (
                          <span>{chat.message_count} msgs</span>
                        )}
                      </div>

                      {/* Last message preview */}
                      {chat.last_message && (
                        <p className="text-xs text-white/30 truncate mt-1">{chat.last_message}</p>
                      )}
                    </div>

                    {/* Actions menu */}
                    {viewMode === 'list' && (
                      <div className="opacity-0 group-hover:opacity-100 transition relative">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setMenuOpenId(menuOpenId === chat.id ? null : chat.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-white/10"
                        >
                          <MoreVertical size={16} className="text-white/50" />
                        </button>

                        {/* Dropdown menu */}
                        {menuOpenId === chat.id && (
                          <div
                            className="absolute right-0 top-8 z-20 w-40 py-1 rounded-xl bg-[#151520] border border-white/10 shadow-xl animate-fade-in"
                            onClick={e => e.stopPropagation()}
                          >
                            <MenuItem
                              icon={<Edit2 size={14} />}
                              label="Rename"
                              onClick={() => {
                                setEditingId(chat.id);
                                setEditingTitle(chat.title);
                                setMenuOpenId(null);
                              }}
                            />
                            <MenuItem
                              icon={<Pin size={14} className={chat.pinned ? 'fill-current' : ''} />}
                              label={chat.pinned ? 'Unpin' : 'Pin'}
                              onClick={() => {
                                handlePin(chat.id, !chat.pinned);
                                setMenuOpenId(null);
                              }}
                            />
                            <MenuItem
                              icon={<Star size={14} className={chat.is_favorite ? 'fill-current' : ''} />}
                              label={chat.is_favorite ? 'Unfavorite' : 'Favorite'}
                              onClick={() => {
                                handleFavorite(chat.id, !chat.is_favorite);
                                setMenuOpenId(null);
                              }}
                            />
                            <MenuItem
                              icon={<Download size={14} />}
                              label="Export"
                              onClick={() => {
                                handleExport(chat.id);
                                setMenuOpenId(null);
                              }}
                            />
                            <MenuItem
                              icon={<Share2 size={14} />}
                              label="Share"
                              onClick={() => {
                                handleShare(chat.id);
                                setMenuOpenId(null);
                              }}
                            />
                            <div className="border-t border-white/5 my-1" />
                            <MenuItem
                              icon={<Trash2 size={14} />}
                              label="Delete"
                              danger
                              onClick={() => {
                                handleDelete(chat.id);
                                setMenuOpenId(null);
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/5">
          <button
            onClick={onOpenSettings}
            className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white hover:border-white/20 flex items-center justify-center gap-2 transition"
          >
            <Sparkles size={16} /> {t('settings', lang)}
          </button>
        </div>
      </aside>
    </>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-white/5 transition ${
        danger ? 'text-rose-400 hover:bg-rose-500/10' : 'text-white/70'
      }`}
    >
      <span className={danger ? '' : 'text-white/50'}>{icon}</span>
      {label}
    </button>
  );
}
