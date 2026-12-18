import { useEffect, useMemo, useRef, useState } from 'react';
import { splitSentences } from '../lib/logic';
import { pickSantaVoice, playChime } from '../lib/speech';
import { Icon } from './Icons';

type PlayerStatus = 'idle' | 'playing' | 'paused';

type AudioPlayerProps = {
  text: string;
  sound: boolean;
  volume: number;
  onVolume: (volume: number) => void;
};

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safe / 60);
  const remain = safe % 60;
  return `${minutes}:${remain.toString().padStart(2, '0')}`;
}

export function AudioPlayer({ text, sound, volume, onVolume }: AudioPlayerProps) {
  const sentences = useMemo(() => splitSentences(text), [text]);
  const [index, setIndex] = useState(0);
  const [intra, setIntra] = useState(0);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [done, setDone] = useState(false);
  const [supported, setSupported] = useState(true);
  const [trackedText, setTrackedText] = useState(text);
  const generation = useRef(0);
  const timers = useRef<number[]>([]);
  const volumeRef = useRef(volume);
  const soundRef = useRef(sound);
  const statusRef = useRef(status);
  volumeRef.current = volume;
  soundRef.current = sound;
  statusRef.current = status;

  if (text !== trackedText) {
    setTrackedText(text);
    setIndex(0);
    setIntra(0);
    setStatus('idle');
    setDone(false);
  }

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => {
    setSupported('speechSynthesis' in window);
  }, []);

  useEffect(() => {
    return () => {
      generation.current += 1;
      clearTimers();
      window.speechSynthesis?.cancel();
    };
  }, [text]);

  useEffect(() => {
    if (status !== 'playing') return;
    const sentence = sentences[index] ?? '';
    const words = Math.max(1, sentence.split(/\s+/).filter(Boolean).length);
    const duration = (words / 2.05) * 1000;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      setIntra(Math.min(0.98, (now - started) / duration));
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [status, index, sentences]);

  const totalChars = Math.max(1, sentences.reduce((sum, sentence) => sum + sentence.length, 0));
  const spoken =
    sentences.slice(0, index).reduce((sum, sentence) => sum + sentence.length, 0) + intra * (sentences[index]?.length ?? 0);
  const progress = done ? 1 : Math.min(1, spoken / totalChars);
  const words = text.split(/\s+/).filter(Boolean).length;
  const totalSeconds = Math.max(1, Math.round((words / 128) * 60));
  const currentSeconds = Math.min(totalSeconds, Math.round(progress * totalSeconds));

  const speakAt = (nextIndex: number) => {
    if (!('speechSynthesis' in window)) return;
    const sentence = sentences[nextIndex];
    if (!sentence) {
      setStatus('idle');
      setDone(true);
      setIntra(1);
      return;
    }
    const token = ++generation.current;
    clearTimers();
    window.speechSynthesis.cancel();
    setIndex(nextIndex);
    setIntra(0);
    setDone(false);
    setStatus('playing');
    const timer = window.setTimeout(() => {
      if (generation.current !== token) return;
      const utterance = new SpeechSynthesisUtterance(sentence);
      const voice = pickSantaVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = 0.92;
      utterance.pitch = 0.78;
      utterance.volume = Math.min(1, Math.max(0, volumeRef.current));
      utterance.onend = () => {
        if (generation.current !== token) return;
        if (nextIndex + 1 < sentences.length) speakAt(nextIndex + 1);
        else {
          setStatus('idle');
          setDone(true);
          setIntra(1);
        }
      };
      utterance.onerror = (event) => {
        if (generation.current !== token) return;
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setStatus('idle');
      };
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    }, 70);
    timers.current.push(timer);
  };

  const pause = () => {
    generation.current += 1;
    clearTimers();
    window.speechSynthesis?.cancel();
    setStatus('paused');
  };

  const toggle = () => {
    if (!supported || sentences.length === 0) return;
    if (status === 'playing') {
      pause();
      return;
    }
    const start = done ? 0 : index;
    const fromTop = start === 0 && (done || intra < 0.05);
    if (fromTop && soundRef.current && volumeRef.current > 0) {
      playChime(volumeRef.current);
      setIndex(0);
      setIntra(0);
      setDone(false);
      setStatus('playing');
      const timer = window.setTimeout(() => speakAt(0), 680);
      timers.current.push(timer);
      return;
    }
    speakAt(start);
  };

  const rewind = () => {
    const target = intra > 0.2 ? index : Math.max(0, index - 1);
    if (statusRef.current === 'playing') speakAt(target);
    else {
      setDone(false);
      setIndex(target);
      setIntra(0);
      setStatus('paused');
    }
  };

  const forward = () => {
    if (index >= sentences.length - 1) {
      pause();
      setDone(true);
      setStatus('idle');
      setIntra(1);
      return;
    }
    const target = index + 1;
    if (statusRef.current === 'playing') speakAt(target);
    else {
      setDone(false);
      setIndex(target);
      setIntra(0);
      setStatus('paused');
    }
  };

  const seek = (ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    let cursor = 0;
    let next = 0;
    const target = clamped * totalChars;
    for (let i = 0; i < sentences.length; i += 1) {
      cursor += sentences[i].length;
      if (cursor >= target) {
        next = i;
        break;
      }
    }
    if (statusRef.current === 'playing') {
      speakAt(next);
      return;
    }
    generation.current += 1;
    clearTimers();
    window.speechSynthesis?.cancel();
    setIndex(next);
    setIntra(0);
    setDone(clamped > 0.98);
    setStatus(clamped > 0.98 ? 'idle' : 'paused');
  };

  const caption = status === 'playing' ? 'Santa is reading this aloud' : status === 'paused' ? 'Paused' : 'Press play to hear Santa';

  return (
    <div className="player">
      {supported ? (
        <div className="transport">
          <button type="button" className="icon-btn" aria-label="Rewind" onClick={rewind}>
            <Icon name="rewind" />
          </button>
          <button
            type="button"
            className="icon-btn play"
            aria-label={status === 'playing' ? 'Pause Santa' : 'Play Santa'}
            aria-pressed={status === 'playing'}
            onClick={toggle}
          >
            <Icon name={status === 'playing' ? 'pause' : 'play'} />
          </button>
          <button type="button" className="icon-btn" aria-label="Fast forward" onClick={forward}>
            <Icon name="forward" />
          </button>
        </div>
      ) : (
        <p className="player-fallback">This browser can show the letter, but it cannot read it aloud.</p>
      )}
      <div className="player-mid">
        <input
          className="seek"
          type="range"
          min={0}
          max={1000}
          value={Math.round(progress * 1000)}
          aria-label="Santa message progress"
          onChange={(event) => seek(Number(event.target.value) / 1000)}
        />
        <div className="player-meta">
          <span>{caption}</span>
          <span className="time">
            {formatTime(currentSeconds)} / {formatTime(totalSeconds)}
          </span>
        </div>
      </div>
      <label className="volume">
        <Icon name="volume" />
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(volume * 100)}
          aria-label="Santa's volume"
          onChange={(event) => onVolume(Number(event.target.value) / 100)}
        />
      </label>
    </div>
  );
}
