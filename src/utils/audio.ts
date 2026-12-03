// Tổng hợp âm thanh trò chơi bằng Web Audio API (0ms độ trễ, không cần file MP3)
// + Phát âm tiếng Anh giọng thật bằng Web Speech API

let audioCtx: AudioContext | null = null;
let soundOn = true;

export function setSoundEnabled(enabled: boolean) {
  soundOn = enabled;
}

function getCtx(): AudioContext | null {
  if (!soundOn || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function tone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine', vol = 0.14) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap() {
  tone(520, 0, 0.055, 'triangle', 0.08);
}

export function playCorrect(combo = 1) {
  const shift = Math.min(combo - 1, 6) * 45;
  tone(587 + shift, 0, 0.14, 'sine', 0.15);
  tone(880 + shift, 0.08, 0.22, 'sine', 0.16);
}

export function playMatch(combo = 1) {
  const shift = Math.min(combo - 1, 8) * 55;
  tone(660 + shift, 0, 0.11, 'triangle', 0.14);
  tone(990 + shift, 0.055, 0.14, 'sine', 0.12);
}

export function playWrong() {
  tone(260, 0, 0.14, 'sawtooth', 0.08);
  tone(195, 0.1, 0.22, 'sawtooth', 0.08);
}

export function playComplete() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    tone(n, idx * 0.09, idx === notes.length - 1 ? 0.42 : 0.18, 'triangle', 0.15);
  });
}

export function playGem() {
  tone(987.77, 0, 0.1, 'sine', 0.13);
  tone(1318.51, 0.07, 0.18, 'sine', 0.13);
}

// ==================== PHÁT ÂM TIẾNG ANH GIỌNG THẬT ====================

let cachedVoice: SpeechSynthesisVoice | null = null;
let currentAccent: 'en-US' | 'en-GB' | 'en-AU' = 'en-US';

export function setVoiceAccent(accent: 'en-US' | 'en-GB' | 'en-AU') {
  currentAccent = accent;
  cachedVoice = null;
  pickEnglishVoice();
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedVoice;

  const preferred = [
    (v: SpeechSynthesisVoice) => v.lang === currentAccent && /Samantha|Google|Aria|Jenny|Daniel|Karen|Natural/i.test(v.name),
    (v: SpeechSynthesisVoice) => v.lang === currentAccent,
    (v: SpeechSynthesisVoice) => v.lang.startsWith(currentAccent.slice(0, 5)),
    (v: SpeechSynthesisVoice) => v.lang === 'en-US',
    (v: SpeechSynthesisVoice) => v.lang.startsWith('en'),
  ];

  for (const check of preferred) {
    const found = voices.find(check);
    if (found) {
      cachedVoice = found;
      return found;
    }
  }
  return null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    pickEnglishVoice();
  };
}

let activeAudioEl: HTMLAudioElement | null = null;
let offlineAudioAccents = new Set<string>();

if (typeof window !== 'undefined') {
  fetch('./audio/manifest.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data: { available?: boolean; accents?: string[] } | null) => {
      if (data?.available && Array.isArray(data.accents)) {
        offlineAudioAccents = new Set(data.accents.map((a) => a.toLowerCase()));
      }
    })
    .catch(() => {
      // Không có gói MP3 offline -> dùng giọng đọc Web Speech API
    });
}

function slugAudioKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

/** Ưu tiên phát file MP3 offline chất lượng cao (khi đã đóng gói kho âm thanh vào APK/IPA), tự động fallback sang Web Speech API */
export function speakEnglish(text: string, slow = false) {
  if (typeof window === 'undefined') return;
  const accentFolder = currentAccent.toLowerCase();
  if (offlineAudioAccents.has(accentFolder)) {
    try {
      if (activeAudioEl) {
        activeAudioEl.pause();
        activeAudioEl = null;
      }
      const offlinePath = `./audio/${accentFolder}/${slugAudioKey(text)}.mp3`;
      const audio = new Audio(offlinePath);
      audio.playbackRate = slow ? 0.72 : 1.0;
      activeAudioEl = audio;
      audio.play().catch(() => {
        speakViaWebSpeech(text, slow);
      });
      return;
    } catch {
      // fallback below
    }
  }
  speakViaWebSpeech(text, slow);
}

function speakViaWebSpeech(text: string, slow = false) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = currentAccent;
    utter.rate = slow ? 0.65 : 0.94;
    utter.pitch = 1.02;
    const voice = pickEnglishVoice();
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Bỏ qua nếu trình duyệt hạn chế
  }
}

// ==================== KIỂM TRA PHÁT ÂM BẰNG MICRO ====================

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function listenEnglishOnce(
  onResult: (transcript: string) => void,
  onError: (msg: string) => void,
  onEnd: () => void
): (() => void) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, new () => SpeechRecLike>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    onError('Trình duyệt chưa hỗ trợ thu âm giọng nói.');
    onEnd();
    return null;
  }
  try {
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (e) => {
      const first = e.results?.[0]?.[0]?.transcript || '';
      onResult(first);
    };
    rec.onerror = () => onError('Chưa nghe rõ, hãy thử nói lại nhé.');
    rec.onend = onEnd;
    rec.start();
    return () => {
      try { rec.stop(); } catch { /* ignore */ }
    };
  } catch {
    onError('Không mở được micro.');
    onEnd();
    return null;
  }
}
