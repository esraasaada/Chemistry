import { useEffect, useRef, useState } from 'react';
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

export type VoiceAvailability = 'ready' | 'no-arabic' | 'unsupported';
export type SpeechStatus = 'idle' | 'listening' | 'speaking' | 'paused';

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

  // Avoid duplicate phrases when Arabic text already includes both name and symbol.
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
      if (sentence.length <= 180) return [sentence];
      return sentence.split(/(?<=[،,])\s+/);
    })
    .map(part => part.trim())
    .filter(Boolean);
  return pieces.length ? pieces : [cleaned];
}

export function pickArabicVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const arabic = voices.filter(v => v.lang.toLowerCase().startsWith('ar'));
  if (!arabic.length) return undefined;
  const preferredLocales = ['ar-sa', 'ar-xa', 'ar', 'ar-ae', 'ar-eg', 'ar-jo'];
  for (const loc of preferredLocales) {
    const match = arabic.find(v => v.lang.toLowerCase() === loc && v.localService) ||
      arabic.find(v => v.lang.toLowerCase() === loc);
    if (match) return match;
  }
  return arabic.find(v => v.localService) || arabic[0];
}

export const NO_ARABIC_VOICE_MESSAGE =
  'لا يتوفر صوت عربي للقراءة على هذا الجهاز أو المتصفح حالياً. يمكنك قراءة النص الظاهر أمامك بشكل طبيعي.';

export const NO_SYNTHESIS_MESSAGE =
  'المتصفح الحالي لا يدعم ميزة القراءة الصوتية. النص الكامل متاح أمامك للقراءة.';

interface SharedSpeechState {
  status: 'idle' | 'speaking' | 'paused';
  activeId: string | null;
  failed: boolean;
  voiceStatus: VoiceAvailability;
  voiceNotice: string;
}

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
const hasSynthesis = Boolean(synth && typeof window !== 'undefined' && window.SpeechSynthesisUtterance);

let speechGeneration = 0;
let currentHighlight: ((index: number) => void) | undefined;
let lastPlay: { parts: string[]; lang: Lang; rate: number; id?: string; done?: () => void; highlight?: (index: number) => void } | null = null;
const listeners = new Set<() => void>();

function detectVoiceStatus(lang: Lang): VoiceAvailability {
  if (!hasSynthesis || !synth) return 'unsupported';
  const voices = synth.getVoices();
  if (lang === 'ar' && voices.length > 0 && !pickArabicVoice(voices)) return 'no-arabic';
  return 'ready';
}

let shared: SharedSpeechState = {
  status: 'idle',
  activeId: null,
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
  setShared({
    voiceStatus: 'ready',
    voiceNotice: shared.voiceNotice === NO_ARABIC_VOICE_MESSAGE ? '' : shared.voiceNotice,
  });
}

if (synth && typeof synth.addEventListener === 'function') {
  synth.addEventListener('voiceschanged', () => {
    refreshVoices('ar');
    if (shared.status === 'speaking' && lastPlay?.lang === 'ar') {
      const voices = synth.getVoices();
      if (voices.length > 0 && !pickArabicVoice(voices)) {
        stopAllSpeech();
        setShared({ failed: true, voiceStatus: 'no-arabic', voiceNotice: NO_ARABIC_VOICE_MESSAGE });
      }
    }
  });
}

export function stopAllSpeech() {
  speechGeneration++;
  currentHighlight?.(-1);
  currentHighlight = undefined;
  synth?.cancel();
  if (shared.status !== 'idle' || shared.activeId !== null) {
    setShared({ status: 'idle', activeId: null });
  }
}

export function pauseOrResumeSpeech() {
  if (!synth) return;
  if (shared.status === 'paused') {
    synth.resume();
    setShared({ status: 'speaking' });
  } else if (shared.status === 'speaking') {
    synth.pause();
    setShared({ status: 'paused' });
  }
}

export function speakText(
  parts: string[],
  lang: Lang,
  rate: number,
  done?: () => void,
  highlight?: (index: number) => void,
  id?: string,
) {
  stopAllSpeech();

  if (!hasSynthesis || !synth) {
    setShared({
      failed: true,
      voiceStatus: 'unsupported',
      voiceNotice: lang === 'ar' ? NO_SYNTHESIS_MESSAGE : 'Speech synthesis is not supported in this browser.',
    });
    return;
  }

  const voices = synth.getVoices();
  const locale = lang === 'ar' ? 'ar' : 'en';

  if (locale === 'ar' && voices.length > 0 && !pickArabicVoice(voices)) {
    setShared({
      failed: true,
      voiceStatus: 'no-arabic',
      voiceNotice: NO_ARABIC_VOICE_MESSAGE,
      status: 'idle',
      activeId: null,
    });
    return;
  }

  lastPlay = { parts, lang, rate, id, done, highlight };
  currentHighlight = highlight;
  setShared({ failed: false, voiceNotice: '', voiceStatus: 'ready' });

  const preparedQueue: { text: string; partIndex: number }[] = [];
  parts.forEach((rawPart, partIndex) => {
    const formatted = locale === 'ar' ? prepareArabicSpeech(rawPart) : rawPart.trim();
    const chunks = splitSpeechChunks(formatted);
    chunks.forEach(chunk => preparedQueue.push({ text: chunk, partIndex }));
  });

  if (!preparedQueue.length) {
    done?.();
    return;
  }

  const token = speechGeneration;
  const clampedRate = Math.min(1.5, Math.max(0.6, rate || 0.9));

  function next(idx: number) {
    if (token !== speechGeneration) return;
    if (idx >= preparedQueue.length) {
      currentHighlight?.(-1);
      currentHighlight = undefined;
      setShared({ status: 'idle', activeId: null });
      done?.();
      return;
    }

    const item = preparedQueue[idx];
    const speech = new SpeechSynthesisUtterance(item.text);
    const currentVoices = synth!.getVoices();
    const preferred =
      locale === 'ar'
        ? pickArabicVoice(currentVoices)
        : currentVoices.find(v => v.lang.toLowerCase().startsWith('en') && v.localService) ||
          currentVoices.find(v => v.lang.toLowerCase().startsWith('en'));

    if (locale === 'ar' && currentVoices.length > 0 && !preferred) {
      currentHighlight?.(-1);
      currentHighlight = undefined;
      setShared({
        status: 'idle',
        activeId: null,
        failed: true,
        voiceStatus: 'no-arabic',
        voiceNotice: NO_ARABIC_VOICE_MESSAGE,
      });
      return;
    }

    if (preferred) speech.voice = preferred;
    speech.lang = preferred?.lang || (locale === 'ar' ? 'ar-SA' : 'en-US');
    speech.rate = clampedRate;

    speech.onend = () => next(idx + 1);
    speech.onerror = (event) => {
      if (token !== speechGeneration) return;
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      currentHighlight?.(-1);
      currentHighlight = undefined;
      const latestVoices = synth!.getVoices();
      const missingArabic = locale === 'ar' && (latestVoices.length === 0 || !pickArabicVoice(latestVoices));
      setShared({
        status: 'idle',
        activeId: null,
        failed: true,
        voiceStatus: missingArabic ? 'no-arabic' : 'ready',
        voiceNotice: missingArabic
          ? NO_ARABIC_VOICE_MESSAGE
          : locale === 'ar'
            ? 'تعذّرت القراءة الصوتية على هذا الجهاز. يمكنك متابعة قراءة النص الظاهر.'
            : 'Audio playback is unavailable. You can continue reading.',
      });
    };

    highlight?.(item.partIndex);
    setShared({ status: 'speaking', activeId: id ?? null });
    synth!.speak(speech);
  }

  next(0);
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
    speakText(parts, lang, rate, done, highlight, id);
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
  const voiceStatus = !hasSynthesis ? 'unsupported' : lang === 'ar' ? state.voiceStatus : 'ready';
  const voiceNotice =
    state.voiceNotice ||
    (voiceStatus === 'unsupported'
      ? lang === 'ar'
        ? NO_SYNTHESIS_MESSAGE
        : 'Speech synthesis is not supported in this browser.'
      : voiceStatus === 'no-arabic' && lang === 'ar'
        ? NO_ARABIC_VOICE_MESSAGE
        : '');

  return {
    speak,
    listen,
    stop,
    pause,
    status,
    activeId: state.activeId,
    failed: micFailed || state.failed,
    voiceStatus,
    voiceNotice,
    recognition: Boolean(Recognition),
    synthesis: hasSynthesis,
    clear: () => {
      stop();
      lastPlay = null;
      setShared({ failed: false, voiceNotice: '' });
    },
    replay: () => {
      if (lastPlay) {
        speakText(lastPlay.parts, lastPlay.lang, lastPlay.rate, lastPlay.done, lastPlay.highlight, lastPlay.id);
      }
    },
  };
}
