import { useState } from 'react';
import { X, Languages, Palette, Mic, Cpu, MessageCircle, Bell, SlidersHorizontal } from 'lucide-react';
import { LANGUAGES } from '../lib/types';
import { saveSetting } from '../lib/store';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (s: AppSettings) => void;
}

export interface AppSettings {
  language: string;
  theme: 'amoled' | 'midnight' | 'ocean';
  voiceEnabled: boolean;
  autoSpeak: boolean;
  primaryProvider: string;
  maxProviders: number;
  sendOnEnter: boolean;
  showProviderBadge: boolean;
  notifications: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  theme: 'amoled',
  voiceEnabled: true,
  autoSpeak: false,
  primaryProvider: 'gemini-2.5-flash',
  maxProviders: 2,
  sendOnEnter: true,
  showProviderBadge: true,
  notifications: true,
};

export { DEFAULT_SETTINGS };

export function SettingsModal({ open, onClose, settings, onSave }: SettingsModalProps) {
  const [local, setLocal] = useState<AppSettings>(settings);

  if (!open) return null;

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const next = { ...local, [key]: value };
    setLocal(next);
  };

  const save = async () => {
    await Promise.all(Object.entries(local).map(([k, v]) => saveSetting(k, v)));
    onSave(local);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin glass-card rounded-t-3xl sm:rounded-3xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold gradient-text flex items-center gap-2"><SlidersHorizontal size={18} /> Settings</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-5">
          <Group icon={<Languages size={15} className="text-cyan-300" />} title="Language">
            <select
              value={local.language}
              onChange={(e) => update('language', e.target.value)}
              className="w-full glass-card px-3 py-2.5 rounded-xl text-sm bg-transparent outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-black">{l.native} — {l.label}</option>
              ))}
            </select>
          </Group>

          <Group icon={<Palette size={15} className="text-purple-300" />} title="Theme">
            <div className="grid grid-cols-3 gap-2">
              {(['amoled', 'midnight', 'ocean'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => update('theme', t)}
                  className={`py-2.5 rounded-xl text-xs font-medium capitalize transition ${
                    local.theme === t ? 'bg-gradient-to-br from-cyan-500/30 to-purple-600/30 neon-border text-cyan-200' : 'glass-card text-white/60'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Group>

          <Group icon={<Mic size={15} className="text-emerald-300" />} title="Voice">
            <Toggle label="Voice input enabled" value={local.voiceEnabled} onChange={(v) => update('voiceEnabled', v)} />
            <Toggle label="Auto-speak answers" value={local.autoSpeak} onChange={(v) => update('autoSpeak', v)} />
          </Group>

          <Group icon={<Cpu size={15} className="text-cyan-300" />} title="AI Settings">
            <div className="text-xs text-white/50 mb-1">Primary Provider</div>
            <div className="text-sm text-cyan-200">{local.primaryProvider}</div>
            <div className="text-xs text-white/40 mt-1">Max active providers: {local.maxProviders} (Smart Router)</div>
          </Group>

          <Group icon={<MessageCircle size={15} className="text-amber-300" />} title="Chat">
            <Toggle label="Send on Enter" value={local.sendOnEnter} onChange={(v) => update('sendOnEnter', v)} />
            <Toggle label="Show provider badge" value={local.showProviderBadge} onChange={(v) => update('showProviderBadge', v)} />
          </Group>

          <Group icon={<Bell size={15} className="text-rose-300" />} title="Notifications">
            <Toggle label="Daily reminders" value={local.notifications} onChange={(v) => update('notifications', v)} />
          </Group>

          <button
            onClick={save}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium active:scale-95 transition shadow-lg shadow-cyan-500/20"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

function Group({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2 text-[12px] uppercase tracking-widest text-white/50">
        {icon} {title}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="w-full flex items-center justify-between py-2 px-3 rounded-xl glass-card hover:bg-white/5 transition"
    >
      <span className="text-sm text-white/80">{label}</span>
      <div className={`w-10 h-5 rounded-full transition ${value ? 'bg-cyan-500' : 'bg-white/10'}`}>
        <div className={`w-4 h-4 bg-white rounded-full my-0.5 transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </div>
    </button>
  );
}
