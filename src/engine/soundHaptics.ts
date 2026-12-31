import { SoundProfile } from '../types/keynova';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyFeedback(options: {
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  soundVolume: number;
  vibrationEnabled: boolean;
  vibrationStrength: number;
  isSpecial?: boolean;
}) {
  if (options.vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(options.isSpecial ? Math.min(options.vibrationStrength + 6, 45) : options.vibrationStrength);
    } catch {
      // Haptics unavailable on this device
    }
  }

  if (!options.soundEnabled || options.soundProfile === 'muted' || options.soundVolume <= 0) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const vol = (options.soundVolume / 100) * 0.14;

    if (options.soundProfile === 'mechanical') {
      osc.type = 'triangle';
      const baseFreq = options.isSpecial ? 240 : 380;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.032);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    } else if (options.soundProfile === 'glass') {
      osc.type = 'sine';
      const baseFreq = options.isSpecial ? 560 : 780;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.025);
      gain.gain.setValueAtTime(vol * 0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    } else {
      // soft
      osc.type = 'sine';
      const baseFreq = options.isSpecial ? 190 : 260;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.028);
      gain.gain.setValueAtTime(vol * 0.85, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  } catch {
    // Audio playback blocked or unsupported
  }
}
