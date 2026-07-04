export type PerfMode = 'smooth' | 'standard' | 'ultra';

export interface DeviceProfile {
  ramGB: number;
  cpuCores: number;
  refreshRate: number;
  targetFPS: number;
  isLowEnd: boolean;
  recommendedMode: PerfMode;
}

function estimateRAM(): number {
  if (typeof navigator !== 'undefined' && (navigator as any).deviceMemory) {
    return (navigator as any).deviceMemory as number;
  }
  return 4;
}

// Detect the physical screen refresh rate using requestAnimationFrame timing
function detectRefreshRate(): number {
  if (typeof window === 'undefined') return 60;
  // Use screen.isExtended or matchMedia high-refresh hints
  try {
    if (window.matchMedia('(min-resolution: 120dpi)').matches) {
      // Not a reliable proxy but placeholder
    }
    // Read from navigator if available (Chrome 107+)
    if ((window.screen as any).refreshRate) return Math.round((window.screen as any).refreshRate);
  } catch {}
  // Fallback: 60 Hz is a safe assumption
  return 60;
}

let _deviceProfile: DeviceProfile | null = null;

export function detectDevice(): DeviceProfile {
  if (_deviceProfile) return _deviceProfile;
  const ramGB = estimateRAM();
  const cpuCores =
    typeof navigator !== 'undefined' && (navigator as any).hardwareConcurrency
      ? (navigator as any).hardwareConcurrency
      : 4;
  const refreshRate = detectRefreshRate();
  const isLowEnd = ramGB <= 3 || cpuCores <= 4;

  let recommendedMode: PerfMode = 'standard';
  if (ramGB <= 3) recommendedMode = 'smooth';
  else if (ramGB >= 8) recommendedMode = 'ultra';

  _deviceProfile = { ramGB, cpuCores, refreshRate, targetFPS: 60, isLowEnd, recommendedMode };
  return _deviceProfile;
}

// -- CSS custom property helpers --

const R = () => (typeof document !== 'undefined' ? document.documentElement : null);

function setVar(name: string, value: string) {
  R()?.style.setProperty(name, value);
}

// Apply performance mode presets
export function applyPerformanceMode(mode: PerfMode) {
  const root = R();
  if (!root) return;
  root.dataset.perfMode = mode;
  if (mode === 'smooth') {
    setVar('--perf-blur', '0.3');
    setVar('--perf-shadow', '0.3');
    setVar('--perf-anim', '0.6');
    setVar('--blur-level', '0.3');
    setVar('--shadow-level', '0.3');
    setVar('--anim-speed-factor', '0.6');
    setVar('--transition-speed', '0.6');
  } else if (mode === 'ultra') {
    setVar('--perf-blur', '1');
    setVar('--perf-shadow', '1');
    setVar('--perf-anim', '1');
    setVar('--blur-level', '1');
    setVar('--shadow-level', '1');
    setVar('--anim-speed-factor', '1');
    setVar('--transition-speed', '1');
  } else {
    setVar('--perf-blur', '0.6');
    setVar('--perf-shadow', '0.6');
    setVar('--perf-anim', '0.8');
    setVar('--blur-level', '0.6');
    setVar('--shadow-level', '0.6');
    setVar('--anim-speed-factor', '0.8');
    setVar('--transition-speed', '0.8');
  }
}

// Apply animation speed factor (0–200 %)
export function applyAnimationSpeed(factor: number) {
  // factor: 0=0%, 100=100% (normal), 200=200% (2× speed)
  // CSS animation-duration multiplier: lower = faster
  // 100% → duration multiplier 1.0; 200% → 0.5; 50% → 2.0; 0% → 10.0
  const multiplier = factor > 0 ? (100 / factor) : 10;
  setVar('--anim-speed-factor', String(multiplier));
  setVar('--transition-speed', String(multiplier));
}

// Apply blur level (0–100 %)
export function applyBlurLevel(level: number) {
  const normalized = level / 100;
  setVar('--blur-level', String(normalized));
  // Also update backdrop-blur intensity for glass elements
  const blurPx = Math.round(normalized * 24); // 0–24px
  setVar('--glass-blur-px', `${blurPx}px`);
}

// Apply shadow level (0–100 %)
export function applyShadowLevel(level: number) {
  const normalized = level / 100;
  setVar('--shadow-level', String(normalized));
  const shadowOpacity = normalized * 0.5;
  setVar('--shadow-opacity', String(shadowOpacity));
}

// Apply transition speed (0–200 %)
export function applyTransitionSpeed(factor: number) {
  const multiplier = factor > 0 ? (100 / factor) : 10;
  setVar('--transition-speed', String(multiplier));
}

// Apply FPS limit target (30/60/90/120) — we cannot change hardware refresh rate,
// but we can communicate the target to the user and optionally throttle RAF
export function applyFPSLimit(fps: number) {
  setVar('--target-fps', String(fps));
  // Throttle animations based on target FPS vs device refresh rate
  const device = detectDevice();
  if (fps <= 30) {
    // Reduce animation quality significantly
    setVar('--anim-quality', '0.25');
  } else if (fps <= 60) {
    setVar('--anim-quality', '0.6');
  } else {
    setVar('--anim-quality', '1');
  }
  // Store so SettingsPage can read it
  if (_deviceProfile) _deviceProfile.targetFPS = fps;
}

// Apply glass blur (glassBlur: 0–100 from settings)
export function applyGlassBlur(value: number) {
  const px = Math.round((value / 100) * 40); // 0–40px
  setVar('--glass-blur', `${px}px`);
}

// Apply all settings at once (called on boot + after settings load)
export function applyAllSettings(settings: {
  performanceMode?: PerfMode;
  animationSpeedFactor?: number;
  blurLevel?: number;
  shadowLevel?: number;
  transitionSpeed?: number;
  fpsLimit?: number;
  glassBlur?: number;
  cornerRadius?: number;
  shadowDepth?: number;
  reducedMotion?: boolean;
}) {
  if (settings.performanceMode) applyPerformanceMode(settings.performanceMode);
  if (settings.animationSpeedFactor !== undefined) applyAnimationSpeed(settings.animationSpeedFactor);
  if (settings.blurLevel !== undefined) applyBlurLevel(settings.blurLevel);
  if (settings.shadowLevel !== undefined) applyShadowLevel(settings.shadowLevel);
  if (settings.transitionSpeed !== undefined) applyTransitionSpeed(settings.transitionSpeed);
  if (settings.fpsLimit !== undefined) applyFPSLimit(settings.fpsLimit);
  if (settings.glassBlur !== undefined) applyGlassBlur(settings.glassBlur);
  if (settings.cornerRadius !== undefined) setVar('--corner-radius', `${settings.cornerRadius}px`);
  if (settings.shadowDepth !== undefined) applyShadowLevel(settings.shadowDepth);
  if (settings.reducedMotion !== undefined) {
    setVar('--reduced-motion', settings.reducedMotion ? '1' : '0');
    if (settings.reducedMotion) {
      R()?.style.setProperty('--anim-speed-factor', '0.01');
    }
  }
}
