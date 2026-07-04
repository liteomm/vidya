// AI Avatar System - Premium animated avatars for each provider

export type ProviderAvatar = {
  id: string;
  name: string;
  emoji: string;
  gradient: string;
  glowColor: string;
  personality: string;
};

export const AI_AVATARS: Record<string, ProviderAvatar> = {
  'gemini-2.5-flash': {
    id: 'gemini',
    name: 'Google Gemini 2.5 Flash',
    emoji: '⭐',
    gradient: 'from-purple-500 via-violet-500 to-fuchsia-500',
    glowColor: 'rgba(168, 85, 247, 0.5)',
    personality: 'Curious & Comprehensive',
  },
  'gpt-4.1': {
    id: 'openai',
    name: 'OpenAI GPT-4.1',
    emoji: '🤖',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
    glowColor: 'rgba(16, 185, 129, 0.5)',
    personality: 'Precise & Powerful',
  },
  'groq': {
    id: 'groq',
    name: 'Groq Llama 4',
    emoji: '⚡',
    gradient: 'from-amber-400 via-orange-500 to-red-500',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    personality: 'Lightning Fast',
  },
  'deepseek': {
    id: 'deepseek',
    name: 'DeepSeek V3',
    emoji: '🧠',
    gradient: 'from-rose-500 via-pink-500 to-purple-500',
    glowColor: 'rgba(244, 63, 94, 0.5)',
    personality: 'Deep Thinker',
  },
  'qwen': {
    id: 'qwen',
    name: 'Qwen 3',
    emoji: '🌐',
    gradient: 'from-blue-400 via-indigo-500 to-purple-500',
    glowColor: 'rgba(99, 102, 241, 0.5)',
    personality: 'Global & Multilingual',
  },
  'mistral': {
    id: 'mistral',
    name: 'Mistral Large',
    emoji: '🔬',
    gradient: 'from-cyan-400 via-sky-500 to-blue-500',
    glowColor: 'rgba(34, 211, 238, 0.5)',
    personality: 'Scientific & Precise',
  },
  'cohere': {
    id: 'cohere',
    name: 'Cohere Command R+',
    emoji: '💡',
    gradient: 'from-yellow-400 via-amber-500 to-orange-500',
    glowColor: 'rgba(251, 191, 36, 0.5)',
    personality: 'Illuminating & Helpful',
  },
  'backup': {
    id: 'backup',
    name: 'Backup AI',
    emoji: '🛡️',
    gradient: 'from-slate-400 via-gray-500 to-zinc-500',
    glowColor: 'rgba(148, 163, 184, 0.5)',
    personality: 'Reliable & Safe',
  },
};

// Get avatar for a provider
export function getAvatar(providerId: string): ProviderAvatar {
  return AI_AVATARS[providerId] || AI_AVATARS['backup'];
}

// Background themes
export type BackgroundTheme = {
  id: string;
  name: string;
  gradient: string;
  particles: boolean;
  shapes: boolean;
  blur: boolean;
  animation: string;
};

export const BACKGROUND_THEMES: BackgroundTheme[] = [
  {
    id: 'amoled',
    name: 'AMOLED Black',
    gradient: 'from-black via-black to-black',
    particles: false,
    shapes: false,
    blur: false,
    animation: 'none',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    gradient: 'from-[#0a0515] via-[#050710] to-[#0a0c12]',
    particles: true,
    shapes: true,
    blur: true,
    animation: 'aurora',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    gradient: 'from-[#020003] via-[#0a0520] to-[#050010]',
    particles: true,
    shapes: true,
    blur: true,
    animation: 'galaxy',
  },
  {
    id: 'neural',
    name: 'Neural Network',
    gradient: 'from-[#050810] via-[#0a0c15] to-[#050510]',
    particles: true,
    shapes: false,
    blur: true,
    animation: 'neural',
  },
  {
    id: 'gradient',
    name: 'Dynamic Gradient',
    gradient: 'from-[#0a0512] via-[#050710] to-[#0a0c12]',
    particles: false,
    shapes: true,
    blur: true,
    animation: 'gradient',
  },
  {
    id: 'glass',
    name: 'Glass',
    gradient: 'from-[#08080a] via-[#0a0a0c] to-[#08080a]',
    particles: false,
    shapes: false,
    blur: true,
    animation: 'glass',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    gradient: 'from-[#0c0c0e] via-[#0a0a0c] to-[#0c0c0e]',
    particles: false,
    shapes: false,
    blur: false,
    animation: 'none',
  },
  {
    id: 'education',
    name: 'Education Theme',
    gradient: 'from-[#051015] via-[#0a1520] to-[#051015]',
    particles: true,
    shapes: false,
    blur: true,
    animation: 'education',
  },
  {
    id: 'space',
    name: 'Space Theme',
    gradient: 'from-[#000005] via-[#050510] to-[#000005]',
    particles: true,
    shapes: true,
    blur: true,
    animation: 'space',
  },
  {
    id: 'ai',
    name: 'AI Theme',
    gradient: 'from-[#050a10] via-[#0a0515] to-[#051015]',
    particles: true,
    shapes: true,
    blur: true,
    animation: 'ai',
  },
];

// Accent colors
export const ACCENT_COLORS = [
  { id: 'cyan', name: 'Cyan', primary: '#22d3ee', secondary: '#06b6d4' },
  { id: 'purple', name: 'Purple', primary: '#a855f7', secondary: '#9333ea' },
  { id: 'blue', name: 'Blue', primary: '#3b82f6', secondary: '#2563eb' },
  { id: 'emerald', name: 'Emerald', primary: '#10b981', secondary: '#059669' },
  { id: 'rose', name: 'Rose', primary: '#f43f5e', secondary: '#e11d48' },
  { id: 'amber', name: 'Amber', primary: '#f59e0b', secondary: '#d97706' },
  { id: 'indigo', name: 'Indigo', primary: '#6366f1', secondary: '#4f46e5' },
  { id: 'teal', name: 'Teal', primary: '#14b8a6', secondary: '#0d9488' },
];

// Haptic feedback types
export type HapticStrength = 'light' | 'medium' | 'strong' | 'premium' | 'success' | 'error' | 'navigation' | 'typing' | 'button' | 'none';

export function triggerHaptic(strength: HapticStrength = 'light') {
  if (strength === 'none') return;

  // Check if vibration API is available
  if (!navigator.vibrate) {
    // Try to use Android/ios vibration bridge if available
    if ((window as any).androidVibrate) {
      (window as any).androidVibrate(50);
    }
    return;
  }

  // Vibration patterns in milliseconds [vibrate, pause, vibrate, pause, ...]
  const patterns: Record<string, number | number[]> = {
    light: 10,
    medium: 25,
    strong: [0, 30, 10, 30],
    premium: [0, 20, 40, 20, 40, 20],
    success: [0, 30, 50, 30],
    error: [0, 100, 30, 100],
    navigation: [0, 15],
    typing: 5,
    button: 12,
  };

  const pattern = patterns[strength] || patterns.light;

  try {
    if (typeof pattern === 'number') {
      navigator.vibrate(pattern);
    } else {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Vibration not supported or permission denied
    console.debug('Vibration failed:', e);
  }
}

// Sound effects system
export type SoundEffect = 'click' | 'success' | 'error' | 'notification' | 'typing' | 'ai-ready' | 'navigation' | 'settings';

export function playSound(effect: SoundEffect, enabled: boolean = true) {
  if (!enabled) return;

  // We'll use Web Audio API for simple sound generation
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Different frequencies for different effects
    const sounds: Record<string, { freq: number; duration: number; type: OscillatorType; rises?: boolean }> = {
      click: { freq: 800, duration: 0.05, type: 'sine' },
      success: { freq: 600, duration: 0.15, type: 'sine', rises: true },
      error: { freq: 200, duration: 0.2, type: 'square' },
      notification: { freq: 900, duration: 0.1, type: 'sine' },
      typing: { freq: 500, duration: 0.02, type: 'sine' },
      'ai-ready': { freq: 700, duration: 0.3, type: 'sine', rises: true },
      navigation: { freq: 600, duration: 0.08, type: 'sine' },
      settings: { freq: 650, duration: 0.1, type: 'sine' },
    };

    const sound = sounds[effect] || sounds.click;
    oscillator.type = sound.type;
    oscillator.frequency.setValueAtTime(sound.freq, audioContext.currentTime);

    if (sound.rises) {
      oscillator.frequency.linearRampToValueAtTime(sound.freq * 1.5, audioContext.currentTime + sound.duration);
    }

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration);
  } catch (e) {
    // Audio not supported
  }
}

// Complete app customization options
export interface AppCustomization {
  // Theme
  theme: string;
  backgroundTheme: string;
  accentColor: string;

  // Animations
  pageTransition: string;
  cardAnimation: string;
  buttonAnimation: string;
  bottomNavAnimation: string;
  loadingAnimation: string;
  startupAnimation: string;
  chatAnimation: string;
  scrollingPhysics: string;
  animationSpeed: string;

  // UI Options
  glassBlur: number; // 0-100
  glowIntensity: number; // 0-100
  particleDensity: number; // 0-100
  cornerRadius: number; // 8-32
  shadowDepth: number; // 0-100

  // Typography
  fontFamily: string;
  fontSize: string;

  // Feedback
  hapticEnabled: boolean;
  hapticStrength: HapticStrength;
  soundEnabled: boolean;

  // Performance
  reducedMotion: boolean;
  highPerformance: boolean;
  performanceMode: 'smooth' | 'standard' | 'ultra';
  perfAutoDetect: boolean;
  animationSpeedFactor: number; // 0-200 (%)
  fpsLimit: number; // 30/60/90/120
  blurLevel: number; // 0-100 (overrides glassBlur when perf mode active)
  shadowLevel: number; // 0-100 (overrides shadowDepth)
  transitionSpeed: number; // 0-200 (%)
  memoryOptimization: boolean;
  backgroundEffects: boolean;
  batterySaver: boolean;
  renderingQuality: 'low' | 'medium' | 'high' | 'ultra';

  // Language
  language: string;
}

export const DEFAULT_CUSTOMIZATION: AppCustomization = {
  theme: 'aurora',
  backgroundTheme: 'aurora',
  accentColor: 'cyan',

  pageTransition: 'premium',
  cardAnimation: 'lift',
  buttonAnimation: 'ripple',
  bottomNavAnimation: 'premium',
  loadingAnimation: 'orbit',
  startupAnimation: 'premium',
  chatAnimation: 'streaming',
  scrollingPhysics: 'ios',
  animationSpeed: 'normal',

  glassBlur: 80,
  glowIntensity: 60,
  particleDensity: 50,
  cornerRadius: 16,
  shadowDepth: 50,

  fontFamily: 'inter',
  fontSize: 'medium',

  hapticEnabled: true,
  hapticStrength: 'light',
  soundEnabled: false,

  reducedMotion: false,
  highPerformance: true,
  performanceMode: 'standard',
  perfAutoDetect: true,
  animationSpeedFactor: 100,
  fpsLimit: 60,
  blurLevel: 60,
  shadowLevel: 60,
  transitionSpeed: 100,
  memoryOptimization: false,
  backgroundEffects: true,
  batterySaver: false,
  renderingQuality: 'high',

  language: 'en',
};
