import type { LabSnapshot } from './tutorLab';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, Pause, Play, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { LabBench } from './LabBench';
import { LabCharacter, type CharacterMood } from './LabCharacters';
import { getAudioClipText } from './audioManifest';
import { stopAllSpeech, useTutorVoice } from './tutorVoice';
import {
  neutralize,
  strongPH,
  equivalenceVolume,
  phClass,
  acidMaterials,
  baseMaterials,
  saltEquation,
} from './labScience';
import type { Lang } from './tutorScience';
import './advanced-lab.css';

export type LabMode = 'measure' | 'neutral' | 'titrate';

type Config = {
  acid: string;
  base: string;
  ac: string;
  bc: string;
  av: string;
  bv: string;
  sample: string;
};

type Saved = {
  title: string;
  date: string;
  ph: number;
  added: number;
  config: Config;
  hypothesis: string;
  notes: string;
  conclusion: string;
  classification: string;
  samples: { v: number; ph: number }[];
};

type Draft = { config: Config; hypothesis: string; notes: string; conclusion: string };
type Store = { version: 1; drafts: Partial<Record<LabMode, Draft>>; results: Partial<Record<LabMode, Saved>> };

const STORE = 'chemistry-laboratory-v1';

function readStore(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (s?.version === 1 && s.drafts && s.results) return s;
  } catch {
    /* ignore */
  }
  return { version: 1, drafts: {}, results: {} };
}

const defaults: Config = { acid: 'hcl', base: 'naoh', ac: '0.1', bc: '0.1', av: '25', bv: '25', sample: 'acid' };

const content = {
  measure: {
    title: ['قياس الرقم الهيدروجيني', 'Measuring pH'],
    badge: ['مستكشف الحموضة', 'pH Explorer'],
    goal: [
      'قياس حموضة محلول قوي وربطها بتركيز أيونات الهيدرونيوم وتصنيف المحلول.',
      'Measure the pH of a strong solution, relate it to hydronium concentration, and classify the solution.',
    ],
    tools: [
      'كأس زجاجي، محلول قوي أو ماء نقي، جهاز pH مُعايَر افتراضياً ومسبار.',
      'Glass beaker, strong solution or pure water, calibrated virtual pH meter and probe.',
    ],
    steps: [
      ['اختر المحلول وحدد تركيزه وحجمه.', 'Select the solution and set its concentration and volume.'],
      ['اكتب فرضيتك قبل القياس.', 'Write your hypothesis before measuring.'],
      ['انقر على الجهاز أو زر إدخال المسبار.', 'Click the pH meter or the Insert Probe button.'],
      ['سجّل ملاحظاتك وفسّر تصنيف المحلول.', 'Record your observations and explain the classification.'],
    ],
    question: ['ما تصنيف المحلول الذي قسته؟', 'How would you classify the measured solution?'],
  },
  neutral: {
    title: ['تفاعلات التعادل', 'Neutralization Reactions'],
    badge: ['خبير التعادل', 'Neutralization Expert'],
    goal: [
      'تحديد المتفاعل المحدِّد وحساب المولات المتفاعلة والفائضة والرقم الهيدروجيني بعد الخلط.',
      'Identify the limiting reactant, calculate reacted and excess moles, and determine pH after mixing.',
    ],
    tools: [
      'حمض قوي، قاعدة قوية، كأسان، كأس خلط، أداة تحريك وجهاز pH.',
      'Strong acid, strong base, reagent bottles, mixing beaker, and pH meter.',
    ],
    steps: [
      ['اختر الحمض والقاعدة وحدد التركيز والحجم لكل منهما.', 'Select the strong acid and base and set concentration and volume for each.'],
      ['توقع طبيعة الناتج في فرضيتك.', 'Predict the resulting mixture nature in your hypothesis.'],
      ['انقر على كأس الخلط، ثم أدخل المسبار.', 'Click the mixing beaker, then insert the pH probe.'],
      ['قارن المولات المتبقية بالقياس وسجّل استنتاجك.', 'Compare the excess moles with the pH reading and record your conclusion.'],
    ],
    question: ['ما طبيعة المحلول بعد الخلط؟', 'What is the nature of the solution after mixing?'],
  },
  titrate: {
    title: ['المعايرة الافتراضية', 'Virtual Titration'],
    badge: ['محترف المعايرة', 'Titration Pro'],
    goal: [
      'إجراء معايرة حمض قوي بقاعدة قوية، ورسم القراءات وتحديد حجم التكافؤ من تساوي المولات.',
      'Perform a strong acid–strong base titration, plot readings, and determine the equivalence volume.',
    ],
    tools: [
      'سحاحة سعتها 50 مل، حمض قوي معلوم الحجم والتركيز، قاعدة قياسية، كأس وجهاز pH.',
      '50 mL burette, strong acid of known concentration and volume, standard base, beaker, and pH meter.',
    ],
    steps: [
      ['حضّر الحمض والقاعدة واكتب توقعك لحجم التكافؤ.', 'Prepare the acid and base and write your equivalence volume prediction.'],
      ['أدخل المسبار وسجّل القراءة الابتدائية.', 'Insert the probe and record the initial pH reading.'],
      ['افتح الصمام لإضافة 0.05 مل أو استخدم إضافة 1 مل بعيداً عن التكافؤ.', 'Open the stopcock to add 0.05 mL drops or 1 mL increments away from equivalence.'],
      ['قرب التكافؤ استخدم القطرات، واعبره لتحديده حسابياً ثم دوّن الاستنتاج.', 'Use drops near equivalence, cross it, and record your conclusion.'],
    ],
    question: [
      'عند تكافؤ حمض قوي وقاعدة قوية عند 25°م، ما طبيعة المحلول؟',
      'At equivalence between a strong acid and strong base at 25°C, what is the solution nature?',
    ],
  },
} as const;

const ACID_NAMES_EN: Record<string, string> = {
  hcl: 'Hydrochloric acid',
  hno3: 'Nitric acid',
};

const BASE_NAMES_EN: Record<string, string> = {
  naoh: 'Sodium hydroxide',
  koh: 'Potassium hydroxide',
};

function phClassLabel(cls: string, lang: Lang): string {
  if (lang === 'ar') return cls;
  if (cls === 'حمضي') return 'Acidic';
  if (cls === 'قاعدي') return 'Basic';
  return 'Neutral';
}

export function LabProgress({ lang = 'ar' }: { lang?: Lang }) {
  const s = readStore();
  const modes = Object.keys(s.results) as LabMode[];
  const isAr = lang === 'ar';
  return (
    <div className="lab-progress">
      <strong>
        {isAr ? `سجل المختبر: ${modes.length} / ٣ تجارب` : `Lab Log: ${modes.length} / 3 experiments`}
      </strong>
      <span>{isAr ? `${modes.length * 30} نقطة مختبر` : `${modes.length * 30} lab points`}</span>
      {modes.map(k => (
        <span key={k} className="lab-badge">
          ✦ {content[k].badge[isAr ? 0 : 1]}
        </span>
      ))}
    </div>
  );
}

export interface LabPathwayProps {
  lessonTitle: string;
  nextStepLabel: string;
  nextStepIcon?: 'game' | 'quiz';
  onNextStep: () => void;
  onReturnToLesson: () => void;
}

export default function AdvancedLab({
  mode,
  student,
  lang,
  onLangChange,
  onTutorState,
  onActivity,
  pathwayNext,
}: {
  mode: LabMode;
  student: string;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onTutorState: (value: LabSnapshot | null) => void;
  onActivity?: () => void;
  pathwayNext?: LabPathwayProps;
}) {
  const isAr = lang === 'ar';
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const fmt = (n: number) => n.toLocaleString(isAr ? 'ar' : 'en-US', { maximumSignificantDigits: 6 });

  const data = content[mode];
  const initial = useMemo(() => readStore(), []);
  const draft = initial.drafts[mode];

  const [config, setConfig] = useState<Config>(draft?.config || { ...defaults });
  const [hypothesis, setHypothesis] = useState(draft?.hypothesis || '');
  const [notes, setNotes] = useState(draft?.notes || '');
  const [conclusion, setConclusion] = useState(draft?.conclusion || '');
  const [probe, setProbe] = useState(false);
  const [run, setRun] = useState(false);
  const [added, setAdded] = useState(0);
  const [samples, setSamples] = useState<{ v: number; ph: number }[]>([]);
  const [answer, setAnswer] = useState('');
  const [encourageMuted, setEncourageMuted] = useState(false);
  const [color, setColor] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [encouragement, setEncouragement] = useState<{
    clipId: string;
    textAr: string;
    textEn: string;
    mood: CharacterMood;
  } | null>(null);
  const [store, setStore] = useState(initial);
  const [storageError, setStorageError] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const labAudio = useTutorVoice(lang, true, 0.92);
  const triggeredEventsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    stopAllSpeech();
  }, [lang, mode]);

  useEffect(() => {
    triggeredEventsRef.current.clear();
    setJustSaved(false);
  }, [mode]);

  useEffect(() => {
    const s = readStore();
    s.drafts[mode] = { config, hypothesis, notes, conclusion };
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [config, hypothesis, notes, conclusion, mode]);

  const ac = Number(config.ac);
  const bc = Number(config.bc);
  const av = Number(config.av);
  const bv = Number(config.bv);

  const validC = (s: string) => s.trim() !== '' && Number.isFinite(Number(s)) && Number(s) >= 1e-9 && Number(s) <= 1;
  const validV = (s: string) => s.trim() !== '' && Number.isFinite(Number(s)) && Number(s) >= 1 && Number(s) <= 250;
  const valid =
    validV(config.av) &&
    (mode === 'measure'
      ? config.sample === 'water' || validC(config.ac)
      : validC(config.ac) && validC(config.bc) && (mode !== 'neutral' || validV(config.bv)));

  const eq = valid && mode === 'titrate' ? equivalenceVolume(ac, av, bc) : 0;
  const reachable = mode !== 'titrate' || (eq >= 0.05 && eq <= 49.95);
  const result = valid
    ? neutralize(
        mode === 'measure' ? (config.sample === 'acid' ? ac : 0) : ac,
        av,
        mode === 'measure' ? (config.sample === 'base' ? ac : 0) : bc,
        mode === 'measure' ? (config.sample === 'base' ? av : 0) : mode === 'neutral' ? bv : added,
      )
    : null;

  const ph =
    mode === 'measure' && valid
      ? strongPH(config.sample === 'water' ? 0 : config.sample === 'acid' ? ac : -ac)
      : result?.ph ?? 7;

  const measured = run && probe && valid;
  const crossed =
    mode === 'titrate' && samples.some(s => s.v < eq) && samples.some(s => s.v >= eq) && samples.some(s => s.v > eq);
  const expected = mode === 'titrate' ? 'متعادل' : phClass(ph);
  const ready =
    measured &&
    (mode !== 'titrate' || crossed) &&
    hypothesis.trim().length >= 8 &&
    notes.trim().length >= 8 &&
    conclusion.trim().length >= 8 &&
    answer === expected;

  const excessMol = result?.excessMol ?? 0;
  const equation = saltEquation(config.acid, config.base);

  // Current guided step (1 = Prepare, 2 = Execute/Measure, 3 = Analyze & Save)
  const currentStep: 1 | 2 | 3 = useMemo(() => {
    if (mode === 'measure') {
      if (!measured) return hypothesis.trim().length >= 4 ? 2 : 1;
      return 3;
    }
    if (mode === 'neutral') {
      if (!run) return hypothesis.trim().length >= 4 ? 2 : 1;
      if (!probe) return 2;
      return 3;
    }
    // titrate
    if (!probe) return 1;
    if (!crossed) return 2;
    return 3;
  }, [mode, measured, run, probe, crossed, hypothesis]);

  const stepClipId = `lab-${mode}-step-${currentStep}`;
  const stepGuideText = getAudioClipText(stepClipId, lang);

  useEffect(() => {
    onTutorState({
      mode,
      valid,
      reachable,
      probe,
      run,
      measured,
      crossed,
      ready,
      ph,
      added,
      eq,
      classification: phClass(ph),
      excessMol,
      equation,
      sample: config.sample,
      ac,
      bc,
      av,
      bv,
    });
  }, [onTutorState, mode, valid, reachable, probe, run, measured, crossed, ready, ph, added, eq, excessMol, equation, config.sample, ac, bc, av, bv]);

  useEffect(() => () => onTutorState(null), [onTutorState]);

  const curve = useMemo(() => {
    if (!valid || mode !== 'titrate') return [];
    const volumes = new Set<number>([0, 50, eq, ...samples.map(s => s.v)]);
    for (let i = 0; i <= 100; i++) volumes.add(i / 2);
    for (const d of [-1, -0.2, -0.05, 0, 0.05, 0.2, 1]) {
      if (eq + d >= 0 && eq + d <= 50) volumes.add(eq + d);
    }
    return [...volumes]
      .filter(v => v >= 0 && v <= 50)
      .sort((a, b) => a - b)
      .map(v => ({
        v,
        ph: neutralize(ac, av, bc, v).ph,
        reading: samples.find(s => Math.abs(s.v - v) < 1e-7)?.ph,
      }));
  }, [ac, av, bc, valid, mode, eq, samples]);

  function triggerEncourage(clipId: string, mood: CharacterMood = 'happy', eventKey = clipId) {
    const textAr = getAudioClipText(clipId, 'ar');
    const textEn = getAudioClipText(clipId, 'en');
    setEncouragement({ clipId, textAr, textEn, mood });
    if (triggeredEventsRef.current.has(eventKey)) return;
    triggeredEventsRef.current.add(eventKey);
    if (!encourageMuted) {
      const targetId = `encourage-${clipId}`;
      const isSameActive =
        labAudio.activeId === targetId && (labAudio.status === 'speaking' || labAudio.status === 'loading');
      if (!isSameActive) {
        labAudio.playClip(clipId, isAr ? textAr : textEn, undefined, targetId);
      }
    }
  }

  function playStepGuide() {
    labAudio.playClip(stepClipId, stepGuideText, undefined, stepClipId);
  }

  function change(key: keyof Config, value: string) {
    triggeredEventsRef.current.clear();
    setConfig(c => ({ ...c, [key]: value }));
    setRun(false);
    setProbe(false);
    setAdded(0);
    setSamples([]);
    setAnswer('');
    setFeedback(t('تغير إعداد المحلول؛ أعد تنفيذ القياس أو الخلط.', 'Solution settings changed; run the measurement or mixing again.'));
  }

  function toggleProbe() {
    if (!valid) return;
    const next = !probe;
    setProbe(next);
    if (mode !== 'neutral') {
      setRun(true);
      if (mode === 'titrate' && next) {
        setSamples(s => [...s.filter(p => p.v !== added), { v: added, ph }]);
      }
    }
    setFeedback(
      next
        ? mode === 'neutral' && !run
          ? t('المسبار داخل الكأس؛ اضغط «خلط المحلولين» الآن لقياس الناتج.', 'Probe inserted; click "Mix Solutions" now to measure the mixture.')
          : t('تم غمر المسبار في المحلول. انتظر القراءة وسجّل ملاحظتك.', 'Probe immersed in the solution. Read the pH value and record your note.')
        : t('أُخرج المسبار؛ أدخله مجدداً لقراءة المحلول.', 'Probe removed; insert it again to read the solution.'),
    );
    if (next && (mode !== 'neutral' || run)) {
      triggerEncourage('encourage-measure-probe', 'happy');
    }
  }

  function mix() {
    if (!valid || run) return;
    setRun(true);
    if (probe) {
      setFeedback(
        t('تم خلط المحلولين وقراءة الرقم الهيدروجيني للمزيج بالمسبار.', 'Solutions mixed and mixture pH measured with the probe.'),
      );
      triggerEncourage('encourage-measure-probe', 'happy');
    } else {
      setFeedback(
        t('تم خلط المحلولين. يحدث التعادل دون تصاعد غاز؛ أدخل المسبار لقياس الناتج.', 'Solutions mixed. Neutralization occurs with no gas evolved; insert the probe to measure.'),
      );
      triggerEncourage('encourage-neutral-mix', 'happy');
    }
  }

  function drop(ml: number) {
    if (!valid || !reachable) return;
    if (!probe) {
      setFeedback(t('أدخل المسبار أولاً لتسجيل قراءات المعايرة.', 'Insert the probe first to record titration readings.'));
      return;
    }
    const next = Math.min(50, Math.round((added + ml) * 100) / 100);
    if (next === added) return;
    setRun(true);
    setAdded(next);
    const p = neutralize(ac, av, bc, next).ph;
    setSamples(s => [...s, { v: next, ph: p }]);
    setAnswer('');
    triggeredEventsRef.current.delete('encourage-correct');
    triggeredEventsRef.current.delete('hint-titrate');
    triggeredEventsRef.current.delete('encourage-complete');
    const hitEq = added < eq && next >= eq;
    setFeedback(
      next >= eq
        ? t(`وصلت إلى حجم التكافؤ أو تجاوزته (${fmt(eq)} مل). قارن المولات والمنحنى.`, `Reached or passed equivalence volume (${fmt(eq)} mL). Compare moles and the curve.`)
        : t(`أضفت ${fmt(ml)} مل؛ سجّل تغير الرقم الهيدروجيني.`, `Added ${fmt(ml)} mL; observe the pH change.`),
    );
    if (hitEq) {
      triggerEncourage('encourage-titrate-eq', 'celebrate');
    } else if (next < eq && !triggeredEventsRef.current.has('encourage-titrate-drop')) {
      triggerEncourage('encourage-titrate-drop', 'happy');
    }
  }

  function handleColorToggle(checked: boolean) {
    setColor(checked);
    if (checked) {
      triggerEncourage('encourage-color-change', 'happy');
    }
  }

  function handleAnswer(val: string) {
    if (val === answer) return;
    setAnswer(val);
    if (!measured) return;
    if (val === expected) {
      triggeredEventsRef.current.delete('hint-ph');
      triggeredEventsRef.current.delete('hint-titrate');
      triggerEncourage('encourage-correct', 'happy');
    } else {
      const hintId = mode === 'titrate' ? 'hint-titrate' : 'hint-ph';
      triggeredEventsRef.current.delete('encourage-correct');
      triggerEncourage(hintId, 'hint');
    }
  }

  function restore() {
    const r = store.results[mode];
    if (!r) return;
    triggeredEventsRef.current.clear();
    setConfig({ ...r.config });
    setHypothesis(r.hypothesis);
    setNotes(r.notes);
    setConclusion(r.conclusion);
    setAdded(r.added);
    setSamples(r.samples || []);
    setProbe(true);
    setRun(true);
    setAnswer(mode === 'titrate' ? 'متعادل' : r.classification);
    setFeedback(
      t('استُعيدت آخر تجربة محفوظة؛ يمكنك مراجعتها وطباعتها أو بدء تجربة جديدة.', 'Restored last saved report; you can review, print, or start a fresh run.'),
    );
  }

  function reset() {
    stopAllSpeech();
    triggeredEventsRef.current.clear();
    setRun(false);
    setProbe(false);
    setAdded(0);
    setSamples([]);
    setAnswer('');
    setHypothesis('');
    setNotes('');
    setConclusion('');
    setColor(false);
    setEncouragement(null);
    setFeedback(
      t('أُعيدت التجربة. الشارات والنتائج المحفوظة باقية، ويمكنك إجراء محاولة جديدة.', 'Experiment reset. Saved badges and results remain intact for a new trial.'),
    );
  }

  function save() {
    if (!ready) return;
    const s = readStore();
    s.results[mode] = {
      title: data.title[0],
      date: new Date().toISOString(),
      ph,
      added,
      config: { ...config },
      hypothesis,
      notes,
      conclusion,
      classification: phClass(ph),
      samples: [...samples],
    };
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
      setStore(s);
      setJustSaved(true);
      setStorageError(false);
      onActivity?.();
      setFeedback(
        t('حُفظ تقرير التجربة وشارة الإنجاز. تحصل على 30 نقطة لكل تجربة مختلفة دون تكرار النقاط.', 'Experiment report and achievement badge saved! You earn 30 points per unique experiment.'),
      );
      triggerEncourage('encourage-complete', 'celebrate');
    } catch {
      setStorageError(true);
      setFeedback(
        t('تعذر الحفظ محلياً. اطبع تقريرك للاحتفاظ به.', 'Could not save locally. Print your report to keep a copy.'),
      );
    }
  }

  const numeric = (label: string, keyName: keyof Config, min: number, max: number, step: string) => (
    <label>
      {label}
      <input
        type="number"
        value={config[keyName]}
        min={min}
        max={max}
        step={step}
        onChange={e => change(keyName, e.target.value)}
        inputMode="decimal"
      />
    </label>
  );

  const isStepAudioActive =
    labAudio.activeId === stepClipId && (labAudio.status === 'speaking' || labAudio.status === 'paused' || labAudio.status === 'loading');

  const isAnyAudioActive =
    labAudio.status === 'speaking' || labAudio.status === 'paused' || labAudio.status === 'loading';

  const visibleFeedback = feedback || t('حضّر المحاليل، واكتب فرضيتك، ثم استخدم أدوات الطاولة.', 'Prepare your solutions, write your hypothesis, then use the bench tools.');

  return (
    <section className="advanced-lab" dir={isAr ? 'rtl' : 'ltr'} lang={lang} aria-label={data.title[isAr ? 0 : 1]}>
      <div className="lab-heading">
        <div>
          <span className="section-eyebrow">{t('مختبر تفاعلي • 25°م', 'Interactive Laboratory • 25°C')}</span>
          <h2>{data.title[isAr ? 0 : 1]}</h2>
          <p>{t('توقّع، نفّذ، ثم فسّر ما تراه.', 'Predict, experiment, then explain what you observe.')}</p>
        </div>

        <div className="lab-heading-controls">
          <div className="lang-segmented" role="group" aria-label={t('لغة المختبر', 'Lab language')}>
            <button
              type="button"
              className={isAr ? 'active' : ''}
              aria-pressed={isAr}
              onClick={() => onLangChange('ar')}
            >
              العربية
            </button>
            <button
              type="button"
              className={!isAr ? 'active' : ''}
              aria-pressed={!isAr}
              onClick={() => onLangChange('en')}
            >
              English
            </button>
          </div>

          <button
            type="button"
            className="encourage-mute-btn"
            aria-pressed={encourageMuted}
            onClick={() => {
              const next = !encourageMuted;
              setEncourageMuted(next);
              if (next && labAudio.activeId?.startsWith('encourage-')) {
                labAudio.stop();
              }
            }}
          >
            {encourageMuted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            {encourageMuted ? t('تشغيل صوت التشجيع', 'Unmute Encouragement') : t('كتم التشجيع', 'Mute Encouragement')}
          </button>

          {pathwayNext && (
            <button type="button" onClick={pathwayNext.onReturnToLesson}>
              {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
              {t('العودة إلى الدرس', 'Return to Lesson')}
            </button>
          )}
        </div>
      </div>

      <LabProgress lang={lang} />

      {/* Guided Step Audio Bar */}
      <div className="lab-step-guide-bar">
        <LabCharacter variant="guide" mood="happy" lang={lang} className="lab-guide-avatar" />
        <div className="lab-step-guide-copy">
          <span className="step-pill">
            {t(`التوجيه الصوتي • الخطوة ${currentStep} من ٣`, `Voice Guide • Step ${currentStep} of 3`)}
          </span>
          <p>{stepGuideText}</p>
          <div className="step-audio-actions">
            {!isStepAudioActive ? (
              <button type="button" className="primary audio-ctrl-btn" onClick={playStepGuide}>
                <Volume2 size={16} aria-hidden="true" />
                {t('استمع للتعليمات', 'Listen to Instructions')}
              </button>
            ) : (
              <>
                <button type="button" className="primary audio-ctrl-btn" onClick={labAudio.pause}>
                  {labAudio.status === 'paused' ? (
                    <>
                      <Play size={15} aria-hidden="true" /> {t('استئناف', 'Resume')}
                    </>
                  ) : (
                    <>
                      <Pause size={15} aria-hidden="true" /> {t('إيقاف مؤقت', 'Pause')}
                    </>
                  )}
                </button>
                <button type="button" className="audio-ctrl-btn" onClick={labAudio.stop}>
                  <Square size={14} aria-hidden="true" /> {t('إيقاف', 'Stop')}
                </button>
              </>
            )}
            <button type="button" className="audio-ctrl-btn" onClick={playStepGuide}>
              <RotateCcw size={15} aria-hidden="true" /> {t('إعادة', 'Replay')}
            </button>
            {labAudio.voiceNotice && (
              <span className="inline-audio-notice" role="status">
                {labAudio.voiceNotice}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action-Linked Encouragement & Hint Panel (text stays visible even when muted) */}
      {encouragement && (
        <div className={`lab-encouragement-banner mood-${encouragement.mood}`} role="status" aria-live="polite">
          <LabCharacter
            variant={encouragement.mood === 'celebrate' ? 'celebrate' : 'encourage'}
            mood={encouragement.mood}
            lang={lang}
            className="lab-encourage-avatar"
          />
          <div className="lab-encouragement-body">
            <strong>
              {encouragement.mood === 'hint'
                ? t('تلميح إرشادي للمحاولة التالية', 'Helpful Hint for Your Next Try')
                : encouragement.mood === 'celebrate'
                  ? t('إنجاز مخبري رائع!', 'Awesome Lab Achievement!')
                  : t('تشجيع المعلم الافتراضي', 'Lab Encouragement')}
            </strong>
            <p>{isAr ? encouragement.textAr : encouragement.textEn}</p>
            <div className="step-audio-actions">
              <button
                type="button"
                className="audio-ctrl-btn"
                onClick={() =>
                  labAudio.playClip(
                    encouragement.clipId,
                    isAr ? encouragement.textAr : encouragement.textEn,
                    undefined,
                    `encourage-${encouragement.clipId}`,
                  )
                }
              >
                <RotateCcw size={14} aria-hidden="true" /> {t('تشغيل / إعادة الصوت', 'Play / Replay Audio')}
              </button>
              {isAnyAudioActive && (
                <>
                  <button type="button" className="audio-ctrl-btn" onClick={labAudio.pause}>
                    {labAudio.status === 'paused' ? t('استئناف', 'Resume') : t('إيقاف مؤقت', 'Pause')}
                  </button>
                  <button type="button" className="audio-ctrl-btn" onClick={labAudio.stop}>
                    {t('إيقاف', 'Stop')}
                  </button>
                </>
              )}
              {encourageMuted && (
                <small className="muted-badge">{t('صوت التشجيع مكتوم (النص ظاهر)', 'Encouragement muted (text visible)')}</small>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="lab-workspace">
        <aside className="lab-setup">
          <h3>{t('١. تحضير التجربة', '1. Experiment Setup')}</h3>
          {mode === 'measure' ? (
            <>
              <label>
                {t('المحلول', 'Solution')}
                <select value={config.sample} onChange={e => change('sample', e.target.value)}>
                  <option value="acid">{t('حمض الهيدروكلوريك HCl', 'Hydrochloric Acid HCl')}</option>
                  <option value="base">{t('هيدروكسيد الصوديوم NaOH', 'Sodium Hydroxide NaOH')}</option>
                  <option value="water">{t('ماء نقي', 'Pure Water')}</option>
                </select>
              </label>
              {config.sample !== 'water' && numeric(t('التركيز (مول/لتر)', 'Concentration (mol/L)'), 'ac', 1e-9, 1, 'any')}
              {numeric(t('حجم العينة (مل)', 'Sample Volume (mL)'), 'av', 1, 250, '1')}
            </>
          ) : (
            <>
              <label>
                {t('الحمض القوي', 'Strong Acid')}
                <select value={config.acid} onChange={e => change('acid', e.target.value)}>
                  {acidMaterials.map(a => (
                    <option key={a.id} value={a.id}>
                      {isAr ? a.name : ACID_NAMES_EN[a.id] || a.name} {a.formula}
                    </option>
                  ))}
                </select>
              </label>
              {numeric(t('تركيز الحمض (مول/لتر)', 'Acid Concentration (mol/L)'), 'ac', 1e-9, 1, 'any')}
              {numeric(t('حجم الحمض (مل)', 'Acid Volume (mL)'), 'av', 1, 250, '1')}

              <label>
                {t('القاعدة القوية', 'Strong Base')}
                <select value={config.base} onChange={e => change('base', e.target.value)}>
                  {baseMaterials.map(a => (
                    <option key={a.id} value={a.id}>
                      {isAr ? a.name : BASE_NAMES_EN[a.id] || a.name} {a.formula}
                    </option>
                  ))}
                </select>
              </label>
              {numeric(t('تركيز القاعدة (مول/لتر)', 'Base Concentration (mol/L)'), 'bc', 1e-9, 1, 'any')}
              {mode === 'neutral' && numeric(t('حجم القاعدة (مل)', 'Base Volume (mL)'), 'bv', 1, 250, '1')}
            </>
          )}

          {!valid && (
            <p role="alert" className="lab-error">
              {t(
                'أدخل قيماً صالحة: التركيز من 10⁻⁹ إلى 1 مول/لتر، والحجم من 1 إلى 250 مل. لا يُقبل حقل فارغ.',
                'Enter valid values: concentration from 10⁻⁹ to 1 mol/L and volume from 1 to 250 mL. Blank fields are invalid.',
              )}
            </p>
          )}
          {valid && !reachable && (
            <p role="alert" className="lab-error">
              {t(
                `حجم التكافؤ ${fmt(eq)} مل خارج المجال التعليمي المتاح (0.05–49.95 مل). عدّل التركيز أو الحجم لتتمكن من عبور التكافؤ ضمن سحاحة 50 مل.`,
                `Equivalence volume (${fmt(eq)} mL) is outside the 0.05–49.95 mL burette range. Adjust concentration or volume to cross equivalence.`,
              )}
            </p>
          )}

          <label className="lab-toggle">
            <input type="checkbox" checked={color} onChange={e => handleColorToggle(e.target.checked)} />
            {t('تلوين توضيحي بحسب pH (ليس لون المحلول الحقيقي)', 'Illustrative pH color cue (not real solution color)')}
          </label>
          <p className="lab-small">
            {t(
              'الأحماض والقواعد المختارة عديمة اللون دون كاشف. الفقاعات ليست ناتجاً لهذا التعادل.',
              'Selected strong acids and bases are colorless without an indicator. No gas bubbles form in this neutralization.',
            )}
          </p>
        </aside>

        <div className="lab-instruments">
          <LabBench
            mode={mode}
            lang={lang}
            active={run}
            volume={mode === 'measure' ? av : av + (mode === 'neutral' && run ? bv : mode === 'titrate' ? added : 0)}
            added={added}
            probe={probe}
            disabled={!valid || !reachable}
            onProbe={toggleProbe}
            onMix={mix}
            onDrop={() => drop(0.05)}
            ph={ph}
            indicator={color}
            acidFormula={acidMaterials.find(a => a.id === config.acid)!.formula}
            baseFormula={baseMaterials.find(b => b.id === config.base)!.formula}
          />

          <div className="instrument-actions">
            <button type="button" disabled={!valid} onClick={toggleProbe}>
              {probe ? t('إخراج المسبار', 'Remove Probe') : t('إدخال المسبار', 'Insert Probe')}
            </button>
            {mode === 'neutral' && (
              <button type="button" className="primary" disabled={!valid} onClick={mix}>
                {t('خلط المحلولين', 'Mix Solutions')}
              </button>
            )}
            {mode === 'titrate' && (
              <>
                <button type="button" className="primary" disabled={!valid || !reachable || added >= 50} onClick={() => drop(0.05)}>
                  {t('قطرة 0.05 مل', 'Add 0.05 mL Drop')}
                </button>
                <button type="button" disabled={!valid || !reachable || added >= 50} onClick={() => drop(1)}>
                  {t('إضافة 1 مل', 'Add 1 mL')}
                </button>
              </>
            )}
            <button type="button" onClick={reset}>
              {t('إعادة التجربة', 'Reset Experiment')}
            </button>
          </div>

          <div className="lab-live" role="status" aria-live="polite">
            {visibleFeedback}
          </div>

          <div className="lab-readouts">
            <div>
              <span>{t('الرقم الهيدروجيني', 'pH Value')}</span>
              <strong data-testid="lab-ph">{measured ? ph.toFixed(4) : '—'}</strong>
              <small>
                {measured ? phClassLabel(phClass(ph), lang) : t('أجرِ التجربة وأدخل المسبار', 'Run experiment & insert probe')}
              </small>
            </div>
            <div>
              <span>
                {mode === 'titrate' ? t('حجم القاعدة المضاف', 'Base Volume Added') : t('حجم المحلول', 'Solution Volume')}
              </span>
              <strong>
                {valid ? fmt(mode === 'titrate' ? added : mode === 'neutral' && run ? av + bv : av) : '—'}{' '}
                <small>{t('مل', 'mL')}</small>
              </strong>
              <small>{t('درجة الحرارة: 25°م', 'Temperature: 25°C')}</small>
            </div>
          </div>

          <div className="ph-ruler" aria-label={t('مقياس مرجعي للرقم الهيدروجيني من صفر إلى أربعة عشر', 'Reference pH scale from 0 to 14')}>
            <div />
            {[0, 2, 4, 6, 7, 8, 10, 12, 14].map(v => (
              <span key={v} style={{ left: `${(v / 14) * 100}%` }}>
                {v}
              </span>
            ))}
            {measured && <b style={{ left: `${(Math.max(0, Math.min(14, ph)) / 14) * 100}%` }}>▼</b>}
          </div>
          <p className="lab-small">
            {t(
              'التصنيف يستخدم القيمة الحسابية غير المقربة؛ الرقم المعروض مقرب إلى أربع منازل. رسم الأدوات توضيحي ولا يمثل تدريجاً حجمياً معايراً.',
              'Classification uses the exact unrounded calculation; displayed pH is rounded to four decimal places.',
            )}
          </p>
        </div>
      </div>

      {mode === 'titrate' && (
        <section className="lab-panel">
          <h3>{t('منحنى المعايرة', 'Titration Curve')}</h3>
          <p>
            {t(
              'الخط نموذج حسابي متوقع، والنقاط قراءاتك المسجلة بالمسبار. التكافؤ النظري:',
              'The line shows the theoretical curve, and dots show your probe readings. Theoretical equivalence:',
            )}{' '}
            <strong>
              {valid ? fmt(eq) : '—'} {t('مل', 'mL')}
            </strong>
            .
          </p>
          <div className="titration-chart" dir="ltr">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={curve} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b44" />
                <XAxis
                  dataKey="v"
                  type="number"
                  domain={[0, Math.min(50, Math.max(2, eq * 2, added + 1))]}
                  allowDataOverflow
                  label={{ value: t('حجم القاعدة المضاف (مل)', 'Base Added (mL)'), position: 'bottom', offset: 4 }}
                />
                <YAxis domain={[0, 14]} label={{ value: 'pH', angle: -90, position: 'insideLeft' }} />
                <Tooltip
                  labelFormatter={v => `${Number(v).toFixed(2)} ${t('مل', 'mL')}`}
                  formatter={(value: number, name: string) => [
                    value.toFixed(4),
                    name === 'ph' ? t('القيمة النظرية', 'Theoretical pH') : t('قراءة مسجلة', 'Recorded Reading'),
                  ]}
                />
                <Line type="linear" dataKey="ph" stroke="#0d9488" dot={false} isAnimationActive={false} />
                {valid && eq <= 50 && (
                  <ReferenceLine x={eq} stroke="#a855f7" strokeDasharray="4 4" label={t('التكافؤ', 'Equiv.')} />
                )}
                {samples.length > 0 && (
                  <Line
                    data={samples}
                    type="linear"
                    dataKey="ph"
                    name={t('قراءة مسجلة', 'Recorded Reading')}
                    stroke="transparent"
                    dot={{ fill: '#f97316', r: 4 }}
                    isAnimationActive={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p>
            {t('عدد القراءات:', 'Readings count:')} {samples.length} •{' '}
            {crossed
              ? t('✓ سُجّلت قراءات قبل التكافؤ وعنده أو بعده وعُبر التكافؤ.', '✓ Readings recorded before, at/past equivalence.')
              : t('لإكمال التجربة، سجّل قراءة ابتدائية وأضف القاعدة حتى تتجاوز حجم التكافؤ.', 'To complete, record an initial reading and add base past equivalence.')}
          </p>
          {samples.length > 0 && (
            <details>
              <summary>
                {t(`جدول القراءات (${samples.length})`, `Readings Table (${samples.length})`)}
              </summary>
              <div className="reading-table">
                <table>
                  <thead>
                    <tr>
                      <th>{t('حجم القاعدة (مل)', 'Base Volume (mL)')}</th>
                      <th>pH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {samples.map((s, i) => (
                      <tr key={i}>
                        <td>{s.v.toFixed(2)}</td>
                        <td>{s.ph.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </section>
      )}

      <div className="lab-learning">
        <section className="lab-panel">
          <h3>{t('دليل التجربة', 'Experiment Guide')}</h3>
          <h4>{t('الهدف', 'Objective')}</h4>
          <p>{data.goal[isAr ? 0 : 1]}</p>
          <h4>{t('الأدوات والمواد', 'Tools & Materials')}</h4>
          <p>{data.tools[isAr ? 0 : 1]}</p>
          <h4>{t('خطوات التنفيذ', 'Procedure Steps')}</h4>
          <ol>
            {data.steps.map((s, idx) => (
              <li key={idx}>{s[isAr ? 0 : 1]}</li>
            ))}
          </ol>
          <h4>{t('السلامة', 'Safety')}</h4>
          <p>
            {t(
              'ارتدِ نظارات واقية وقفازات في المختبر الحقيقي. لا تتذوق المحاليل، ولا تستخدم الماصة بالفم. عند التخفيف أضف الحمض إلى الماء ببطء. هذه محاكاة تعليمية وليست تعليمات لتجربة منزلية.',
              'Wear safety goggles and gloves in a real lab. Never taste solutions or pipette by mouth. Always add acid slowly to water. This is an educational simulation, not a home-experiment recipe.',
            )}
          </p>
        </section>

        <section className="lab-panel lab-results">
          <h3>{t('٢. النتائج والتفسير', '2. Results & Explanation')}</h3>
          {measured ? (
            <>
              <p>
                {t('المحلول', 'The solution is')} <strong>{phClassLabel(phClass(ph), lang)}</strong>:{' '}
                {Math.abs(ph - 7) < 1e-8
                  ? t('تساوت تراكيز الهيدرونيوم والهيدروكسيد.', 'Hydronium and hydroxide concentrations are equal.')
                  : ph < 7
                    ? t('تركيز أيونات الهيدرونيوم أكبر من تركيز أيونات الهيدروكسيد.', 'Hydronium ion concentration is greater than hydroxide ion concentration.')
                    : t('تركيز أيونات الهيدروكسيد أكبر من تركيز أيونات الهيدرونيوم.', 'Hydroxide ion concentration is greater than hydronium ion concentration.')}
              </p>
              <dl>
                <dt>{t('تركيز H₃O⁺ (مول/لتر)', '[H₃O⁺] (mol/L)')}</dt>
                <dd dir="ltr">{(10 ** -ph).toExponential(4)}</dd>
                <dt>{t('تركيز OH⁻ (مول/لتر)', '[OH⁻] (mol/L)')}</dt>
                <dd dir="ltr">{(1e-14 / 10 ** -ph).toExponential(4)}</dd>
              </dl>
              {mode !== 'measure' && result && (
                <>
                  <p dir="ltr" className="chemical-equation">
                    {saltEquation(config.acid, config.base)}
                  </p>
                  <dl>
                    <dt>{t('مولات الحمض الابتدائية', 'Initial Acid Moles')}</dt>
                    <dd>
                      {fmt(result.acidMol)} {t('مول', 'mol')}
                    </dd>
                    <dt>{t('مولات القاعدة المضافة', 'Added Base Moles')}</dt>
                    <dd>
                      {fmt(result.baseMol)} {t('مول', 'mol')}
                    </dd>
                    <dt>{t('مولات كل متفاعل المستهلكة', 'Reacted Moles (each)')}</dt>
                    <dd>
                      {fmt(result.reactedMol)} {t('مول', 'mol')}
                    </dd>
                    <dt>{t('الفائض الستوكيومتري', 'Stoichiometric Excess')}</dt>
                    <dd>
                      {result.excessMol === 0
                        ? t('لا فائض', 'No excess')
                        : `${result.excessMol > 0 ? t('حمض', 'Acid') : t('قاعدة', 'Base')}: ${fmt(Math.abs(result.excessMol))} ${t('مول', 'mol')}`}
                    </dd>
                    <dt>{t('الحجم الكلي', 'Total Volume')}</dt>
                    <dd>
                      {fmt(result.volumeL)} {t('لتر', 'L')}
                    </dd>
                  </dl>
                  <p>
                    {t(
                      'المعادلة الأيونية: H₃O⁺ + OH⁻ → 2H₂O. مولات الماء الناتجة تساوي مولات الحمض المتفاعلة.',
                      'Net ionic equation: H₃O⁺ + OH⁻ → 2H₂O. Water moles formed equal reacted acid moles.',
                    )}
                  </p>
                </>
              )}
            </>
          ) : (
            <p>
              {t(
                'نفّذ التجربة وأدخل المسبار لعرض النتائج والتفسير. لن تُعرض قراءة مفترضة قبل التنفيذ.',
                'Run the experiment and insert the probe to view results and explanations.',
              )}
            </p>
          )}
        </section>
      </div>

      <section className="lab-panel lab-notebook">
        <h3>{t('٣. دفتر الطالب والتقويم', '3. Student Notebook & Assessment')}</h3>
        <div className="notebook-fields">
          <label>
            {t('الفرضية (٨ أحرف على الأقل)', 'Hypothesis (at least 8 chars)')}
            <textarea
              value={hypothesis}
              onChange={e => setHypothesis(e.target.value)}
              placeholder={t('أتوقع أن… لأن…', 'I predict that… because…')}
            />
          </label>
          <label>
            {t('ملاحظات الطالب (٨ أحرف على الأقل)', 'Observations (at least 8 chars)')}
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder={t('ماذا تغيّر أثناء التنفيذ؟', 'What changed during the experiment?')}
            />
          </label>
          <label>
            {t('الاستنتاج (٨ أحرف على الأقل)', 'Conclusion (at least 8 chars)')}
            <textarea
              value={conclusion}
              onChange={e => setConclusion(e.target.value)}
              placeholder={t('تدعم النتائج فرضيتي أو تخالفها لأن…', 'The results support or refute my hypothesis because…')}
            />
          </label>
        </div>

        <fieldset>
          <legend>{data.question[isAr ? 0 : 1]}</legend>
          {(['حمضي', 'متعادل', 'قاعدي'] as const).map(a => (
            <label className="answer-option" key={a}>
              <input
                type="radio"
                name={`lab-${mode}`}
                value={a}
                checked={answer === a}
                disabled={!measured}
                onChange={() => handleAnswer(a)}
              />
              {phClassLabel(a, lang)}
            </label>
          ))}
        </fieldset>

        {answer && measured && (
          <p role="status" className={answer === expected ? 'lab-success' : 'lab-error'}>
            {answer === expected
              ? t('✓ إجابة صحيحة. اربط استنتاجك بالمولات وتركيز الأيونات.', '✓ Correct answer! Connect your conclusion to moles and ion concentrations.')
              : mode === 'titrate'
                ? t('عند التكافؤ تتساوى مولات الحمض والقاعدة القويين؛ راجع أثر تأين الماء عند 25°م.', 'At equivalence, strong acid and base moles match; consider water autoionization at 25°C.')
                : t('راجع مقارنة الرقم الهيدروجيني بالقيمة 7 ونتائج تركيز الأيونات.', 'Compare the pH value with 7 and review the ion concentration results.')}
          </p>
        )}

        <p className="lab-small">
          {t(
            `لإكمال التجربة: نفّذ القياس، وأجب إجابة صحيحة، واكتب الفرضية والملاحظات والاستنتاج (٨ أحرف لكل منها)${mode === 'titrate' ? '، واعبر نقطة التكافؤ' : ''}. تُحفظ الكتابة تلقائياً؛ لا يُقيّم النص آلياً.`,
            `To complete: run the measurement, answer correctly, complete hypothesis, observations & conclusion (8+ chars each)${mode === 'titrate' ? ', and cross equivalence' : ''}.`,
          )}
        </p>

        <div className="instrument-actions">
          <button type="button" className="primary" disabled={!ready} onClick={save}>
            {t('حفظ النتيجة وإتمام التجربة', 'Save Result & Complete Experiment')}
          </button>
          <button type="button" disabled={!measured} onClick={() => window.print()}>
            {t('طباعة تقرير التجربة', 'Print Experiment Report')}
          </button>
        </div>

        {storageError && (
          <p role="alert" className="lab-error">
            {t(
              'تعذر الحفظ في المتصفح. تحقق من إتاحة التخزين المحلي أو اطبع التقرير قبل المغادرة.',
              'Browser storage failed. Check local storage permissions or print your report.',
            )}
          </p>
        )}

        {store.results[mode] && (
          <div className="lab-success">
            <button type="button" onClick={restore}>
              {t('استعادة آخر تقرير محفوظ', 'Restore Last Saved Report')}
            </button>
            <p>
              ✦ {t('الشارة:', 'Badge:')} {data.badge[isAr ? 0 : 1]} •{' '}
              {t('آخر نتيجة محفوظة:', 'Last saved pH:')} {store.results[mode]!.ph.toFixed(4)} •{' '}
              {new Date(store.results[mode]!.date).toLocaleString(isAr ? 'ar' : 'en-US', { timeZone: 'Asia/Dubai' })}
            </p>
          </div>
        )}

        {pathwayNext && (justSaved || Boolean(store.results[mode])) && (
          <div className="lab-success" style={{ marginTop: 12 }}>
            <p style={{ margin: '0 0 10px', fontWeight: 800 }}>
              {t(`الخطوة التالية في مسار «${pathwayNext.lessonTitle}» جاهزة:`, `Next step ready for "${pathwayNext.lessonTitle}":`)}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="primary" onClick={pathwayNext.onNextStep}>
                {pathwayNext.nextStepIcon === 'game' ? (
                  <Gamepad2 size={16} aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={16} aria-hidden="true" />
                )}
                <span>{pathwayNext.nextStepLabel}</span>
              </button>
              <button type="button" onClick={pathwayNext.onReturnToLesson}>
                {isAr ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
                <span>{t('العودة إلى الدرس', 'Return to Lesson')}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <details className="lab-panel">
        <summary>{t('الافتراضات والحدود العلمية والمعادلات', 'Assumptions, Scope & Equations')}</summary>
        <p>
          {t(
            'محاليل مائية مثالية عند 25°م. الحموض HCl وHNO₃ والقواعد NaOH وKOH قوية أحادية التكافؤ ومتأينة كلياً. نفترض جمع الأحجام وعدم تغير الحرارة.',
            'Ideal aqueous solutions at 25°C. HCl, HNO₃, NaOH, and KOH are strong monoprotic electrolytes with complete dissociation and additive volumes.',
          )}
        </p>
        <p>
          {t(
            'نحسب n = C × V (باللتر)، والمولات المتفاعلة = الأصغر من مولات الحمض والقاعدة. نحل [H₃O⁺] − Kᵥ/[H₃O⁺] = d مع Kᵥ = 10⁻¹⁴، ثم pH = −log₁₀[H₃O⁺].',
            'We compute n = C × V (in L), reacted moles = min(acid, base), and solve [H₃O⁺] − Kw/[H₃O⁺] = d with Kw = 10⁻¹⁴, then pH = −log₁₀[H₃O⁺].',
          )}
        </p>
      </details>

      <section className="lab-print">
        <h1>
          {t('تقرير تجربة:', 'Lab Report:')} {data.title[isAr ? 0 : 1]}
        </h1>
        <p>
          {t('الطالب:', 'Student:')} {student || t('زائر (لم يُدخل الاسم في الصفحة الرئيسية)', 'Guest')}
        </p>
        <p>{t('إعداد المعلم: عمر فرج الله', 'Prepared by Teacher: Omar Farajallah')}</p>
        <p>
          {t('التاريخ:', 'Date:')} {new Date().toLocaleString(isAr ? 'ar' : 'en-US', { timeZone: 'Asia/Dubai' })}
        </p>
        <p>
          {t('الفرضية:', 'Hypothesis:')} {hypothesis}
        </p>
        <p>
          {t('الملاحظات:', 'Notes:')} {notes}
        </p>
        <p>
          {t('الاستنتاج:', 'Conclusion:')} {conclusion}
        </p>
        <p>
          {t('النتيجة:', 'Result:')} pH = {measured ? ph.toFixed(4) : t('لم يُقَس', 'Not measured')} •{' '}
          {measured ? phClassLabel(phClass(ph), lang) : ''}
        </p>
      </section>
    </section>
  );
}
