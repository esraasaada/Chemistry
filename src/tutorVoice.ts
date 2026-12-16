import { useEffect, useRef, useState } from 'react';
import { getAudioClipText, getAudioClipUrl } from './audioManifest';
import type { Lang } from './tutorScience';

interface Recognition {
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
const browser: (Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
}) | undefined = typeof window !== 'undefined' ? window : undefined;

export type VoiceAvailability = 'ready' | 'no-arabic' | 'no-english' | 'unsupported';
export type SpeechStatus = 'idle' | 'loading' | 'listening' | 'speaking' | 'paused';
export type AudioSource = 'mp3' | 'speech-fallback' | 'server-tts' | null;

const FORMULA_MAP: [RegExp, string][] = [
  [/\bC[ₐa]V[ₐa]\s*=\s*C[ᵦb]V[ᵦb]\b/g, 'تركيز الحمض ضرب حجمه يساوي تركيز القاعدة ضرب حجمها'],
  [/[−-]?\s*log(?:₁₀|10)\s*\(\s*10(?:⁻⁴|-4)\s*\)/gi, 'سالب لوغاريتم عشرة أس سالب أربعة'],
  [/[−-]?\s*log(?:₁₀|10)/gi, 'سالب لوغاريتم'],
  [/\b10(?:⁻¹⁴|-14)\b/g, 'عشرة أس سالب أربعة عشر'],
  [/\b10(?:⁻⁹|-9)\b/g, 'عشرة أس سالب تسعة'],
  [/\b10(?:⁻⁴|-4)\b/g, 'عشرة أس سالب أربعة'],
  [/\b10(?:³|\^3)\b/g, 'عشرة أس ثلاثة'],
  [/\bK[ᵥw]\b/g, 'ثابت تأين الماء'],
  [/(?<![A-Za-z0-9])2\s*H(?:₂|2)O(?![A-Za-z0-9₀-₉⁺⁻])/g, 'جزيئين من الماء'],
  [/(?<![A-Za-z0-9])CH(?:₃|3)COOH(?![A-Za-z0-9₀-₉⁺⁻])/g, 'حمض الأسيتيك'],
  [/(?<![A-Za-z0-9])NaHCO(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'بيكربونات الصوديوم'],
  [/(?<![A-Za-z0-9])H(?:₂|2)SO(?:₄|4)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'حمض الكبريتيك'],
  [/(?<![A-Za-z0-9])H(?:₂|2)CO(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'حمض الكربونيك'],
  [/(?<![A-Za-z0-9])HNO(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'حمض النتريك'],
  [/(?<![A-Za-z0-9])NaNO(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'نترات الصوديوم'],
  [/(?<![A-Za-z0-9])KNO(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'نترات البوتاسيوم'],
  [/(?<![A-Za-z0-9])H(?:₃|3)O(?:⁺|\+)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون الهيدرونيوم'],
  [/(?<![A-Za-z0-9])NH(?:₄|4)(?:⁺|\+)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون الأمونيوم'],
  [/(?<![A-Za-z0-9])NO(?:₃|3)(?:⁻|-)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون النترات'],
  [/(?<![A-Za-z0-9])NH(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'الأمونيا'],
  [/(?<![A-Za-z0-9])BF(?:₃|3)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'ثلاثي فلوريد البورون'],
  [/(?<![A-Za-z0-9])CO(?:₂|2)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'ثاني أكسيد الكربون'],
  [/(?<![A-Za-z0-9])H(?:₂|2)O(?![A-Za-z0-9₀-₉⁺⁻])/g, 'الماء'],
  [/(?<![A-Za-z0-9])NaOH(?![A-Za-z0-9₀-₉⁺⁻])/g, 'هيدروكسيد الصوديوم'],
  [/(?<![A-Za-z0-9])KOH(?![A-Za-z0-9₀-₉⁺⁻])/g, 'هيدروكسيد البوتاسيوم'],
  [/(?<![A-Za-z0-9])NaCl(?![A-Za-z0-9₀-₉⁺⁻])/g, 'كلوريد الصوديوم'],
  [/(?<![A-Za-z0-9])KCl(?![A-Za-z0-9₀-₉⁺⁻])/g, 'كلوريد البوتاسيوم'],
  [/(?<![A-Za-z0-9])HCl(?![A-Za-z0-9₀-₉⁺⁻])/g, 'حمض الهيدروكلوريك'],
  [/(?<![A-Za-z0-9])OH(?:⁻|-)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون الهيدروكسيد'],
  [/(?<![A-Za-z0-9])Cl(?:⁻|-)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون الكلوريد'],
  [/(?<![A-Za-z0-9])Na(?:⁺|\+)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون الصوديوم'],
  [/(?<![A-Za-z0-9])K(?:⁺|\+)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون البوتاسيوم'],
  [/(?<![A-Za-z0-9])H(?:⁺|\+)(?![A-Za-z0-9₀-₉⁺⁻])/g, 'أيون الهيدروجين'],
  [/(?<![A-Za-z0-9])pOH(?![A-Za-z0-9])/g, 'الرقم الهيدروكسيلي'],
  [/(?<![A-Za-z0-9])pH(?![A-Za-z0-9])/g, 'الرقم الهيدروجيني'],
];

export function prepareArabicSpeech(raw: string): string {
  const isEquation = /[→⇌]/.test(raw);
  let text = raw
    .replace(/[✓✗]/g, ' ')
    .replace(/[•·]/g, '، ')
    .replace(/([\u0600-\u06FF])([A-Za-z])/g, '$1 $2')
    .replace(/([A-Za-z0-9₀-₉⁺⁻])([\u0600-\u06FF])/g, '$1 $2')
    .replace(/(\d+)\s*°\s*(?:م|C)(?![A-Za-z\u0600-\u06FF])/gi, '$1 درجة مئوية')
    .replace(/°\s*(?:م|C)/gi, ' درجة مئوية')
    .replace(/مول\s*\/\s*لتر/g, 'مول لكل لتر')
    .replace(/(\d+(?:[.,٫]\d+)?)\s*مل(?![\u0600-\u06FF])/g, '$1 ملليلتر');

  for (const [pattern, replacement] of FORMULA_MAP) {
    text = text.replace(pattern, replacement);
  }

  text = text
    .replace(/→/g, ' يُنتج ')
    .replace(/⇌/g, ' يتزن مع ')
    .replace(/≈/g, ' يساوي تقريباً ')
    .replace(/=/g, ' يساوي ')
    .replace(/×/g, ' ضرب ')
    .replace(/÷/g, ' قسمة ')
    .replace(/−/g, ' ناقص ')
    .replace(/\+/g, isEquation ? ' مع ' : ' زائد ')
    .replace(/(\S)–(\S)/g, '$1 و$2');

  text = text
    .replace(/حمض\s+حمض\s+الهيدروكلوريك/g, 'حمض الهيدروكلوريك')
    .replace(/حمض\s+النتريك\s+حمض\s+النتريك/g, 'حمض النتريك')
    .replace(/هيدروكسيد\s+الصوديوم\s+هيدروكسيد\s+الصوديوم/g, 'هيدروكسيد الصوديوم')
    .replace(/هيدروكسيد\s+البوتاسيوم\s+هيدروكسيد\s+البوتاسيوم/g, 'هيدروكسيد البوتاسيوم')
    .replace(/الأمونيا\s+الأمونيا/g, 'الأمونيا')
    .replace(/الرقم\s+الهيدروجيني\s+الرقم\s+الهيدروجيني/g, 'الرقم الهيدروجيني')
    .replace(/الرقم\s+الهيدروكسيلي\s+الرقم\s+الهيدروكسيلي/g, 'الرقم الهيدروكسيلي')
    .replace(/أيونات\s+أيون\s+/g, 'أيونات ')
    .replace(/أيون\s+أيون\s+/g, 'أيون ')
    .replace(/(^|\s)و\s+(?=[\u0600-\u06FF])/g, '$1و')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

export function splitSpeechChunks(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const pieces = cleaned
    .split(/(?<=[.!?؟؛\n])\s+/)
    .flatMap(sentence => {
      if (sentence.length <= 140) return [sentence];
      return sentence.split(/(?<=[،,])\s+/);
    })
    .map(part => part.trim())
    .filter(Boolean);
  return pieces.length ? pieces : [cleaned];
}

function isArabicVoice(v: SpeechSynthesisVoice): boolean {
  const lang = (v.lang || '').toLowerCase().replace(/_/g, '-');
  return lang === 'ar' || lang.startsWith('ar-') || /arabic|العربية|عربي/i.test(v.name || '');
}

export function getArabicVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const arabic = voices.filter(isArabicVoice);
  const preferredLocales = ['ar-sa', 'ar-001', 'ar-xa', 'ar', 'ar-ae', 'ar-eg', 'ar-jo'];
  return [...arabic].sort((a, b) => {
    const la = (a.lang || '').toLowerCase().replace(/_/g, '-');
    const lb = (b.lang || '').toLowerCase().replace(/_/g, '-');
    const ia = preferredLocales.indexOf(la);
    const ib = preferredLocales.indexOf(lb);
    const ra = ia === -1 ? 99 : ia;
    const rb = ib === -1 ? 99 : ib;
    if (ra !== rb) return ra - rb;
    return Number(b.localService) - Number(a.localService);
  });
}

export function pickArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return getArabicVoices(voices)[0];
}

export function prepareEnglishSpeech(raw: string): string {
  return raw
    .replace(/[✓✗•·]/g, ' ')
    .replace(/→/g, ' yields ')
    .replace(/⇌/g, ' is in equilibrium with ')
    .replace(/≈/g, ' approximately equals ')
    .replace(/H₃O⁺|H3O\+/g, 'hydronium ion')
    .replace(/OH⁻|OH-/g, 'hydroxide ion')
    .replace(/NH₄⁺|NH4\+/g, 'ammonium ion')
    .replace(/H₂O|H2O/g, 'water')
    .replace(/(\d+)\s*°\s*(?:C|م)/gi, '$1 degrees Celsius')
    .replace(/mol\/L/gi, 'moles per liter')
    .replace(/\bmL\b/g, 'milliliters')
    .replace(/\s+/g, ' ')
    .trim();
}

function isEnglishVoice(v: SpeechSynthesisVoice): boolean {
  const lang = (v.lang || '').toLowerCase().replace(/_/g, '-');
  return lang === 'en' || lang.startsWith('en-');
}

export function getEnglishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const english = voices.filter(isEnglishVoice);
  const preferredLocales = ['en-us', 'en-gb', 'en-au', 'en-ca', 'en'];
  return [...english].sort((a, b) => {
    const la = (a.lang || '').toLowerCase().replace(/_/g, '-');
    const lb = (b.lang || '').toLowerCase().replace(/_/g, '-');
    const ia = preferredLocales.indexOf(la);
    const ib = preferredLocales.indexOf(lb);
    const ra = ia === -1 ? 99 : ia;
    const rb = ib === -1 ? 99 : ib;
    if (ra !== rb) return ra - rb;
    return Number(b.localService) - Number(a.localService);
  });
}

export function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return getEnglishVoices(voices)[0];
}

export const NO_ARABIC_VOICE_MESSAGE =
  'لا يتوفر صوت عربي للقراءة على هذا الجهاز أو المتصفح حالياً. يمكنك قراءة النص الظاهر أمامك بشكل طبيعي.';

export const NO_ENGLISH_VOICE_MESSAGE =
  'No English speech synthesis voice is available in this browser right now. The full English script is shown on screen.';

export const NO_SYNTHESIS_MESSAGE =
  'المتصفح الحالي لا يدعم ميزة القراءة الصوتية. النص الكامل متاح أمامك للقراءة.';

const PLAYBACK_FAILED_MESSAGE_AR =
  'تعذّر إخراج الصوت من المتصفح حالياً (ملف MP3 غير مرفق بعد ولم يتمكن المتصفح من تشغيل النطق). النص الكامل متاح أمامك للقراءة.';
const PLAYBACK_FAILED_MESSAGE_EN =
  'Audio playback is currently unavailable in this browser (the English MP3 is not attached yet and browser speech could not start). The full text remains visible to read.';

export const SERVER_TTS_ENDPOINT =
  (typeof import.meta !== 'undefined' && (import.meta.env?.VITE_TTS_ENDPOINT as string | undefined)) || '';

interface SharedSpeechState {
  status: 'idle' | 'loading' | 'speaking' | 'paused';
  activeId: string | null;
  source: AudioSource;
  failed: boolean;
  voiceStatus: VoiceAvailability;
  voiceNotice: string;
}

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
const hasSynthesis = Boolean(synth && typeof window !== 'undefined' && window.SpeechSynthesisUtterance);
const isChromium = typeof navigator !== 'undefined' && /Chrome|Chromium|Edg/i.test(navigator.userAgent);

let speechGeneration = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let pendingSpeakTimer: number | undefined;
let startWatchdogTimer: number | undefined;
let pausedNextCallback: (() => void) | null = null;
let currentHighlight: ((index: number) => void) | undefined;
let lastAction:
  | { kind: 'clip'; clipId: string; lang: Lang; rate: number; id?: string; url?: string; playbackRate?: number; strictMp3?: boolean; fallbackText?: string; done?: () => void }
  | { kind: 'text'; parts: string[]; lang: Lang; rate: number; id?: string; done?: () => void; highlight?: (index: number) => void }
  | null = null;
const listeners = new Set<() => void>();

function clearTimers() {
  if (pendingSpeakTimer !== undefined && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = undefined;
  }
  if (startWatchdogTimer !== undefined && typeof window !== 'undefined') {
    window.clearTimeout(startWatchdogTimer);
    startWatchdogTimer = undefined;
  }
}

function stopHtmlAudio() {
  if (activeAudioEl) {
    try {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.oncanplay = null;
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl.removeAttribute('src');
    } catch { /* ignore */ }
    activeAudioEl = null;
  }
  if (activeObjectUrl && typeof URL !== 'undefined') {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function detectVoiceStatus(lang: Lang): VoiceAvailability {
  if (!hasSynthesis || !synth) return 'unsupported';
  const voices = synth.getVoices();
  if (lang === 'ar' && voices.length > 0 && !pickArabicVoice(voices)) return 'no-arabic';
  if (lang === 'en' && voices.length > 0 && !pickEnglishVoice(voices)) return 'no-english';
  return 'ready';
}

let shared: SharedSpeechState = {
  status: 'idle',
  activeId: null,
  source: null,
  failed: false,
  voiceStatus: detectVoiceStatus('ar'),
  voiceNotice: '',
};

function emit() {
  listeners.forEach(fn => fn());
}

function setShared(patch: Partial<SharedSpeechState>) {
  shared = { ...shared, ...patch };
  emit();
}

function refreshVoices(lang: Lang = 'ar') {
  if (!hasSynthesis || !synth) {
    setShared({ voiceStatus: 'unsupported' });
    return;
  }
  const voices = synth.getVoices();
  if (lang === 'ar' && voices.length > 0) {
    const arabic = pickArabicVoice(voices);
    if (!arabic) {
      setShared({
        voiceStatus: 'no-arabic',
        voiceNotice: shared.voiceNotice || NO_ARABIC_VOICE_MESSAGE,
      });
      return;
    }
  }
  if (lang === 'en' && voices.length > 0) {
    const english = pickEnglishVoice(voices);
    if (!english) {
      setShared({
        voiceStatus: 'no-english',
        voiceNotice: shared.voiceNotice || NO_ENGLISH_VOICE_MESSAGE,
      });
      return;
    }
  }
  setShared({
    voiceStatus: 'ready',
    voiceNotice:
      shared.voiceNotice === NO_ARABIC_VOICE_MESSAGE || shared.voiceNotice === NO_ENGLISH_VOICE_MESSAGE
        ? ''
        : shared.voiceNotice,
  });
}

if (synth && typeof synth.addEventListener === 'function') {
  synth.addEventListener('voiceschanged', () => {
    refreshVoices(lastAction?.lang || 'ar');
  });
}

function cancelSynthIfNeeded(): boolean {
  if (!synth) return false;
  try {
    const active = Boolean(synth.speaking || synth.pending || synth.paused);
    if (active) {
      if (synth.paused) synth.resume();
      synth.cancel();
    }
    return active;
  } catch {
    return false;
  }
}

export function stopAllSpeech() {
  speechGeneration++;
  clearTimers();
  pausedNextCallback = null;
  activeUtterance = null;
  stopHtmlAudio();
  currentHighlight?.(-1);
  currentHighlight = undefined;
  cancelSynthIfNeeded();
  if (shared.status !== 'idle' || shared.activeId !== null) {
    setShared({ status: 'idle', activeId: null, source: null });
  }
}

export function pauseOrResumeSpeech() {
  if (activeAudioEl) {
    if (shared.status === 'paused') {
      void activeAudioEl.play().then(
        () => setShared({ status: 'speaking' }),
        () => setShared({ status: 'idle', activeId: null, failed: true }),
      );
    } else if (shared.status === 'speaking') {
      activeAudioEl.pause();
      setShared({ status: 'paused' });
    }
    return;
  }
  if (!synth) return;
  if (shared.status === 'paused') {
    setShared({ status: 'speaking' });
    if (pausedNextCallback) {
      const fn = pausedNextCallback;
      pausedNextCallback = null;
      fn();
      return;
    }
    try {
      synth.resume();
    } catch { /* ignore */ }
  } else if (shared.status === 'speaking') {
    setShared({ status: 'paused' });
    try {
      synth.pause();
    } catch { /* ignore */ }
  }
}

function runSpeechSynthesis(
  parts: string[],
  lang: Lang,
  rate: number,
  done?: () => void,
  highlight?: (index: number) => void,
  id?: string,
  extraNotice?: string,
) {
  const cancelledPrevious = cancelSynthIfNeeded();
  const locale = lang === 'ar' ? 'ar' : 'en';

  if (!hasSynthesis || !synth) {
    setShared({
      status: 'idle',
      activeId: null,
      source: null,
      failed: true,
      voiceStatus: 'unsupported',
      voiceNotice:
        extraNotice ||
        (locale === 'ar' ? NO_SYNTHESIS_MESSAGE : 'Speech synthesis is not supported in this browser.'),
    });
    return;
  }

  const voices = synth.getVoices();
  if (locale === 'ar' && voices.length > 0 && !pickArabicVoice(voices)) {
    setShared({
      failed: true,
      voiceStatus: 'no-arabic',
      voiceNotice: extraNotice || NO_ARABIC_VOICE_MESSAGE,
      status: 'idle',
      activeId: null,
      source: null,
    });
    return;
  }

  if (locale === 'en' && voices.length > 0 && !pickEnglishVoice(voices)) {
    setShared({
      failed: true,
      voiceStatus: 'no-english',
      voiceNotice: extraNotice || NO_ENGLISH_VOICE_MESSAGE,
      status: 'idle',
      activeId: null,
      source: null,
    });
    return;
  }

  currentHighlight = highlight;
  setShared({
    failed: false,
    voiceNotice: extraNotice || '',
    voiceStatus: 'ready',
    source: 'speech-fallback',
  });

  const preparedQueue: { text: string; partIndex: number }[] = [];
  parts.forEach((rawPart, partIndex) => {
    const formatted = locale === 'ar' ? prepareArabicSpeech(rawPart) : prepareEnglishSpeech(rawPart);
    const chunks = splitSpeechChunks(formatted);
    chunks.forEach(chunk => preparedQueue.push({ text: chunk, partIndex }));
  });

  if (!preparedQueue.length) {
    setShared({ status: 'idle', activeId: null, source: null });
    done?.();
    return;
  }

  const token = speechGeneration;
  const clampedRate = Math.min(1.5, Math.max(0.6, rate || 0.9));

  function speakChunk(idx: number, voiceAttempt = 0) {
    if (token !== speechGeneration) return;
    if (idx >= preparedQueue.length) {
      activeUtterance = null;
      currentHighlight?.(-1);
      currentHighlight = undefined;
      setShared({ status: 'idle', activeId: null, source: null });
      done?.();
      return;
    }

    if (shared.status === 'paused') {
      pausedNextCallback = () => speakChunk(idx, voiceAttempt);
      return;
    }

    const item = preparedQueue[idx];
    const speech = new SpeechSynthesisUtterance(item.text);
    activeUtterance = speech;

    const currentVoices = synth!.getVoices();
    const candidates =
      locale === 'ar'
        ? getArabicVoices(currentVoices)
        : getEnglishVoices(currentVoices);

    if (locale === 'ar' && currentVoices.length > 0 && candidates.length === 0) {
      activeUtterance = null;
      currentHighlight?.(-1);
      currentHighlight = undefined;
      setShared({
        status: 'idle',
        activeId: null,
        source: null,
        failed: true,
        voiceStatus: 'no-arabic',
        voiceNotice: extraNotice || NO_ARABIC_VOICE_MESSAGE,
      });
      return;
    }

    const chosenVoice = voiceAttempt < candidates.length ? candidates[voiceAttempt] : undefined;
    if (chosenVoice) speech.voice = chosenVoice;
    speech.lang = chosenVoice?.lang || (locale === 'ar' ? 'ar-SA' : 'en-US');
    speech.rate = clampedRate;
    speech.volume = 1;
    speech.pitch = 1;

    let started = false;
    let settled = false;

    const clearWatchdog = () => {
      if (startWatchdogTimer !== undefined && typeof window !== 'undefined') {
        window.clearTimeout(startWatchdogTimer);
        startWatchdogTimer = undefined;
      }
    };

    const handleFailure = () => {
      if (settled || token !== speechGeneration) return;
      settled = true;
      clearWatchdog();
      if (voiceAttempt < candidates.length) {
        cancelSynthIfNeeded();
        if (isChromium && typeof window !== 'undefined') {
          pendingSpeakTimer = window.setTimeout(() => speakChunk(idx, voiceAttempt + 1), 60);
        } else {
          speakChunk(idx, voiceAttempt + 1);
        }
        return;
      }
      activeUtterance = null;
      currentHighlight?.(-1);
      currentHighlight = undefined;
      const latestVoices = synth!.getVoices();
      const missingArabic = locale === 'ar' && (latestVoices.length === 0 || !pickArabicVoice(latestVoices));
      const missingEnglish = locale === 'en' && (latestVoices.length === 0 || !pickEnglishVoice(latestVoices));
      setShared({
        status: 'idle',
        activeId: null,
        source: null,
        failed: true,
        voiceStatus: missingArabic ? 'no-arabic' : missingEnglish ? 'no-english' : 'ready',
        voiceNotice:
          extraNotice && missingArabic
            ? `${extraNotice} ${NO_ARABIC_VOICE_MESSAGE}`
            : missingArabic
              ? NO_ARABIC_VOICE_MESSAGE
              : extraNotice && missingEnglish
                ? `${extraNotice} ${NO_ENGLISH_VOICE_MESSAGE}`
                : missingEnglish
                  ? NO_ENGLISH_VOICE_MESSAGE
                  : locale === 'ar'
                    ? PLAYBACK_FAILED_MESSAGE_AR
                    : PLAYBACK_FAILED_MESSAGE_EN,
      });
    };

    speech.onstart = () => {
      if (token !== speechGeneration) return;
      started = true;
      clearWatchdog();
    };

    speech.onend = () => {
      if (settled || token !== speechGeneration) return;
      settled = true;
      clearWatchdog();
      if (shared.status === 'paused') {
        pausedNextCallback = () => speakChunk(idx + 1, voiceAttempt);
        return;
      }
      speakChunk(idx + 1, voiceAttempt);
    };

    speech.onerror = event => {
      if (settled || token !== speechGeneration) return;
      if (event.error === 'interrupted' || event.error === 'canceled') {
        settled = true;
        clearWatchdog();
        return;
      }
      handleFailure();
    };

    highlight?.(item.partIndex);
    setShared({ status: 'speaking', activeId: id ?? null, source: 'speech-fallback' });

    try {
      if (synth!.paused) synth!.resume();
    } catch { /* ignore */ }

    if (typeof window !== 'undefined') {
      clearWatchdog();
      startWatchdogTimer = window.setTimeout(() => {
        if (!started && !settled && token === speechGeneration && shared.status === 'speaking') {
          handleFailure();
        }
      }, 3000);
    }

    try {
      synth!.speak(speech);
    } catch {
      handleFailure();
    }
  }

  if (cancelledPrevious && isChromium && typeof window !== 'undefined') {
    setShared({ status: 'speaking', activeId: id ?? null, source: 'speech-fallback' });
    pendingSpeakTimer = window.setTimeout(() => speakChunk(0, 0), 70);
  } else {
    speakChunk(0, 0);
  }
}

export function playAudioClip(
  clipId: string,
  lang: Lang,
  rate: number,
  options?: { id?: string; url?: string; playbackRate?: number; strictMp3?: boolean; fallbackText?: string; done?: () => void },
) {
  speechGeneration++;
  clearTimers();
  pausedNextCallback = null;
  activeUtterance = null;
  stopHtmlAudio();
  currentHighlight?.(-1);
  currentHighlight = undefined;
  cancelSynthIfNeeded();

  const token = speechGeneration;
  const activeId = options?.id || clipId;
  const text = options?.fallbackText || getAudioClipText(clipId, lang);
  const url = options?.url || getAudioClipUrl(clipId, lang);
  const audioRate = options?.playbackRate ?? 1;
  const strictMp3 = Boolean(options?.strictMp3);
  lastAction = {
    kind: 'clip',
    clipId,
    lang,
    rate,
    id: activeId,
    url: options?.url,
    playbackRate: options?.playbackRate,
    strictMp3,
    fallbackText: text,
    done: options?.done,
  };

  const strictUnavailableNotice =
    lang === 'ar'
      ? 'التسجيل الصوتي غير متاح حاليًا.'
      : 'English recorded MP3 is not attached yet.';

  if (typeof Audio === 'undefined') {
    if (strictMp3) {
      setShared({
        status: 'idle',
        activeId: null,
        source: null,
        failed: true,
        voiceNotice: strictUnavailableNotice,
      });
      return;
    }
    runSpeechSynthesis(text ? [text] : [], lang, rate, options?.done, undefined, activeId);
    return;
  }

  let audio: HTMLAudioElement;
  try {
    audio = new Audio();
    audio.preload = 'auto';
    audio.playbackRate = Math.min(1.5, Math.max(0.6, audioRate || 1));
    activeAudioEl = audio;
  } catch {
    setShared({
      status: 'idle',
      activeId: null,
      source: null,
      failed: true,
      voiceNotice: strictMp3
        ? strictUnavailableNotice
        : lang === 'ar'
          ? PLAYBACK_FAILED_MESSAGE_AR
          : PLAYBACK_FAILED_MESSAGE_EN,
    });
    return;
  }

  setShared({
    status: 'loading',
    activeId,
    source: 'mp3',
    failed: false,
    voiceNotice: '',
  });

  let switchedToFallback = false;
  const fallback = (reasonNotice: string) => {
    if (switchedToFallback || token !== speechGeneration) return;
    switchedToFallback = true;
    stopHtmlAudio();
    if (strictMp3 || !text) {
      setShared({
        status: 'idle',
        activeId: null,
        source: null,
        failed: true,
        voiceNotice: strictMp3 ? strictUnavailableNotice : reasonNotice,
      });
      return;
    }
    try {
      runSpeechSynthesis([text], lang, rate, options?.done, undefined, activeId, reasonNotice);
    } catch {
      setShared({
        status: 'idle',
        activeId: null,
        source: null,
        failed: true,
        voiceNotice: reasonNotice,
      });
    }
  };

  audio.onended = () => {
    if (token !== speechGeneration) return;
    stopHtmlAudio();
    setShared({ status: 'idle', activeId: null, source: null });
    options?.done?.();
  };

  audio.onerror = () => {
    const notice = strictMp3
      ? strictUnavailableNotice
      : lang === 'ar'
        ? `ملف الصوت (${url}) غير مرفق بعد — يُستخدم النطق الاحتياطي للمتصفح.`
        : `Audio file (${url}) is not attached yet — using browser speech fallback.`;
    fallback(notice);
  };

  try {
    audio.src = url;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(
        () => {
          if (token !== speechGeneration || switchedToFallback) return;
          setShared({ status: 'speaking', activeId, source: 'mp3', failed: false, voiceNotice: '' });
        },
        () => {
          const notice = strictMp3
            ? strictUnavailableNotice
            : lang === 'ar'
              ? `تعذّر تشغيل ملف الصوت (${url}) — يُستخدم النطق الاحتياطي للمتصفح.`
              : `Could not play audio file (${url}) — using browser speech fallback.`;
          fallback(notice);
        },
      );
    }
  } catch {
    fallback(
      strictMp3
        ? strictUnavailableNotice
        : lang === 'ar'
          ? PLAYBACK_FAILED_MESSAGE_AR
          : PLAYBACK_FAILED_MESSAGE_EN,
    );
  }
}

export async function speakDynamicReply(
  parts: string[],
  lang: Lang,
  rate: number,
  done?: () => void,
  highlight?: (index: number) => void,
  id?: string,
) {
  speechGeneration++;
  clearTimers();
  pausedNextCallback = null;
  activeUtterance = null;
  stopHtmlAudio();
  currentHighlight?.(-1);
  currentHighlight = undefined;

  lastAction = { kind: 'text', parts, lang, rate, id, done, highlight };
  const token = speechGeneration;

  // Only call server TTS if a backend proxy endpoint is explicitly configured; never store API keys in frontend.
  if (SERVER_TTS_ENDPOINT && typeof fetch === 'function' && typeof Audio !== 'undefined') {
    try {
      setShared({ status: 'loading', activeId: id ?? null, source: 'server-tts', failed: false, voiceNotice: '' });
      const res = await fetch(SERVER_TTS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: parts.join(' '), lang, rate }),
      });
      if (token !== speechGeneration) return;
      if (res.ok) {
        const blob = await res.blob();
        if (token !== speechGeneration) return;
        const objectUrl = URL.createObjectURL(blob);
        activeObjectUrl = objectUrl;
        const audio = new Audio(objectUrl);
        audio.playbackRate = Math.min(1.5, Math.max(0.6, rate || 0.9));
        activeAudioEl = audio;
        audio.onended = () => {
          if (token !== speechGeneration) return;
          stopHtmlAudio();
          setShared({ status: 'idle', activeId: null, source: null });
          done?.();
        };
        audio.onerror = () => {
          if (token !== speechGeneration) return;
          stopHtmlAudio();
          runSpeechSynthesis(parts, lang, rate, done, highlight, id);
        };
        await audio.play();
        if (token !== speechGeneration) return;
        setShared({ status: 'speaking', activeId: id ?? null, source: 'server-tts', failed: false, voiceNotice: '' });
        return;
      }
    } catch {
      if (token !== speechGeneration) return;
    }
  }

  runSpeechSynthesis(parts, lang, rate, done, highlight, id);
}

export function speakText(
  parts: string[],
  lang: Lang,
  rate: number,
  done?: () => void,
  highlight?: (index: number) => void,
  id?: string,
) {
  void speakDynamicReply(parts, lang, rate, done, highlight, id);
}

export function useTutorVoice(lang: Lang, enabled: boolean, rate: number) {
  const [micStatus, setMicStatus] = useState<'idle' | 'listening'>('idle');
  const [micFailed, setMicFailed] = useState(false);
  const [state, setState] = useState<SharedSpeechState>(shared);
  const Recognition = browser?.SpeechRecognition || browser?.webkitSpeechRecognition;
  const microphone = useRef<Recognition | null>(null);

  useEffect(() => {
    const listener = () => setState(shared);
    listeners.add(listener);
    refreshVoices(lang);
    setState(shared);
    return () => {
      listeners.delete(listener);
    };
  }, [lang]);

  function stopMic() {
    const active = microphone.current;
    microphone.current = null;
    active?.abort();
    setMicStatus('idle');
  }

  function stop() {
    stopMic();
    stopAllSpeech();
  }

  useEffect(() => {
    stopMic();
    return () => {
      stopMic();
    };
  }, [lang, enabled]);

  function speak(parts: string[], done?: () => void, highlight?: (index: number) => void, id?: string) {
    stopMic();
    void speakDynamicReply(parts, lang, rate, done, highlight, id);
  }

  function playClip(clipId: string, fallbackText?: string, done?: () => void, id?: string) {
    stopMic();
    playAudioClip(clipId, lang, rate, { fallbackText, done, id });
  }

  function playFile(
    url: string,
    fallbackText?: string,
    id = 'audio-file',
    done?: () => void,
    options?: { strictMp3?: boolean },
  ) {
    stopMic();
    playAudioClip(id, lang, rate, {
      url,
      playbackRate: 1,
      strictMp3: options?.strictMp3,
      fallbackText,
      done,
      id,
    });
  }

  function listen(receive: (transcript: string) => void) {
    if (!Recognition) return;
    const alreadyListening = microphone.current !== null;
    stop();
    if (alreadyListening) return;
    setMicFailed(false);
    const current = new Recognition();
    microphone.current = current;
    current.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    current.onresult = event => {
      if (microphone.current === current) receive(event.results[0][0].transcript);
    };
    current.onerror = () => {
      if (microphone.current !== current) return;
      setMicFailed(true);
      setMicStatus('idle');
      microphone.current = null;
    };
    current.onend = () => {
      if (microphone.current !== current) return;
      microphone.current = null;
      setMicStatus('idle');
    };
    try {
      current.start();
      setMicStatus('listening');
    } catch {
      microphone.current = null;
      setMicStatus('idle');
      setMicFailed(true);
    }
  }

  function pause() {
    pauseOrResumeSpeech();
  }

  const status: SpeechStatus = micStatus === 'listening' ? 'listening' : state.status;
  const voiceStatus = !hasSynthesis ? 'unsupported' : state.voiceStatus;
  const voiceNotice =
    state.voiceNotice ||
    (voiceStatus === 'unsupported'
      ? lang === 'ar'
        ? NO_SYNTHESIS_MESSAGE
        : 'Speech synthesis is not supported in this browser.'
      : voiceStatus === 'no-arabic' && lang === 'ar'
        ? NO_ARABIC_VOICE_MESSAGE
        : voiceStatus === 'no-english' && lang === 'en'
          ? NO_ENGLISH_VOICE_MESSAGE
          : '');

  return {
    speak,
    playClip,
    playFile,
    listen,
    stop,
    pause,
    status,
    activeId: state.activeId,
    source: state.source,
    failed: micFailed || state.failed,
    voiceStatus,
    voiceNotice,
    recognition: Boolean(Recognition),
    synthesis: hasSynthesis,
    clear: () => {
      stop();
      lastAction = null;
      setShared({ failed: false, voiceNotice: '', source: null });
    },
    replay: () => {
      if (!lastAction) return;
      if (lastAction.kind === 'clip') {
        playAudioClip(lastAction.clipId, lastAction.lang, lastAction.rate, {
          id: lastAction.id,
          url: lastAction.url,
          playbackRate: lastAction.playbackRate,
          strictMp3: lastAction.strictMp3,
          fallbackText: lastAction.fallbackText,
          done: lastAction.done,
        });
      } else {
        void speakDynamicReply(
          lastAction.parts,
          lastAction.lang,
          lastAction.rate,
          lastAction.done,
          lastAction.highlight,
          lastAction.id,
        );
      }
    },
  };
}
