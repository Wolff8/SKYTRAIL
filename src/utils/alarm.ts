/**
 * Web Audio API dual-tone Slovenian ReCO / pager intervention alert chime.
 * Generates crisp synthesized audio with zero external asset dependencies.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playInterventionAlarm(urgent = false): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    const now = ctx.currentTime;
    const sequence = urgent
      ? [
          { freq: 880, start: 0.0, dur: 0.16 },
          { freq: 1175, start: 0.18, dur: 0.16 },
          { freq: 880, start: 0.42, dur: 0.16 },
          { freq: 1397, start: 0.60, dur: 0.28 },
          { freq: 880, start: 0.98, dur: 0.16 },
          { freq: 1397, start: 1.16, dur: 0.32 },
        ]
      : [
          { freq: 880, start: 0.0, dur: 0.16 },
          { freq: 1175, start: 0.18, dur: 0.22 },
          { freq: 1397, start: 0.46, dur: 0.28 },
        ];

    for (const note of sequence) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }
    return true;
  } catch {
    return false;
  }
}

export function unlockAudioForAlarms(): void {
  getAudioContext();
}
