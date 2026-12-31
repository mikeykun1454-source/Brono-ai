import { SoundProfile } from '../types/borno';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => undefined);
  return audioCtx;
}

export function playKeySound(
  enabled: boolean,
  profile: SoundProfile,
  keyType: 'char' | 'space' | 'backspace' | 'enter'
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const pitchBase: Record<SoundProfile, number> = {
    soft: 340,
    mechanical: 520,
    bubble: 640,
    classic: 420,
  };
  const base = pitchBase[profile];
  const freq =
    keyType === 'space' ? base * 0.68 :
    keyType === 'backspace' ? base * 0.78 :
    keyType === 'enter' ? base * 1.15 : base;

  osc.type = profile === 'mechanical' ? 'triangle' : profile === 'bubble' ? 'sine' : 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(90, freq * 0.42), now + (profile === 'mechanical' ? 0.032 : 0.045));

  const volume = profile === 'soft' ? 0.035 : profile === 'mechanical' ? 0.06 : 0.045;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

export function triggerHaptic(enabled: boolean, durationMs: number, isSpecial = false): void {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    const ms = Math.min(48, Math.max(4, durationMs + (isSpecial ? 5 : 0)));
    navigator.vibrate(ms);
  } catch {
    // Ignore unsupported devices
  }
}
