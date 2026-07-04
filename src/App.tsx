import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { Sparkles, MessageCircle, Menu } from 'lucide-react';
import { PremiumSplash } from './components/PremiumSplash';
import { GlassBottomNav } from './components/GlassBottomNav';
import { DynamicBackground } from './components/DynamicBackground';
import { AiDashboard } from './components/AiDashboard';
import { AiModelsPage, AI_MODELS } from './components/AiModelsPage';
import { SettingsPage } from './components/SettingsPage';
import { ChatHistoryPanel } from './components/ChatHistoryPanel';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ThinkingAvatar, AiAvatar } from './components/AiAvatar';
import { ToolsPage } from './components/ToolsPage';
import { TOOLS } from './components/ToolsMenu';
import { QuizModal } from './components/QuizModal';
import { FlashcardsModal } from './components/FlashcardsModal';
import { NotesModal } from './components/NotesModal';
import { PdfOcrModal } from './components/PdfOcrModal';
import { StudyToolsModal } from './components/StudyToolsModal';
import { MessageBubble } from './components/MessageBubble';
import { routeMessage, regenerateAnswer } from './lib/router';
import { languageLabel } from './lib/language';
import {
  createNewChat,
  listMessages,
  addMessage,
  loadSetting,
  saveSettings,
  autoTitleChat,
  getProviderConfigs,
  deleteChat,
  ProviderConfig,
} from './lib/store';
import { recordQuestion } from './lib/gamification';
import { applyAllSettings } from './lib/performance';
import { ChatMessage, Tool, LangCode } from './lib/types';
import { t, LangCode as I18nLangCode } from './lib/i18n';
import {
  AppCustomization,
  DEFAULT_CUSTOMIZATION,
  triggerHaptic,
  playSound,
  getAvatar,
} from './lib/themes';

type OptMessage = ChatMessage & { pending?: boolean };
type NavItem = 'home' | 'chat' | 'models' | 'tools' | 'settings';

export default function App() {
  const [booted, setBooted] = useState(false);
  const [activeNav, setActiveNav] = useState<NavItem>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [customization, setCustomization] = useState<AppCustomization>(DEFAULT_CUSTOMIZATION);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<OptMessage[]>([]);
  const [language, setLanguage] = useState<string>('en');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [currentProvider, setCurrentProvider] = useState('gemini-2.5-flash');
  const [questionsToday, setQuestionsToday] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [providerConfigs, setProviderConfigs] = useState<ProviderConfig[]>([]);

  // Modals
  const [quizModal, setQuizModal] = useState<{ open: boolean; subject?: string; topic?: string }>({ open: false });
  const [flashModal, setFlashModal] = useState<{ open: boolean; subject?: string; topic?: string }>({ open: false });
  const [notesModal, setNotesModal] = useState<{ open: boolean; subject?: string; topic?: string }>({ open: false });
  const [pdfModal, setPdfModal] = useState<{ open: boolean; file?: File | null }>({ open: false });
  const [studyModal, setStudyModal] = useState<{ open: boolean; id: string; label: string }>({ open: false, id: '', label: '' });

  const pendingTool = useRef<Tool | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatIdRef = useRef<string | null>(null);
  const languageRef = useRef<string>('en');
  const messagesRef = useRef<OptMessage[]>([]);
  const busyRef = useRef(false);
  const sessionLangRef = useRef<string | null>(null);
  const sessionStyleRef = useRef<string | null>(null);

  // Keep refs in sync
  useEffect(() => { chatIdRef.current = chatId; }, [chatId]);
  useEffect(() => { languageRef.current = language; }, [language]);
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { busyRef.current = busy; }, [busy]);

  // Boot sequence
  useEffect(() => {
    if (!booted) return;
    (async () => {
      try {
        // Load customization settings
        const keys = Object.keys(DEFAULT_CUSTOMIZATION) as (keyof AppCustomization)[];
        const values = await Promise.all(
          keys.map(k => loadSetting<any>(k, (DEFAULT_CUSTOMIZATION as any)[k]))
        );
        const c = { ...DEFAULT_CUSTOMIZATION };
        keys.forEach((k, i) => { (c as any)[k] = values[i]; });
        setCustomization(c);

        // Apply all settings to CSS custom properties immediately
        applyAllSettings(c);

        // Load language separately
        const savedLang = await loadSetting<string>('language', 'en');
        setLanguage(savedLang);

        // Load provider configurations
        const configs = await getProviderConfigs();
        setProviderConfigs(configs);

        // Don't auto-load a chat - start fresh
      } catch (err) {
        console.warn('Boot error (non-fatal):', err);
      }
    })();
  }, [booted]);

  // Calculate connected count from actual provider configs
  const connectedCount = useMemo(() => {
    if (providerConfigs.length === 0) {
      return AI_MODELS.length; // Default to all connected before configs load
    }
    return providerConfigs.filter(c =>
      c.is_enabled && c.last_status !== 'disconnected' && c.last_status !== 'invalid_key'
    ).length;
  }, [providerConfigs]);

  // Auto-scroll
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(raf);
  }, [messages.length, busy]);

  // NEW CHAT - Creates a completely fresh conversation
  const handleNewChat = useCallback(async () => {
    // Haptic feedback
    if (customization.hapticEnabled) {
      triggerHaptic(customization.hapticStrength);
    }
    playSound('click', customization.soundEnabled);

    // Create brand new chat
    const newChat = await createNewChat();
    chatIdRef.current = newChat.id;
    setChatId(newChat.id);
    setMessages([]);
    setActiveNav('home');

    // No tool pending
    pendingTool.current = null;
  }, [customization]);

  // Load existing chat (from history)
  const handleSelectChat = useCallback(async (id: string) => {
    chatIdRef.current = id;
    setChatId(id);
    const msgs = await listMessages(id);
    setMessages(msgs as OptMessage[]);
    setSidebarOpen(false);
    setActiveNav('home');

    if (customization.hapticEnabled) {
      triggerHaptic('light');
    }
    playSound('navigation', customization.soundEnabled);
  }, [customization]);

  // Send message
  const sendRef = useRef<(text: string) => void>(null!);

  sendRef.current = (text: string) => {
    let cid = chatIdRef.current;

    const tool = pendingTool.current;
    pendingTool.current = null;

    // If no chat exists, create one
    if (!cid) {
      createNewChat().then(newChat => {
        chatIdRef.current = newChat.id;
        setChatId(newChat.id);
        sendMessage(newChat.id, text, tool);
      });
      return;
    }

    sendMessage(cid, text, tool);
  };

  const sendMessage = async (cid: string, text: string, tool: Tool | null) => {
    if (busyRef.current) return;

    const tempId = `opt-${Date.now()}`;
    const optimisticMsg: OptMessage = {
      id: tempId,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
      pending: true,
    };
    setMessages(prev => [...prev, optimisticMsg]);
    setBusy(true);
    busyRef.current = true;
    setStatusMsg(t('analyzing', language as I18nLangCode));

    if (customization.hapticEnabled) {
      triggerHaptic(customization.hapticStrength);
    }

    const currentMessages = messagesRef.current;
    const currentLang = languageRef.current;
    const isFirstMessage = currentMessages.length === 0;

    (async () => {
      try {
        // Save user message
        const savedUserMsg = await addMessage(cid, { role: 'user', content: text });
        setMessages(prev => prev.map(m => m.id === tempId ? { ...(savedUserMsg as OptMessage) } : m));

        // Auto-title the chat from first message
        if (isFirstMessage) {
          autoTitleChat(cid, text).catch(() => {});
        }

        const lastAssistant = [...currentMessages].reverse().find(m => m.role === 'assistant')?.content;
        const history = currentMessages.map(m => `${m.role}: ${m.content}`).join('\n').slice(-2000);

        // Apply session memory — auto-use last selected language and explanation style
        let effectivePrompt = text;
        if (sessionStyleRef.current) {
          effectivePrompt = `${text}\n\n(Explain in ${sessionStyleRef.current} style)`;
        }
        if (sessionLangRef.current) {
          effectivePrompt = `${effectivePrompt}\n\n(Respond in ${sessionLangRef.current})`;
        }

        const result = await routeMessage(effectivePrompt, {
          tool: tool?.id,
          lang: currentLang as LangCode,
          history,
          lastAnswer: lastAssistant,
          onStatus: setStatusMsg,
        });

        setCurrentProvider(result.provider);

        const assistantMsg = await addMessage(cid, {
          role: 'assistant',
          content: result.text,
          provider: result.provider,
          language: result.language,
          subject: result.subject,
        });
        setMessages(prev => [...prev, assistantMsg as OptMessage]);
        setQuestionsToday(q => q + 1);
        setRefreshKey(k => k + 1);

        if (customization.soundEnabled) {
          playSound('ai-ready');
        }
        if (customization.hapticEnabled) {
          triggerHaptic('light');
        }

        recordQuestion(result.subject).catch(() => {});
      } catch {
        const fallbackContent = 'Optimizing Answer... Please try again.';
        addMessage(cid, {
          role: 'assistant',
          content: fallbackContent,
          provider: 'groq',
          language: currentLang,
          subject: 'General',
        }).then(msg => setMessages(prev => [...prev, msg as OptMessage]));
      } finally {
        setBusy(false);
        busyRef.current = false;
        setStatusMsg('');
      }
    })();
  };

  const send = useCallback((text: string) => sendRef.current(text), [customization]);

  const onTranslate = useCallback(async (language: string) => {
    const msgs = messagesRef.current;
    const lastAssistant = [...msgs].reverse().find(m => m.role === 'assistant');
    if (!lastAssistant) return;
    sessionLangRef.current = language;
    setBusy(true);
    setStatusMsg('Translating...');
    const result = await regenerateAnswer(lastAssistant.content, 'translate', language, {
      lang: languageRef.current as any,
      onStatus: (s) => setStatusMsg(s),
    });
    setBusy(false);
    setStatusMsg('');
    if (result.subject === 'error' || !result.text) {
      // Show error as a new assistant message
      const errorMsg = 'No online model is available for translation. Please add an API key in AI Models settings.';
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        role: 'assistant' as const,
        content: errorMsg,
        provider: result.provider,
        timestamp: Date.now(),
        subject: 'error',
      } as OptMessage]);
      return;
    }
    setMessages(prev => {
      const updated = [...prev];
      const idx = updated.findIndex(m => m.id === lastAssistant.id);
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], content: result.text, provider: result.provider, subject: 'Translation' };
      }
      return updated;
    });
  }, []);

  const onExplain = useCallback(async (style: string) => {
    const msgs = messagesRef.current;
    const lastAssistant = [...msgs].reverse().find(m => m.role === 'assistant');
    if (!lastAssistant) return;
    sessionStyleRef.current = style;
    setBusy(true);
    setStatusMsg('Rewriting...');
    const result = await regenerateAnswer(lastAssistant.content, 'explain', style, {
      lang: languageRef.current as any,
      onStatus: (s) => setStatusMsg(s),
    });
    setBusy(false);
    setStatusMsg('');
    if (result.subject === 'error' || !result.text) {
      const errorMsg = 'No online model is available for explanation. Please add an API key in AI Models settings.';
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        role: 'assistant' as const,
        content: errorMsg,
        provider: result.provider,
        timestamp: Date.now(),
        subject: 'error',
      } as OptMessage]);
      return;
    }
    setMessages(prev => {
      const updated = [...prev];
      const idx = updated.findIndex(m => m.id === lastAssistant.id);
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], content: result.text, provider: result.provider, subject: 'Explanation' };
      }
      return updated;
    });
  }, []);

  const onRegenerate = useCallback(() => {
    const msgs = messagesRef.current;
    const lastUser = [...msgs].reverse().find(m => m.role === 'user');
    if (lastUser) send(lastUser.content);
  }, [send]);

  const onClearChat = useCallback(() => {
    if (!chatIdRef.current) {
      setMessages([]);
      return;
    }
    deleteChat(chatIdRef.current!);
    setMessages([]);
    setChatId(null);
    chatIdRef.current = null;
  }, []);

  const onExportChat = useCallback(() => {
    const data = {
      chatId: chatIdRef.current,
      messages: messagesRef.current,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vidya-chat-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const onSelectTool = useCallback((tool: Tool) => {
    if (tool.id === 'quiz-generator') return setQuizModal({ open: true });
    if (tool.id === 'flashcards-generator') return setFlashModal({ open: true });
    if (tool.id === 'notes-generator') return setNotesModal({ open: true });
    if (tool.id === 'pdf-solver' || tool.id === 'homework-scanner' || tool.id === 'ocr-reader') return setPdfModal({ open: true });
    pendingTool.current = tool;
    setActiveNav('home');

    if (customization.hapticEnabled) {
      triggerHaptic(customization.hapticStrength);
    }
    playSound('click', customization.soundEnabled);
  }, [customization]);

  const onSelectSubject = useCallback((subject: string) => {
    pendingTool.current = TOOLS.find(t => t.id === 'ai-teacher')!;
    setActiveNav('home');
    send(`Teach me ${subject}. Start with the basics.`);
  }, [send]);

  const onSelectStudyTool = useCallback((id: string, label: string) => {
    setStudyModal({ open: true, id, label });
  }, []);

  const onAttach = useCallback((file: File, _kind: 'pdf' | 'image') => {
    setPdfModal({ open: true, file });
  }, []);

  const handleNavChange = useCallback((item: NavItem) => {
    setActiveNav(item);

    if (customization.hapticEnabled) {
      triggerHaptic(customization.hapticStrength);
    }
    playSound('navigation', customization.soundEnabled);
  }, [customization]);

  // Connection info - currentAvatar for display
  const currentAvatar = getAvatar(currentProvider);

  const fontScaleClass = useMemo(() => {
    switch (customization.fontSize) {
      case 'small': return 'font-scale-small';
      case 'large': return 'font-scale-large';
      case 'xl': case 'extra_large': return 'font-scale-xl';
      default: return 'font-scale-medium';
    }
  }, [customization.fontSize]);

  if (!booted) return (
    <PremiumSplash
      onDone={() => setBooted(true)}
      variant={customization.startupAnimation as any}
    />
  );

  // Render content based on nav
  const renderContent = () => {
    switch (activeNav) {
      case 'home':
        // Show welcome screen if no messages, otherwise show chat
        return messages.length > 0 ? (
          <ChatView
            messages={messages}
            busy={busy}
            statusMsg={statusMsg}
            currentProvider={currentProvider}
            messagesEndRef={messagesEndRef}
            send={send}
            language={language}
            customization={customization}
            onOpenTools={() => setActiveNav('tools')}
            onAttach={onAttach}
            onLanguageChange={setLanguage}
            onOpenSidebar={() => setSidebarOpen(true)}
            onRegenerate={onRegenerate}
            onTranslate={onTranslate}
            onExplain={onExplain}
          />
        ) : (
          <WelcomeScreen
            onSend={send}
            onOpenTools={() => setActiveNav('tools')}
            onAttach={onAttach}
            language={language as I18nLangCode}
            onLanguageChange={setLanguage}
            busy={busy}
            primaryAI="Google Gemini 2.5 Flash"
            currentAI={currentAvatar.name}
            responseSpeed={320}
            connectedAIs={connectedCount}
            hapticEnabled={customization.hapticEnabled}
            hapticStrength={customization.hapticStrength}
            soundEnabled={customization.soundEnabled}
          />
        );

      case 'chat':
        return (
          <AiDashboard
            lang={language as I18nLangCode}
            questionsAnswered={questionsToday}
            currentAI={currentAvatar.name}
            currentLanguage={languageLabel(language as LangCode)}
            teachingStyle="Adaptive"
            avgResponseSpeed={320}
            connectedProviders={connectedCount}
            appVersion="2.0.0"
          />
        );

      case 'models':
        return (
          <AiModelsPage
            lang={language as I18nLangCode}
            connectedCount={connectedCount}
            hapticEnabled={customization.hapticEnabled}
            hapticStrength={customization.hapticStrength}
            soundEnabled={customization.soundEnabled}
            onSelectModel={(id) => {
              setCurrentProvider(id);
              if (customization.hapticEnabled) {
                triggerHaptic('medium');
              }
              playSound('success', customization.soundEnabled);
            }}
          />
        );

      case 'tools':
        return (
          <ToolsPage
            onSelectTool={onSelectTool}
            onSelectSubject={onSelectSubject}
            onSelectStudyTool={onSelectStudyTool}
            onSelectOdisha={() => {}}
          />
        );

      case 'settings':
        return (
          <SettingsPage
            customization={customization}
            onSave={c => {
              setCustomization(c);
              saveSettings(c as unknown as Record<string, unknown>);
              // Apply all settings to CSS custom properties live
              applyAllSettings(c);
            }}
            lang={language as I18nLangCode}
            onClearChat={onClearChat}
            onExportChat={onExportChat}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className={`h-full flex flex-col relative overflow-hidden ${fontScaleClass}`}>
      {/* Dynamic Background */}
      <DynamicBackground
        themeId={customization.backgroundTheme}
        particleDensity={customization.particleDensity}
        glowIntensity={customization.glowIntensity}
        animated={!customization.reducedMotion}
      />

      {/* Chat History Panel */}
      <ChatHistoryPanel
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeChatId={chatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onOpenSettings={() => { setSidebarOpen(false); setActiveNav('settings'); }}
        refreshKey={refreshKey}
        lang={language as I18nLangCode}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {renderContent()}
      </div>

      {/* Glass Bottom Navigation */}
      <GlassBottomNav
        active={activeNav}
        onChange={handleNavChange}
        lang={language as I18nLangCode}
        glassBlur={customization.glassBlur}
        glowIntensity={customization.glowIntensity}
        cornerRadius={customization.cornerRadius}
        hapticEnabled={customization.hapticEnabled}
        hapticStrength={customization.hapticStrength}
        soundEnabled={customization.soundEnabled}
        variant={customization.bottomNavAnimation as any}
      />

      {/* Other Modals */}
      <QuizModal open={quizModal.open} onClose={() => setQuizModal({ open: false })} defaultSubject={quizModal.subject} defaultTopic={quizModal.topic} />
      <FlashcardsModal open={flashModal.open} onClose={() => setFlashModal({ open: false })} defaultSubject={flashModal.subject} defaultTopic={flashModal.topic} />
      <NotesModal open={notesModal.open} onClose={() => setNotesModal({ open: false })} defaultSubject={notesModal.subject} defaultTopic={notesModal.topic} />
      <PdfOcrModal open={pdfModal.open} onClose={() => setPdfModal({ open: false })} initialFile={pdfModal.file} />
      <StudyToolsModal open={studyModal.open} onClose={() => setStudyModal({ open: false, id: '', label: '' })} toolId={studyModal.id} label={studyModal.label} />
    </div>
  );
}

// Chat View Component
function ChatView({
  messages,
  busy,
  statusMsg,
  currentProvider,
  messagesEndRef,
  send,
  language,
  customization,
  onOpenTools,
  onAttach,
  onLanguageChange,
  onOpenSidebar,
  onRegenerate,
  onTranslate,
  onExplain,
}: {
  messages: OptMessage[];
  busy: boolean;
  statusMsg: string;
  currentProvider: string;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  send: (text: string) => void;
  language: string;
  customization: AppCustomization;
  onOpenTools: () => void;
  onAttach: (file: File, kind: 'pdf' | 'image') => void;
  onLanguageChange: (lang: string) => void;
  onOpenSidebar: () => void;
  onRegenerate: () => void;
  onTranslate: (language: string) => Promise<void>;
  onExplain: (style: string) => Promise<void>;
}) {
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const avatar = getAvatar(currentProvider);

  const triggerSend = () => {
    if (text.trim() && !busy) {
      send(text.trim());
      setText('');

      if (customization.hapticEnabled) {
        triggerHaptic(customization.hapticStrength);
      }
      playSound('click', customization.soundEnabled);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-black/30 backdrop-blur-xl">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl hover:bg-white/10 text-white/60 transition"
        >
          <Menu size={20} />
        </button>

        <AiAvatar providerId={currentProvider} size="md" animated={busy} thinking={busy} showGlow />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-white truncate">{avatar.name}</div>
          <div className="text-xs text-white/50">
            {busy ? statusMsg : 'Ready to help'}
          </div>
        </div>
        <button
          onClick={onOpenTools}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 transition"
        >
          <Sparkles size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4">
        <div className="max-w-2xl mx-auto space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className="flex gap-2 items-end animate-fade-in">
              {msg.role === 'assistant' && (
                <AiAvatar providerId={(msg.provider as string) || currentProvider} size="sm" />
              )}
              <div className={`flex-1 ${msg.role === 'user' ? 'text-right' : ''}`}>
                <MessageBubble
                  msg={msg}
                  onRegenerate={onRegenerate}
                  onTranslate={onTranslate}
                  onExplain={onExplain}
                />
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex gap-2 items-end">
              <AiAvatar providerId={currentProvider} size="sm" animated thinking />
              <ThinkingAvatar providerId={currentProvider} message={statusMsg} />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-4 pt-2" style={{ paddingBottom: 'var(--nav-bottom)' }}>
        <div
          className={`relative rounded-2xl transition-all duration-300 ${
            isFocused ? 'bg-white/[0.08] shadow-lg' : 'bg-white/[0.04]'
          }`}
          style={{
            boxShadow: isFocused ? `0 0 30px rgba(34,211,238,0.2), inset 0 0 0 1px rgba(34,211,238,0.2)` : 'inset 0 0 0 1px rgba(255,255,255,0.08)',
          }}
        >
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                triggerSend();
              }
            }}
            placeholder={t('ask_anything', language as I18nLangCode)}
            className="w-full resize-none bg-transparent px-4 py-3 rounded-2xl text-[15px] placeholder:text-white/30 outline-none leading-snug max-h-32"
            rows={1}
            style={{ minHeight: 48 }}
          />

          <div className="flex items-center justify-between px-3 pb-3">
            <div className="flex gap-2">
              <button
                onClick={onOpenTools}
                className="p-2 rounded-lg hover:bg-white/5 text-white/50 transition"
              >
                <Sparkles size={18} />
              </button>
            </div>

            <button
              onClick={triggerSend}
              disabled={!text.trim() || busy}
              className={`p-2.5 rounded-xl transition-all ${
                text.trim()
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-lg'
                  : 'bg-white/5 text-white/30'
              }`}
              style={{
                boxShadow: text.trim() ? '0 4px 20px rgba(34,211,238,0.3)' : undefined,
              }}
            >
              <MessageCircle size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
