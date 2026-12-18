type ChimeNote = {
  freq: number;
  at: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
};

function clampVolume(volume: number): number {
  return Math.min(1, Math.max(0, volume));
}

export function playNotes(notes: ChimeNote[], volume: number): void {
  if (notes.length === 0 || volume <= 0 || !('AudioContext' in window)) return;
  const ctx = new AudioContext();
  void ctx.resume();
  const master = ctx.createGain();
  master.gain.value = clampVolume(volume);
  master.connect(ctx.destination);
  const now = ctx.currentTime;
  let end = 0;
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = note.type ?? 'sine';
    osc.frequency.value = note.freq;
    const start = now + note.at;
    const peak = Math.max(0.0002, note.gain ?? 0.08);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + note.dur + 0.02);
    end = Math.max(end, note.at + note.dur);
  }
  window.setTimeout(() => void ctx.close().catch(() => undefined), (end + 0.35) * 1000);
}

export function playChime(volume: number): void {
  playNotes(
    [
      { freq: 523.25, at: 0, dur: 1.05, type: 'sine', gain: 0.09 },
      { freq: 659.25, at: 0.12, dur: 1, type: 'triangle', gain: 0.07 },
      { freq: 783.99, at: 0.24, dur: 0.95, type: 'sine', gain: 0.07 },
      { freq: 1046.5, at: 0.36, dur: 1.15, type: 'sine', gain: 0.055 },
    ],
    volume,
  );
}

export function playThud(volume: number): void {
  playNotes(
    [
      { freq: 146, at: 0, dur: 0.16, type: 'sine', gain: 0.16 },
      { freq: 92, at: 0.04, dur: 0.2, type: 'triangle', gain: 0.1 },
    ],
    volume,
  );
}

const VOICE_RANK = [/daniel/i, /google uk english male/i, /microsoft george/i, /microsoft ryan/i, /microsoft david/i, /alex/i, /fred/i, /rishi/i, /male/i];

export function pickSantaVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((voice) => /^en([-_]|$)/i.test(voice.lang));
  for (const pattern of VOICE_RANK) {
    const match = english.find((voice) => pattern.test(voice.name));
    if (match) return match;
  }
  return english[0] ?? voices[0] ?? null;
}
