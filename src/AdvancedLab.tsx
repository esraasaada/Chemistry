import type { LabSnapshot } from './tutorLab';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Gamepad2,
  Grid,
  LineChart as LineChartIcon,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Square,
  TestTube2,
  Volume2,
  VolumeX,
} from 'lucide-react';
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
import {
  LAB_COVERS,
  UNKNOWN_PH_SAMPLES,
  computeTitrationDrop,
  evaluateEquivalenceEstimate,
  getLabSaveBlockers,
  getOutOfRangeBuretteGuidance,
  getTitrationAddBlocker,
  normalizeDecimalInput,
} from './labCovers';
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
import { ChemText } from './chemFormat';
import { PathwayStageBar } from './PathwayStageBar';
import type { PathwayStage } from './pathwayState';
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
  unknownPreset?: 0 | 1 | 2;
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

type Draft = {
  config: Config;
  hypothesis: string;
  notes: string;
  conclusion: string;
  probe?: boolean;
  run?: boolean;
  added?: number;
  samples?: { v: number; ph: number }[];
  eqEstimate?: string;
  eqSubmitted?: boolean;
  answer?: string;
  predictionChoice?: 'acid' | 'neutral' | 'base' | '';
  color?: boolean;
};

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

const defaults: Config = {
  acid: 'hcl',
  base: 'naoh',
  ac: '0.1',
  bc: '0.1',
  av: '25',
  bv: '25',
  sample: 'acid',
  unknownPreset: 0,
};

function sanitizeDraftConfig(raw?: Partial<Config>): Config {
  if (!raw) return { ...defaults };
  const acid = typeof raw.acid === 'string' && acidMaterials.some(a => a.id === raw.acid) ? raw.acid : defaults.acid;
  const base = typeof raw.base === 'string' && baseMaterials.some(b => b.id === raw.base) ? raw.base : defaults.base;
  const sample =
    raw.sample === 'acid' || raw.sample === 'base' || raw.sample === 'water' || raw.sample === 'unknown'
      ? raw.sample
      : defaults.sample;
  const unknownPreset = raw.unknownPreset === 1 || raw.unknownPreset === 2 ? raw.unknownPreset : 0;
  const pickNum = (val: unknown, fallback: string) => {
    const cleaned = typeof val === 'string' || typeof val === 'number' ? normalizeDecimalInput(String(val)) : '';
    const num = Number(cleaned);
    return cleaned && Number.isFinite(num) && num > 0 ? cleaned : fallback;
  };
  return {
    acid,
    base,
    ac: pickNum(raw.ac, defaults.ac),
    bc: pickNum(raw.bc, defaults.bc),
    av: pickNum(raw.av, defaults.av),
    bv: pickNum(raw.bv, defaults.bv),
    sample,
    unknownPreset,
  };
}

function sanitizeDraftSamples(raw?: unknown): { v: number; ph: number }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { v: number; ph: number } =>
        Boolean(item) &&
        typeof item === 'object' &&
        Number.isFinite((item as { v: unknown }).v) &&
        Number.isFinite((item as { ph: unknown }).ph),
    )
    .map(item => ({ v: Number(item.v), ph: Number(item.ph) }));
}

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
    stepper: [
      ['تحضير العيّنة والتوقّع', 'Prepare Sample & Predict'],
      ['إدخال مسبار القياس', 'Insert pH Probe'],
      ['قراءة pH وتصنيف المحلول', 'Analyze & Classify'],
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
      'حمض قوي، قاعدة قوية، كأسان، كأس خلط، محرّك مغناطيسي وجهاز pH.',
      'Strong acid, strong base, reagent flasks, mixing beaker, stirrer, and pH meter.',
    ],
    stepper: [
      ['ضبط المحلولين والتوقّع', 'Set Reagents & Predict'],
      ['خلط المحلولين والقياس', 'Mix & Insert Probe'],
      ['مقارنة التوقّع بالفائض', 'Compare Prediction & Excess'],
    ],
    steps: [
      ['اختر الحمض والقاعدة وحدد التركيز والحجم لكل منهما.', 'Select the strong acid and base and set concentration and volume for each.'],
      ['توقع طبيعة الناتج في فرضيتك.', 'Predict the resulting mixture nature in your hypothesis.'],
      ['انقر على كأس الخلط أو زر «اخلط المحلولين»، ثم أدخل المسبار.', 'Click the mixing beaker or "Mix Solutions", then insert the pH probe.'],
      ['قارن توقعك بالنتيجة والفائض المولي وسجّل استنتاجك.', 'Compare your prediction with excess moles and pH reading.'],
    ],
    question: ['ما طبيعة المحلول بعد الخلط؟', 'What is the nature of the solution after mixing?'],
  },
  titrate: {
    title: ['المعايرة الافتراضية', 'Virtual Titration'],
    badge: ['محترف المعايرة', 'Titration Pro'],
    goal: [
      'إجراء معايرة حمض قوي بقاعدة قوية، ورسم القراءات وتقدير حجم التكافؤ من تساوي المولات.',
      'Perform a strong acid–strong base titration, plot readings, and estimate equivalence volume.',
    ],
    tools: [
      'سحاحة سعتها 50 مل بصمام تحكّم، دورق مخروطي على محرّك، قاعدة قياسية وجهاز pH.',
      '50 mL burette with stopcock, conical flask on stir plate, standard base, and pH meter.',
    ],
    stepper: [
      ['إعداد السحاحة والمسبار', 'Prepare Burette & Probe'],
      ['إضافة القطرات', 'Add Drops'],
      ['تحليل النتائج والتكافؤ', 'Analyze & Estimate Eq.'],
    ],
    steps: [
      ['حضّر الحمض والقاعدة واكتب فرضيتك ثم أدخل المسبار.', 'Prepare acid/base, write your hypothesis, and insert the pH probe.'],
      ['افتح الصمام الأخضر أو اضغط «أضف قطرة» لإضافة 0.05 مل، أو أضف 1 مل بعيداً عن التكافؤ.', 'Click the stopcock or Add Drop to dispense 0.05 mL drops.'],
      ['انقر على نقاط المنحنى لاستعراض القيم وقدّر حجم التكافؤ قبل مراجعة خط التكافؤ.', 'Inspect curve points, submit your equivalence estimate, and review the equivalence line.'],
      ['سجّل ملاحظاتك واستنتاجك لحفظ التجربة.', 'Record observations and conclusion to complete.'],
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
  completedStages?: Partial<Record<PathwayStage, boolean>>;
  onNextStep: () => void;
  onReturnToLesson: () => void;
  onExperimentSaved?: () => void;
}

export default function AdvancedLab({
  mode,
  student,
  lang,
  onLangChange,
  onTutorState,
  onActivity,
  pathwayNext,
  onSelectMode,
  onBackToCovers,
  onOpenDashboard,
}: {
  mode: LabMode;
  student: string;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onTutorState: (value: LabSnapshot | null) => void;
  onActivity?: () => void;
  pathwayNext?: LabPathwayProps;
  onSelectMode?: (nextMode: LabMode) => void;
  onBackToCovers?: () => void;
  onOpenDashboard?: () => void;
}) {
  const isAr = lang === 'ar';
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const fmt = (n: number) => n.toLocaleString(isAr ? 'ar' : 'en-US', { maximumSignificantDigits: 6 });

  const data = content[mode];
  const initial = useMemo(() => readStore(), []);
  const draft = initial.drafts[mode];

  const [config, setConfig] = useState<Config>(() => sanitizeDraftConfig(draft?.config));
  const [hypothesis, setHypothesis] = useState(typeof draft?.hypothesis === 'string' ? draft.hypothesis : '');
  const [notes, setNotes] = useState(typeof draft?.notes === 'string' ? draft.notes : '');
  const [conclusion, setConclusion] = useState(typeof draft?.conclusion === 'string' ? draft.conclusion : '');
  const [probe, setProbe] = useState<boolean>(() => Boolean(draft?.probe));
  const [run, setRun] = useState<boolean>(() => Boolean(draft?.run));
  const [added, setAdded] = useState<number>(() =>
    typeof draft?.added === 'number' && Number.isFinite(draft.added) && draft.added >= 0 && draft.added <= 50
      ? draft.added
      : 0,
  );
  const [dropTick, setDropTick] = useState(0);
  const [samples, setSamples] = useState<{ v: number; ph: number }[]>(() => sanitizeDraftSamples(draft?.samples));
  const [selectedPoint, setSelectedPoint] = useState<{ v: number; ph: number; source: 'recorded' | 'curve' } | null>(null);
  const [eqEstimate, setEqEstimate] = useState<string>(() => (typeof draft?.eqEstimate === 'string' ? draft.eqEstimate : ''));
  const [eqSubmitted, setEqSubmitted] = useState<boolean>(() => Boolean(draft?.eqSubmitted));
  const [answer, setAnswer] = useState<string>(() => (typeof draft?.answer === 'string' ? draft.answer : ''));
  const [predictionChoice, setPredictionChoice] = useState<'acid' | 'neutral' | 'base' | ''>(() =>
    draft?.predictionChoice === 'acid' || draft?.predictionChoice === 'neutral' || draft?.predictionChoice === 'base'
      ? draft.predictionChoice
      : '',
  );
  const [encourageMuted, setEncourageMuted] = useState(false);
  const [color, setColor] = useState<boolean>(() => Boolean(draft?.color));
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
    const s = readStore();
    s.drafts[mode] = {
      config,
      hypothesis,
      notes,
      conclusion,
      probe,
      run,
      added,
      samples,
      eqEstimate,
      eqSubmitted,
      answer,
      predictionChoice,
      color,
    };
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [
    config,
    hypothesis,
    notes,
    conclusion,
    probe,
    run,
    added,
    samples,
    eqEstimate,
    eqSubmitted,
    answer,
    predictionChoice,
    color,
    mode,
  ]);

  const unknownSpec =
    config.sample === 'unknown'
      ? UNKNOWN_PH_SAMPLES[config.unknownPreset ?? 0] ?? UNKNOWN_PH_SAMPLES[0]
      : null;
  const effectiveMeasureKind = unknownSpec ? unknownSpec.kind : config.sample;
  const ac = unknownSpec ? unknownSpec.concentration : Number(config.ac);
  const bc = Number(config.bc);
  const av = Number(config.av);
  const bv = Number(config.bv);

  const validC = (s: string) => s.trim() !== '' && Number.isFinite(Number(s)) && Number(s) >= 1e-9 && Number(s) <= 1;
  const validV = (s: string) => s.trim() !== '' && Number.isFinite(Number(s)) && Number(s) >= 1 && Number(s) <= 250;
  const valid =
    validV(config.av) &&
    (mode === 'measure'
      ? config.sample === 'water' || config.sample === 'unknown' || validC(config.ac)
      : validC(config.ac) && validC(config.bc) && (mode !== 'neutral' || validV(config.bv)));

  const eq = valid && mode === 'titrate' ? equivalenceVolume(ac, av, bc) : 0;
  const reachable = mode !== 'titrate' || (eq >= 0.05 && eq <= 49.95);
  const result = valid
    ? neutralize(
        mode === 'measure' ? (effectiveMeasureKind === 'acid' ? ac : 0) : ac,
        av,
        mode === 'measure' ? (effectiveMeasureKind === 'base' ? ac : 0) : bc,
        mode === 'measure' ? (effectiveMeasureKind === 'base' ? av : 0) : mode === 'neutral' ? bv : added,
      )
    : null;

  const ph =
    mode === 'measure' && valid
      ? strongPH(effectiveMeasureKind === 'water' ? 0 : effectiveMeasureKind === 'acid' ? ac : -ac)
      : result?.ph ?? 7;

  const measured = run && probe && valid;
  const crossed =
    mode === 'titrate' && samples.some(s => s.v < eq) && samples.some(s => s.v >= eq) && samples.some(s => s.v > eq);
  const expected = mode === 'titrate' ? 'متعادل' : phClass(ph);
  const saveBlockers = getLabSaveBlockers({
    mode,
    valid,
    reachable,
    measured,
    crossed,
    hypothesis,
    notes,
    conclusion,
    answer,
    expected,
    eq,
    added,
    lang,
  });
  const ready =
    valid &&
    reachable &&
    measured &&
    (mode !== 'titrate' || crossed) &&
    hypothesis.trim().length >= 8 &&
    notes.trim().length >= 8 &&
    conclusion.trim().length >= 8 &&
    answer === expected;

  const excessMol = result?.excessMol ?? 0;
  const equation = saltEquation(config.acid, config.base);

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
  }, [
    onTutorState,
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
    excessMol,
    equation,
    config.sample,
    ac,
    bc,
    av,
    bv,
  ]);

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

  const eqEval = useMemo(() => {
    if (!eqSubmitted || !valid || mode !== 'titrate') return null;
    return evaluateEquivalenceEstimate(eqEstimate, eq);
  }, [eqSubmitted, eqEstimate, eq, valid, mode]);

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

  function change(key: keyof Config, value: string | number) {
    triggeredEventsRef.current.clear();
    setConfig(c => ({ ...c, [key]: value }));
    setRun(false);
    setProbe(false);
    setAdded(0);
    setDropTick(0);
    setSamples([]);
    setSelectedPoint(null);
    setEqEstimate('');
    setEqSubmitted(false);
    setAnswer('');
    setFeedback(
      t(
        'تغيّر إعداد المحلول؛ أعد تنفيذ القياس أو الخلط.',
        'Solution settings changed; run the measurement or mixing again.',
      ),
    );
  }

  function applyNeutralScenario(preset: 'diff-conc' | 'equal-eq' | 'excess-base') {
    triggeredEventsRef.current.clear();
    setRun(false);
    setProbe(false);
    setAdded(0);
    setDropTick(0);
    setSamples([]);
    setSelectedPoint(null);
    setAnswer('');
    if (preset === 'diff-conc') {
      setConfig(c => ({ ...c, acid: 'hcl', base: 'naoh', ac: '0.2', av: '25', bc: '0.1', bv: '25' }));
      setFeedback(
        t(
          'تم اختيار سيناريو «أحجام متساوية وتراكيز مختلفة» (25 مل 0.20 M HCl + 25 مل 0.10 M NaOH). حدد توقعك ثم اخلط المحلولين.',
          'Loaded "Equal Volumes, Different Concentrations" (25 mL 0.20 M HCl + 25 mL 0.10 M NaOH). Predict excess reactant and mix!',
        ),
      );
    } else if (preset === 'equal-eq') {
      setConfig(c => ({ ...c, acid: 'hcl', base: 'naoh', ac: '0.1', av: '25', bc: '0.1', bv: '25' }));
      setFeedback(
        t(
          'تم اختيار سيناريو «تعادل تام 1:1» (25 مل 0.10 M HCl + 25 مل 0.10 M NaOH).',
          'Loaded "Exact 1:1 Neutralization" (25 mL 0.10 M HCl + 25 mL 0.10 M NaOH).',
        ),
      );
    } else {
      setConfig(c => ({ ...c, acid: 'hcl', base: 'naoh', ac: '0.1', av: '20', bc: '0.1', bv: '30' }));
      setFeedback(
        t(
          'تم اختيار سيناريو «فائض قاعدة» (20 مل 0.10 M HCl + 30 مل 0.10 M NaOH).',
          'Loaded "Excess Base" (20 mL 0.10 M HCl + 30 mL 0.10 M NaOH).',
        ),
      );
    }
  }

  function toggleProbe() {
    if (!valid) return;
    const next = !probe;
    setProbe(next);
    if (mode !== 'neutral') {
      setRun(true);
      if (mode === 'titrate' && next) {
        setSamples(s => [...s.filter(p => Math.abs(p.v - added) > 1e-6), { v: added, ph }]);
      }
    }
    setFeedback(
      next
        ? mode === 'neutral' && !run
          ? t('المسبار داخل الكأس؛ اضغط «اخلط المحلولين» الآن لقياس الناتج.', 'Probe inserted; click "Mix Solutions" now to measure the mixture.')
          : t('تم غمر المسبار في المحلول. تابع القراءة الرقمية على الجهاز.', 'Probe immersed in the solution. Read the digital meter value.')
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
        t('تم سكب الحمض والقاعدة وخلطهما، وقراءة pH بالمسبار.', 'Acid and base mixed, and mixture pH measured with the probe.'),
      );
      triggerEncourage('encourage-measure-probe', 'happy');
    } else {
      setFeedback(
        t('تم خلط المحلولين. أدخل المسبار الآن لقياس الناتج ومقارنته بتوقعك.', 'Solutions mixed. Insert the pH probe to measure and compare with your prediction.'),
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
    const calc = computeTitrationDrop(ac, av, bc, added, ml);
    if (!calc) return;
    setRun(true);
    setAdded(calc.nextAdded);
    setDropTick(t => t + 1);
    setSamples(s => [...s.filter(p => Math.abs(p.v - calc.nextAdded) > 1e-6), { v: calc.nextAdded, ph: calc.ph }]);
    setSelectedPoint({ v: calc.nextAdded, ph: calc.ph, source: 'recorded' });
    setAnswer('');
    triggeredEventsRef.current.delete('encourage-correct');
    triggeredEventsRef.current.delete('hint-titrate');
    triggeredEventsRef.current.delete('encourage-complete');
    setFeedback(
      calc.nextAdded >= calc.eq
        ? t(
            'وصلت إلى منطقة التكافؤ أو تجاوزتها. افحص جدول القراءات والمنحنى وقدّر حجم التكافؤ للمراجعة.',
            'Reached or passed equivalence region. Inspect the readings table and curve, then submit your equivalence estimate.',
          )
        : t(`أضفت ${fmt(ml)} مل؛ لاحظ تغيّر pH على الشاشة والمنحنى.`, `Added ${fmt(ml)} mL; observe the pH update on the meter and curve.`),
    );
    if (calc.hitEquivalence) {
      triggerEncourage('encourage-titrate-eq', 'celebrate');
    } else if (calc.nextAdded < calc.eq && !triggeredEventsRef.current.has('encourage-titrate-drop')) {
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

  function restoreDefaults() {
    triggeredEventsRef.current.clear();
    setConfig({ ...defaults });
    setRun(false);
    setProbe(false);
    setAdded(0);
    setDropTick(0);
    setSamples([]);
    setSelectedPoint(null);
    setEqEstimate('');
    setEqSubmitted(false);
    setAnswer('');
    setPredictionChoice('');
    setFeedback(t('تمت استعادة القيم الافتراضية للتجربة (25.0 مل 0.10 M HCl + 0.10 M NaOH).', 'Default experiment values restored (25.0 mL 0.10 M HCl + 0.10 M NaOH).'));
  }

  function reset() {
    stopAllSpeech();
    triggeredEventsRef.current.clear();
    setRun(false);
    setProbe(false);
    setAdded(0);
    setDropTick(0);
    setSamples([]);
    setSelectedPoint(null);
    setEqEstimate('');
    setEqSubmitted(false);
    setAnswer('');
    setPredictionChoice('');
    setHypothesis('');
    setNotes('');
    setConclusion('');
    setColor(false);
    setJustSaved(false);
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
      pathwayNext?.onExperimentSaved?.();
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

  const numeric = (label: string, keyName: keyof Config, _min: number, _max: number, _step: string) => (
    <label>
      {label}
      <input
        type="text"
        className="lab-decimal-input"
        value={config[keyName]}
        onChange={e => change(keyName, normalizeDecimalInput(e.target.value))}
        inputMode="decimal"
        dir="ltr"
      />
    </label>
  );

  const isStepAudioActive =
    labAudio.activeId === stepClipId && (labAudio.status === 'speaking' || labAudio.status === 'paused' || labAudio.status === 'loading');

  const isAnyAudioActive =
    labAudio.status === 'speaking' || labAudio.status === 'paused' || labAudio.status === 'loading';

  const visibleFeedback =
    feedback ||
    t(
      'اتبع خطوات التجربة على اليمين، ونفّذ القياس على طاولة المختبر.',
      'Follow the experiment steps and operate the instruments on the bench.',
    );

  // Primary action button logic under center workbench (matches mockup layout)
  const primaryActionLabel =
    mode === 'measure'
      ? probe
        ? t('إخراج المسبار', 'Remove Probe')
        : t('أدخل المسبار', 'Insert Probe')
      : mode === 'neutral'
        ? !run
          ? t('اخلط المحلولين', 'Mix Solutions')
          : !probe
            ? t('أدخل المسبار للقياس', 'Insert Probe to Measure')
            : t('تم القياس بالمسبار ✓', 'Measured ✓')
        : !probe
          ? t('أدخل المسبار لبدء المعايرة', 'Insert Probe to Start')
          : t('أضف قطرة', 'Add Drop');

  const handlePrimaryAction = () => {
    if (mode === 'measure') {
      toggleProbe();
    } else if (mode === 'neutral') {
      if (!run) mix();
      else if (!probe) toggleProbe();
    } else {
      if (!probe) toggleProbe();
      else drop(0.05);
    }
  };

  const primaryDisabled =
    !valid ||
    !reachable ||
    (mode === 'neutral' && run && probe) ||
    (mode === 'titrate' && probe && added >= 50);

  const titrationAddBlocker =
    mode === 'titrate'
      ? getTitrationAddBlocker({ valid, reachable, probe, added, lang })
      : !valid
        ? t('أدخل قيماً صالحة للتركيز والحجم أولًا لتفعيل الأدوات.', 'Enter valid concentration and volume values first.')
        : mode === 'neutral' && run && probe
          ? t('تم خلط المحلولين وقياس الناتج — أكمل الملاحظات أو أعد التجربة لتكرارها.', 'Mixture already measured — complete notes or click Reset.')
          : '';

  const stepperIcons =
    mode === 'measure'
      ? [TestTube2, FlaskConical, LineChartIcon]
      : mode === 'neutral'
        ? [Scale, FlaskConical, LineChartIcon]
        : [TestTube2, Droplets, LineChartIcon];

  return (
    <section className="advanced-lab" dir={isAr ? 'rtl' : 'ltr'} lang={lang} aria-label={data.title[isAr ? 0 : 1]}>
      {/* Studio Top Bar (Mockup-aligned Header & Experiment Tabs) */}
      <div className="lab-studio-topbar">
        <div className="lab-studio-brand">
          <span className="studio-flask-badge" aria-hidden="true">
            <FlaskConical size={20} />
          </span>
          <div>
            <h2>{data.title[isAr ? 0 : 1]}</h2>
            <p className="studio-subline">{t('المختبر الافتراضي • محاكاة دقيقة عند 25°م', 'Virtual Laboratory • 25°C Precision Simulation')}</p>
          </div>
        </div>

        {onSelectMode && (
          <nav className="lab-mode-pills" aria-label={t('التجارب المتقدمة', 'Virtual Lab Experiments')}>
            {LAB_COVERS.map(c => {
              const Icon = c.mode === 'measure' ? TestTube2 : c.mode === 'neutral' ? Scale : Droplets;
              const active = c.mode === mode;
              return (
                <button
                  key={c.mode}
                  type="button"
                  className={`lab-mode-pill ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectMode(c.mode)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{isAr ? c.shortLabelAr : c.shortLabelEn}</span>
                </button>
              );
            })}
          </nav>
        )}

        <div className="lab-heading-controls">
          {onBackToCovers && (
            <button type="button" className="studio-ghost-btn" onClick={onBackToCovers}>
              <Grid size={15} aria-hidden="true" />
              <span>{t('أغلفة التجارب', 'All Covers')}</span>
            </button>
          )}

          <div className="lang-segmented" role="group" aria-label={t('لغة المختبر', 'Lab language')}>
            <button type="button" className={isAr ? 'active' : ''} aria-pressed={isAr} onClick={() => onLangChange('ar')}>
              العربية
            </button>
            <button type="button" className={!isAr ? 'active' : ''} aria-pressed={!isAr} onClick={() => onLangChange('en')}>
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
            {encourageMuted ? t('تشغيل التشجيع', 'Unmute Audio') : t('كتم التشجيع', 'Mute Audio')}
          </button>

          {pathwayNext && (
            <button type="button" className="studio-ghost-btn" onClick={pathwayNext.onReturnToLesson}>
              {isAr ? <ArrowRight size={15} aria-hidden="true" /> : <ArrowLeft size={15} aria-hidden="true" />}
              <span>{t('العودة للدرس', 'Back to Lesson')}</span>
            </button>
          )}
        </div>
      </div>

      {pathwayNext && (
        <PathwayStageBar
          lessonTitle={pathwayNext.lessonTitle}
          currentStage="try"
          completedStages={{
            learn: true,
            ...(pathwayNext.completedStages || {}),
            ...(justSaved || Boolean(store.results[mode]) ? { try: true } : {}),
          }}
          lang={lang}
          onSelectStage={stage => {
            if (stage === 'learn') pathwayNext.onReturnToLesson();
            if (stage === 'check') pathwayNext.onNextStep();
          }}
        />
      )}

      <LabProgress lang={lang} />

      {/* 3-Column Studio Workbench Grid (RTL Desktop: Steps Right | Bench Center | Results Left; Mobile: Steps -> Bench -> Results) */}
      <div className="lab-studio-grid">
        {/* Column 1 (Right on Desktop RTL, 1st on Mobile): Steps & Setup */}
        <aside className="lab-col-steps">
          <div className="lab-panel lab-stepper-card">
            <div className="lab-card-header">
              <FlaskConical size={18} aria-hidden="true" />
              <h3>{t('خطوات التجربة', 'Experiment Steps')}</h3>
            </div>

            <ol className="lab-vertical-stepper">
              {data.stepper.map((labelPair, idx) => {
                const stepNum = (idx + 1) as 1 | 2 | 3;
                const StepIcon = stepperIcons[idx];
                const isActive = currentStep === stepNum;
                const isDone = currentStep > stepNum || (stepNum === 3 && ready);
                return (
                  <li
                    key={stepNum}
                    className={`stepper-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <span className="stepper-num">{isDone ? '✓' : stepNum}</span>
                    <span className="stepper-icon-box" aria-hidden="true">
                      <StepIcon size={17} />
                    </span>
                    <span className="stepper-text">{labelPair[isAr ? 0 : 1]}</span>
                  </li>
                );
              })}
            </ol>

            <div className="stepper-active-hint">
              <span className="step-pill">{t(`الخطوة الحالية: ${currentStep} من ٣`, `Current Step: ${currentStep} of 3`)}</span>
              <p>{stepGuideText}</p>
            </div>
          </div>

          <div className="lab-panel lab-setup-card">
            <div className="lab-setup-head">
              <h3>{t('إعداد التجربة والتوقّع', 'Setup & Prediction')}</h3>
              <button
                type="button"
                className="restore-defaults-btn subtle"
                onClick={restoreDefaults}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>{t('استعادة القيم الافتراضية', 'Restore Defaults')}</span>
              </button>
            </div>

            {mode === 'measure' ? (
              <>
                <label>
                  {t('المحلول', 'Solution')}
                  <select value={config.sample} onChange={e => change('sample', e.target.value)}>
                    <option value="acid">{t('حمض الهيدروكلوريك HCl', 'Hydrochloric Acid HCl')}</option>
                    <option value="base">{t('هيدروكسيد الصوديوم NaOH', 'Sodium Hydroxide NaOH')}</option>
                    <option value="water">{t('ماء نقي', 'Pure Water')}</option>
                    <option value="unknown">{t('عيّنة مجهولة (تحدّي الاكتشاف)', 'Unknown Sample (Mystery Challenge)')}</option>
                  </select>
                </label>

                {config.sample === 'unknown' ? (
                  <div className="lab-preset-row" role="group" aria-label={t('اختيار العيّنة المجهولة', 'Select unknown sample')}>
                    {UNKNOWN_PH_SAMPLES.map(u => (
                      <button
                        key={u.id}
                        type="button"
                        className={(config.unknownPreset ?? 0) === u.id ? 'active' : ''}
                        onClick={() => change('unknownPreset', u.id)}
                      >
                        {isAr ? u.labelAr : u.labelEn}
                      </button>
                    ))}
                  </div>
                ) : (
                  config.sample !== 'water' &&
                  numeric(t('التركيز (مول/لتر)', 'Concentration (mol/L)'), 'ac', 1e-9, 1, 'any')
                )}

                {numeric(t('حجم العينة (مل)', 'Sample Volume (mL)'), 'av', 1, 250, '1')}

                <div className="prediction-choice-block">
                  <span>{t('توقّع تصنيف المحلول قبل القياس:', 'Predict Solution Classification:')}</span>
                  <div className="prediction-choice-row" role="group" aria-label={t('توقّع التصنيف', 'Predict classification')}>
                    {(
                      [
                        { id: 'acid', ar: 'حمضي', en: 'Acidic' },
                        { id: 'neutral', ar: 'متعادل', en: 'Neutral' },
                        { id: 'base', ar: 'قاعدي', en: 'Basic' },
                      ] as const
                    ).map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        className={predictionChoice === opt.id ? 'active' : ''}
                        onClick={() => setPredictionChoice(opt.id)}
                      >
                        {isAr ? opt.ar : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                {mode === 'neutral' && (
                  <div className="lab-preset-block">
                    <span>{t('سيناريوهات سريعة:', 'Quick Scenarios:')}</span>
                    <div className="lab-preset-row">
                      <button type="button" onClick={() => applyNeutralScenario('diff-conc')}>
                        {t('أحجام متساوية وتراكيز مختلفة', 'Equal Vol., Diff. Conc.')}
                      </button>
                      <button type="button" onClick={() => applyNeutralScenario('equal-eq')}>
                        {t('تعادل تام (1:1)', 'Exact Neutral (1:1)')}
                      </button>
                      <button type="button" onClick={() => applyNeutralScenario('excess-base')}>
                        {t('فائض قاعدة', 'Excess Base')}
                      </button>
                    </div>
                  </div>
                )}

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
                <div className="setup-pair-grid">
                  {numeric(t('تركيز الحمض (مول/لتر)', 'Acid Conc. (M)'), 'ac', 1e-9, 1, 'any')}
                  {numeric(t('حجم الحمض (مل)', 'Acid Vol. (mL)'), 'av', 1, 250, '1')}
                </div>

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
                <div className="setup-pair-grid">
                  {numeric(t('تركيز القاعدة (مول/لتر)', 'Base Conc. (M)'), 'bc', 1e-9, 1, 'any')}
                  {mode === 'neutral' && numeric(t('حجم القاعدة (مل)', 'Base Vol. (mL)'), 'bv', 1, 250, '1')}
                </div>

                {mode === 'neutral' && (
                  <div className="prediction-choice-block">
                    <span>{t('توقّع المتفاعل الفائض قبل الخلط:', 'Predict Excess Reactant Before Mixing:')}</span>
                    <div className="prediction-choice-row" role="group" aria-label={t('توقّع المتفاعل الفائض', 'Predict excess reactant')}>
                      {(
                        [
                          { id: 'acid', ar: 'فائض حمض', en: 'Excess Acid' },
                          { id: 'neutral', ar: 'لا فائض (متعادل)', en: 'No Excess (Neutral)' },
                          { id: 'base', ar: 'فائض قاعدة', en: 'Excess Base' },
                        ] as const
                      ).map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          className={predictionChoice === opt.id ? 'active' : ''}
                          onClick={() => setPredictionChoice(opt.id)}
                        >
                          {isAr ? opt.ar : opt.en}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <label className="setup-hypothesis-field">
              {mode === 'neutral'
                ? t('توقّعك قبل الخلط (الفرضية)', 'Your Prediction Before Mixing')
                : mode === 'titrate'
                  ? t('توقّع حجم التكافؤ والفرضية (٨ أحرف+)', 'Predict Equivalence Volume & Hypothesis (8+ chars)')
                  : t('الفرضية قبل التجربة (٨ أحرف+)', 'Hypothesis Before Running (8+ chars)')}
              <textarea
                rows={2}
                value={hypothesis}
                onChange={e => setHypothesis(e.target.value)}
                placeholder={
                  mode === 'neutral'
                    ? t('أتوقع أن يكون الناتج حمضياً / متعادلاً / قاعدياً لأن…', 'I expect the mixture to be acidic/neutral/basic because…')
                    : mode === 'titrate'
                      ? t('أتوقع أن يقع التكافؤ عند 25 مل لأن CₐVₐ = CᵦVᵦ…', 'I predict equivalence at 25.0 mL because CₐVₐ = CᵦVᵦ…')
                      : t('أتوقع أن… لأن…', 'I predict that… because…')
                }
              />
            </label>

            {!valid && (
              <div role="alert" className="lab-error">
                <p>
                  {t(
                    'أدخل قيماً صالحة: التركيز من 10⁻⁹ إلى 1 مول/لتر، والحجم من 1 إلى 250 مل.',
                    'Enter valid values: concentration 10⁻⁹–1 M, volume 1–250 mL.',
                  )}
                </p>
                <button type="button" className="restore-defaults-btn" onClick={restoreDefaults}>
                  {t('استعادة القيم الافتراضية', 'Restore Defaults')}
                </button>
              </div>
            )}
            {valid && !reachable && (
              <div role="alert" className="lab-error">
                <p>{getOutOfRangeBuretteGuidance(eq, lang)}</p>
                <button type="button" className="restore-defaults-btn" onClick={restoreDefaults}>
                  {t('استعادة القيم الافتراضية', 'Restore Defaults')}
                </button>
              </div>
            )}

            <label className="lab-toggle">
              <input type="checkbox" checked={color} onChange={e => handleColorToggle(e.target.checked)} />
              {t('تلوين توضيحي للكاشف بحسب pH', 'Illustrative pH indicator color cue')}
            </label>
          </div>
        </aside>

        {/* Column 2 (Center on Desktop, 2nd on Mobile): Workbench + Action Buttons + Listen */}
        <div className="lab-col-bench">
          <LabBench
            mode={mode}
            lang={lang}
            active={run}
            volume={mode === 'measure' ? av : av + (mode === 'neutral' && run ? bv : mode === 'titrate' ? added : 0)}
            added={added}
            dropTick={dropTick}
            probe={probe}
            disabled={!valid || !reachable}
            onProbe={toggleProbe}
            onMix={mix}
            onDrop={() => drop(0.05)}
            ph={ph}
            indicator={color}
            acidFormula={acidMaterials.find(a => a.id === config.acid)!.formula}
            baseFormula={baseMaterials.find(b => b.id === config.base)!.formula}
            sampleKind={config.sample}
          />

          {/* Big Primary Action + Listen to Instructions (Matching Mockup Bottom Bar) */}
          <div className="bench-primary-controls">
            <button
              type="button"
              className="bench-cta-primary"
              disabled={primaryDisabled}
              onClick={handlePrimaryAction}
            >
              {mode === 'titrate' ? (
                <Droplets size={20} aria-hidden="true" />
              ) : (
                <FlaskConical size={20} aria-hidden="true" />
              )}
              <span>{primaryActionLabel}</span>
            </button>

            {!isStepAudioActive ? (
              <button type="button" className="bench-cta-audio" onClick={playStepGuide}>
                <Volume2 size={20} aria-hidden="true" />
                <span>{t('استمع للتعليمات', 'Listen to Instructions')}</span>
              </button>
            ) : (
              <div className="bench-audio-playback-group">
                <button type="button" className="bench-cta-audio active" onClick={labAudio.pause}>
                  {labAudio.status === 'paused' ? (
                    <>
                      <Play size={16} aria-hidden="true" /> {t('استئناف', 'Resume')}
                    </>
                  ) : (
                    <>
                      <Pause size={16} aria-hidden="true" /> {t('إيقاف مؤقت', 'Pause')}
                    </>
                  )}
                </button>
                <button type="button" className="audio-ctrl-btn" onClick={labAudio.stop} aria-label={t('إيقاف الصوت', 'Stop audio')}>
                  <Square size={14} aria-hidden="true" />
                </button>
                <button type="button" className="audio-ctrl-btn" onClick={playStepGuide} aria-label={t('إعادة التعليمات', 'Replay')}>
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="instrument-actions secondary-actions">
            {mode !== 'measure' && (
              <button
                type="button"
                className={mode === 'titrate' && !probe ? 'probe-prompt-btn' : ''}
                disabled={!valid || !reachable}
                onClick={toggleProbe}
              >
                {probe ? t('إخراج المسبار', 'Remove Probe') : t('إدخال المسبار', 'Insert Probe')}
              </button>
            )}
            {mode === 'titrate' && (
              <>
                <button
                  type="button"
                  disabled={!valid || !reachable || !probe || added >= 50}
                  onClick={() => drop(0.05)}
                >
                  {t('أضف قطرة (0.05 مل)', 'Add Drop (0.05 mL)')}
                </button>
                <button
                  type="button"
                  disabled={!valid || !reachable || !probe || added >= 50}
                  onClick={() => drop(1)}
                >
                  {t('إضافة 1 مل', 'Add 1 mL')}
                </button>
              </>
            )}
            <button type="button" onClick={reset}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>{t('إعادة التجربة', 'Reset Experiment')}</span>
            </button>
            {labAudio.voiceNotice && (
              <span className="inline-audio-notice" role="status">
                {labAudio.voiceNotice}
              </span>
            )}
          </div>

          {titrationAddBlocker && (
            <div className="lab-blocker-note" role="status">
              <strong>{t('توضيح التفعيل:', 'Action Requirement:')}</strong> <span>{titrationAddBlocker}</span>
            </div>
          )}

          <div className="lab-live" role="status" aria-live="polite">
            {visibleFeedback}
          </div>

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
                    <RotateCcw size={14} aria-hidden="true" /> {t('تشغيل الصوت', 'Play Audio')}
                  </button>
                  {isAnyAudioActive && (
                    <button type="button" className="audio-ctrl-btn" onClick={labAudio.stop}>
                      {t('إيقاف', 'Stop')}
                    </button>
                  )}
                  {encourageMuted && (
                    <small className="muted-badge">{t('الصوت مكتوم (النص ظاهر)', 'Muted (text shown)')}</small>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Column 3 (Left on Desktop RTL, 3rd on Mobile): Readings, Comparison & Chart/Table */}
        <aside className="lab-col-results">
          {/* Live pH + Volume Cards */}
          <div className="lab-readouts compact-readouts">
            <div>
              <span>{t('الرقم الهيدروجيني (pH)', 'Measured pH')}</span>
              <strong data-testid="lab-ph">{measured ? ph.toFixed(2) : '—'}</strong>
              <small>
                {measured ? phClassLabel(phClass(ph), lang) : t('أجرِ التجربة وأدخل المسبار', 'Run & insert probe')}
              </small>
            </div>
            <div>
              <span>
                {mode === 'titrate' ? t('حجم القاعدة المضاف', 'Base Added') : t('حجم المحلول', 'Solution Volume')}
              </span>
              <strong>
                {valid ? fmt(mode === 'titrate' ? added : mode === 'neutral' && run ? av + bv : av) : '—'}{' '}
                <small>{t('مل', 'mL')}</small>
              </strong>
              <small>{t('درجة الحرارة: 25°م', '25°C • 1 atm')}</small>
            </div>
          </div>

          {/* pH Ruler */}
          <div className="lab-panel compact-ruler-card">
            <div className="ph-ruler" aria-label={t('مقياس الرقم الهيدروجيني من 0 إلى 14', 'Reference pH scale from 0 to 14')}>
              <div />
              {[0, 2, 4, 6, 7, 8, 10, 12, 14].map(v => (
                <span key={v} style={{ left: `${(v / 14) * 100}%` }}>
                  {v}
                </span>
              ))}
              {measured && <b style={{ left: `${(Math.max(0, Math.min(14, ph)) / 14) * 100}%` }}>▼</b>}
            </div>
          </div>

          {/* MEASURE: Prediction vs. Measured pH & Mystery Sample Reveal */}
          {mode === 'measure' && (
            <div className="lab-panel comparison-card">
              <div className="lab-card-header">
                <TestTube2 size={17} aria-hidden="true" />
                <h3>{t('التوقّع مقابل قراءة pH', 'Prediction vs. pH Reading')}</h3>
              </div>

              <div className="prediction-vs-actual">
                <div className="compare-box prediction">
                  <span className="compare-label">{t('توقّعك المبدئي', 'Your Prediction')}</span>
                  <p>
                    {predictionChoice
                      ? predictionChoice === 'acid'
                        ? t('حمضي (pH < 7)', 'Acidic (pH < 7)')
                        : predictionChoice === 'base'
                          ? t('قاعدي (pH > 7)', 'Basic (pH > 7)')
                          : t('متعادل (pH = 7)', 'Neutral (pH = 7)')
                      : hypothesis.trim()
                        ? hypothesis
                        : t('اختر توقعك من قائمة الإعداد على اليمين.', 'Choose a prediction in Setup before probing.')}
                  </p>
                </div>
                <div className="compare-box actual">
                  <span className="compare-label">{t('القراءة المقاسة', 'Measured Reading')}</span>
                  {measured ? (
                    <>
                      <p>
                        <strong dir="ltr">pH = {ph.toFixed(2)}</strong> • {phClassLabel(phClass(ph), lang)}
                      </p>
                      {predictionChoice && (
                        <small className={
                          (predictionChoice === 'acid' && phClass(ph) === 'حمضي') ||
                          (predictionChoice === 'base' && phClass(ph) === 'قاعدي') ||
                          (predictionChoice === 'neutral' && phClass(ph) === 'متعادل')
                            ? 'match-ok'
                            : 'match-diff'
                        }>
                          {(predictionChoice === 'acid' && phClass(ph) === 'حمضي') ||
                          (predictionChoice === 'base' && phClass(ph) === 'قاعدي') ||
                          (predictionChoice === 'neutral' && phClass(ph) === 'متعادل')
                            ? t('✓ طابقت توقعك!', '✓ Matches your prediction!')
                            : t('✗ خالفت توقعك؛ راجع قيمة pH.', '✗ Differs from prediction; check pH.')}
                        </small>
                      )}
                      {unknownSpec && answer !== '' && (
                        <div className="unknown-reveal-note">
                          <strong>{t('هوية العيّنة:', 'Sample Identity:')}</strong>{' '}
                          <ChemText text={isAr ? unknownSpec.revealedAr : unknownSpec.revealedEn} />
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="muted-line">{t('أدخل المسبار لعرض القراءة والتحقق من توقعك…', 'Insert the probe to measure and check your prediction…')}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* NEUTRALIZATION: Side-by-side Prediction vs Measured Result with Mole Counts */}
          {mode === 'neutral' && (
            <div className="lab-panel comparison-card">
              <div className="lab-card-header">
                <Scale size={17} aria-hidden="true" />
                <h3>{t('التوقّع مقابل النتيجة الفعلية (المولات)', 'Prediction vs. Actual Moles & Result')}</h3>
              </div>

              <div className="prediction-vs-actual">
                <div className="compare-box prediction">
                  <span className="compare-label">{t('توقّعك للفائض', 'Your Excess Prediction')}</span>
                  <p>
                    {predictionChoice
                      ? predictionChoice === 'acid'
                        ? t('فائض حمض (المزيج حمضي)', 'Excess Acid (Acidic)')
                        : predictionChoice === 'base'
                          ? t('فائض قاعدة (المزيج قاعدي)', 'Excess Base (Basic)')
                          : t('لا فائض — تعادل تام', 'No Excess — Neutral')
                      : hypothesis.trim()
                        ? hypothesis
                        : t('اختر المتفاعل الفائض المتوقع أو اكتب فرضيتك.', 'Select expected excess reactant or write your hypothesis.')}
                  </p>
                </div>
                <div className="compare-box actual">
                  <span className="compare-label">{t('النتيجة المقاسة بالمولات', 'Actual Mole Result')}</span>
                  {measured && result ? (
                    <>
                      <p>
                        <strong dir="ltr">pH = {ph.toFixed(2)}</strong> • {phClassLabel(phClass(ph), lang)}
                      </p>
                      <small dir="ltr">
                        n(H⁺) = {fmt(result.acidMol)} mol · n(OH⁻) = {fmt(result.baseMol)} mol
                      </small>
                      <small>
                        {result.excessMol === 0
                          ? t('تساوت المولات (لا فائض)', 'Equal moles (no excess)')
                          : result.excessMol > 0
                            ? t(`فائض حمض: ${fmt(Math.abs(result.excessMol))} مول`, `Excess acid: ${fmt(Math.abs(result.excessMol))} mol`)
                            : t(`فائض قاعدة: ${fmt(Math.abs(result.excessMol))} مول`, `Excess base: ${fmt(Math.abs(result.excessMol))} mol`)}
                      </small>
                      {predictionChoice && (
                        <small className={
                          (predictionChoice === 'acid' && result.excessMol > 0) ||
                          (predictionChoice === 'base' && result.excessMol < 0) ||
                          (predictionChoice === 'neutral' && result.excessMol === 0)
                            ? 'match-ok'
                            : 'match-diff'
                        }>
                          {(predictionChoice === 'acid' && result.excessMol > 0) ||
                          (predictionChoice === 'base' && result.excessMol < 0) ||
                          (predictionChoice === 'neutral' && result.excessMol === 0)
                            ? t('✓ تطابق توقعك مع حساب المولات (n = C × V)!', '✓ Your prediction matched the mole calculation (n = C × V)!')
                            : t('✗ اختلف الناتج عن توقعك: قارن مولات الحمض والقاعدة أعلاه.', '✗ Result differed: compare acid vs. base moles above.')}
                        </small>
                      )}
                    </>
                  ) : (
                    <p className="muted-line">{t('بانتظار الخلط وإدخال المسبار…', 'Waiting for mix & probe…')}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TITRATION: Interactive Curve + Equivalence Estimate Review + Live Table */}
          {mode === 'titrate' && (
            <>
              <div className="lab-panel chart-card">
                <div className="lab-card-header">
                  <LineChartIcon size={17} aria-hidden="true" />
                  <h3>{t('منحنى المعايرة', 'Titration Curve')}</h3>
                </div>
                <div className="titration-chart" dir="ltr">
                  <ResponsiveContainer width="100%" height={235}>
                    <LineChart
                      data={curve}
                      margin={{ top: 14, right: 16, left: -12, bottom: 20 }}
                      onClick={(state: { activePayload?: { payload?: { v: number; ph: number; reading?: number } }[] } | null) => {
                        const pt = state?.activePayload?.[0]?.payload;
                        if (pt) {
                          setSelectedPoint({
                            v: pt.v,
                            ph: pt.reading ?? pt.ph,
                            source: pt.reading !== undefined ? 'recorded' : 'curve',
                          });
                        }
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#64748b38" />
                      <XAxis
                        dataKey="v"
                        type="number"
                        domain={[0, Math.min(50, Math.max(2, eq * 2, added + 2))]}
                        allowDataOverflow
                        tick={{ fontSize: 11 }}
                        label={{ value: t('الحجم المضاف (مل)', 'Added (mL)'), position: 'bottom', offset: 2, fontSize: 11 }}
                      />
                      <YAxis domain={[0, 14]} tick={{ fontSize: 11 }} width={34} />
                      <Tooltip
                        labelFormatter={v => `${Number(v).toFixed(2)} ${t('مل', 'mL')}`}
                        formatter={(value: number, name: string) => [
                          value.toFixed(2),
                          name === 'ph' ? t('منحنى المعايرة', 'Curve pH') : t('قراءة مسجلة', 'Recorded pH'),
                        ]}
                      />
                      <Line type="linear" dataKey="ph" stroke="#0d9488" strokeWidth={2.4} dot={false} isAnimationActive={false} />
                      {eqSubmitted && valid && eq <= 50 && (
                        <ReferenceLine
                          x={eq}
                          stroke="#7c3aed"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          label={{ value: t(`التكافؤ (${fmt(eq)})`, `Eq. (${fmt(eq)})`), fill: '#6d28d9', fontSize: 11 }}
                        />
                      )}
                      {samples.length > 0 && (
                        <Line
                          data={samples}
                          type="linear"
                          dataKey="ph"
                          name={t('قراءة مسجلة', 'Recorded Reading')}
                          stroke="transparent"
                          dot={(props: { cx?: number; cy?: number; payload?: { v: number; ph: number }; index?: number }) => {
                            if (props.cx === undefined || props.cy === undefined || !props.payload) return <g key={props.index} />;
                            const pt = props.payload;
                            const isSel = selectedPoint && Math.abs(selectedPoint.v - pt.v) < 1e-6;
                            return (
                              <circle
                                key={`dot-${pt.v}`}
                                cx={props.cx}
                                cy={props.cy}
                                r={isSel ? 6 : 4.5}
                                fill={isSel ? '#0284c7' : '#f97316'}
                                stroke="#ffffff"
                                strokeWidth={1.5}
                                style={{ cursor: 'pointer' }}
                                onClick={e => {
                                  e.stopPropagation();
                                  setSelectedPoint({ v: pt.v, ph: pt.ph, source: 'recorded' });
                                }}
                              />
                            );
                          }}
                          isAnimationActive={false}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {selectedPoint ? (
                  <div className="chart-point-inspector" role="status">
                    <strong>{t('النقطة المحددة على المنحنى:', 'Selected Curve Point:')}</strong>{' '}
                    <span>
                      {selectedPoint.v.toFixed(2)} {t('مل', 'mL')} • pH = {selectedPoint.ph.toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <p className="lab-small">
                    {t('انقر على أي نقطة على المنحنى لمعاينة الحجم وpH.', 'Click any point on the curve to inspect volume & pH.')}
                  </p>
                )}

                {/* Equivalence Volume Estimate & Reveal */}
                <div className="eq-estimate-box">
                  <label>
                    {t('قدّر حجم نقطة التكافؤ من القفزة (مل)', 'Estimate Equivalence Volume from Jump (mL)')}
                    <div className="eq-estimate-row">
                      <input
                        type="text"
                        className="lab-decimal-input"
                        inputMode="decimal"
                        dir="ltr"
                        value={eqEstimate}
                        onChange={e => {
                          setEqEstimate(normalizeDecimalInput(e.target.value));
                          setEqSubmitted(false);
                        }}
                        placeholder={t('مثال: 25.0', 'e.g. 25.0')}
                      />
                      <button
                        type="button"
                        className="primary"
                        disabled={!valid || !eqEstimate.trim()}
                        onClick={() => setEqSubmitted(true)}
                      >
                        {t('تحقّق وراجع', 'Check & Review')}
                      </button>
                    </div>
                  </label>

                  {eqEval && eqEval.valid && (
                    <div className="eq-review-wrap">
                      <p className={eqEval.accurate ? 'lab-success' : 'lab-error'} role="status">
                        {eqEval.accurate
                          ? t(
                              `✓ تقدير دقيق! قدّرت ${fmt(eqEval.estimate)} مل والتكافؤ النظري ${fmt(eqEval.actualEq)} مل — ظهر خط التكافؤ على المنحنى.`,
                              `✓ Accurate estimate (${fmt(eqEval.estimate)} mL vs ${fmt(eqEval.actualEq)} mL). Equivalence line revealed on curve.`,
                            )
                          : t(
                              `تقديرك ${fmt(eqEval.estimate)} مل، والتكافؤ النظري ${fmt(eqEval.actualEq)} مل (من C₁V₁ = C₂V₂). راجع خط التكافؤ الظاهر على المنحنى.`,
                              `Your estimate: ${fmt(eqEval.estimate)} mL; theoretical: ${fmt(eqEval.actualEq)} mL (C₁V₁ = C₂V₂). Review line on curve.`,
                            )}
                      </p>

                      <div className="eq-endpoint-compare" role="note">
                        <strong>
                          {t(
                            'الفرق العلمي: نقطة التكافؤ مقابل نقطة النهاية',
                            'Scientific Distinction: Equivalence Point vs. Endpoint',
                          )}
                        </strong>
                        <p>
                          <ChemText
                            text={t(
                              `• نقطة التكافؤ (Equivalence Point): لحظة نظرية يتساوى فيها عدد مولات الحمض والقاعدة تمامًا وفق المعادلة الموزونة (${saltEquation(config.acid, config.base)}، أي n(H⁺) = n(OH⁻) عند ${fmt(eq)} مل وpH = 7.0).`,
                              `• Equivalence Point: Theoretical stoichiometric point where moles of acid and base match the balanced equation (${saltEquation(config.acid, config.base)}, i.e. n(H⁺) = n(OH⁻) at ${fmt(eq)} mL and pH = 7.0).`,
                            )}
                          />
                        </p>
                        <p>
                          <ChemText
                            text={t(
                              '• نقطة النهاية (Endpoint): اللحظة العملية التي نرصد فيها تغيّر لون الكاشف المفاجئ في الدورق، لذا نختار كاشفًا يتغيّر لونه داخل القفزة العمودية الحادة للمنحنى.',
                              '• Endpoint: Experimental moment when the indicator noticeably changes color in the flask, chosen to fall within the steep vertical curve jump.',
                            )}
                          />
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Readings Table */}
              <div className="lab-panel table-card">
                <div className="lab-card-header">
                  <h3>{t(`جدول القراءات (${samples.length})`, `Readings Table (${samples.length})`)}</h3>
                </div>
                {samples.length > 0 ? (
                  <div className="reading-table">
                    <table>
                      <thead>
                        <tr>
                          <th>{t('رقم', '#')}</th>
                          <th>{t('الحجم المضاف (مل)', 'Added (mL)')}</th>
                          <th>pH</th>
                        </tr>
                      </thead>
                      <tbody>
                        {samples.map((s, i) => {
                          const activeRow = selectedPoint && Math.abs(selectedPoint.v - s.v) < 1e-6;
                          return (
                            <tr
                              key={`${s.v}-${i}`}
                              className={activeRow ? 'active-row' : ''}
                              onClick={() => setSelectedPoint({ v: s.v, ph: s.ph, source: 'recorded' })}
                            >
                              <td>{i + 1}</td>
                              <td>{s.v.toFixed(2)}</td>
                              <td>{s.ph.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="lab-small">
                    {t('أدخل المسبار وأضف قطرات لتسجيل قراءاتك هنا فوراً.', 'Insert the probe and add drops to populate live readings here.')}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Ionic & Stoichiometric Scientific Details (All modes) */}
          <div className="lab-panel lab-results">
            <h3>{t('التحليل العلمي والأيوني', 'Scientific & Ionic Analysis')}</h3>
            {measured ? (
              <>
                <p>
                  {t('المحلول', 'Solution is')} <strong>{phClassLabel(phClass(ph), lang)}</strong>:{' '}
                  {Math.abs(ph - 7) < 1e-8
                    ? t('تساوت تراكيز الهيدرونيوم والهيدروكسيد.', 'Hydronium and hydroxide concentrations are equal.')
                    : ph < 7
                      ? t('تركيز أيونات الهيدرونيوم أكبر من الهيدروكسيد.', '[H₃O⁺] is greater than [OH⁻].')
                      : t('تركيز أيونات الهيدروكسيد أكبر من الهيدرونيوم.', '[OH⁻] is greater than [H₃O⁺].')}
                </p>
                <dl>
                  <dt>{t('تركيز H₃O⁺', '[H₃O⁺] (M)')}</dt>
                  <dd dir="ltr">{(10 ** -ph).toExponential(3)}</dd>
                  <dt>{t('تركيز OH⁻', '[OH⁻] (M)')}</dt>
                  <dd dir="ltr">{(1e-14 / 10 ** -ph).toExponential(3)}</dd>
                </dl>
                {mode !== 'measure' && result && (
                  <>
                    <p dir="ltr" className="chemical-equation">
                      {saltEquation(config.acid, config.base)}
                    </p>
                    <dl>
                      <dt>{t('مولات الحمض', 'Acid Moles')}</dt>
                      <dd>{fmt(result.acidMol)} {t('مول', 'mol')}</dd>
                      <dt>{t('مولات القاعدة', 'Base Moles')}</dt>
                      <dd>{fmt(result.baseMol)} {t('مول', 'mol')}</dd>
                      <dt>{t('المستهلكة', 'Reacted')}</dt>
                      <dd>{fmt(result.reactedMol)} {t('مول', 'mol')}</dd>
                      <dt>{t('الفائض', 'Excess')}</dt>
                      <dd>
                        {result.excessMol === 0
                          ? t('لا فائض', 'None')
                          : `${result.excessMol > 0 ? t('حمض', 'Acid') : t('قاعدة', 'Base')}: ${fmt(Math.abs(result.excessMol))}`}
                      </dd>
                    </dl>
                  </>
                )}
              </>
            ) : (
              <p className="lab-small">
                {t('نفّذ التجربة وأدخل المسبار لعرض التراكيز وتحليل المولات.', 'Run the experiment and insert the probe to display ion and mole data.')}
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Notebook & Assessment Section (Preserved completely) */}
      <section className="lab-panel lab-notebook">
        <h3>{t('دفتر الطالب والتقويم', 'Student Notebook & Assessment')}</h3>
        <div className="notebook-fields">
          <label>
            {t('الفرضية / التوقّع (٨ أحرف على الأقل)', 'Hypothesis (at least 8 chars)')}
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
            {mode === 'neutral'
              ? t('الاستنتاج والتعليل بالفائض (٨ أحرف على الأقل)', 'Conclusion & Excess Justification (at least 8 chars)')
              : t('الاستنتاج (٨ أحرف على الأقل)', 'Conclusion (at least 8 chars)')}
            <textarea
              value={conclusion}
              onChange={e => setConclusion(e.target.value)}
              placeholder={
                mode === 'neutral'
                  ? t('تدعم النتائج توقعي أو تخالفه بناءً على الفائض المولي لأن…', 'Results match or differ from my prediction based on excess moles because…')
                  : t('تدعم النتائج فرضيتي أو تخالفها لأن…', 'The results support or refute my hypothesis because…')
              }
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
            `لإكمال التجربة: نفّذ القياس، وأجب إجابة صحيحة، واكتب الفرضية والملاحظات والاستنتاج (٨ أحرف لكل منها)${mode === 'titrate' ? '، واعبر نقطة التكافؤ' : ''}.`,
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

        {!ready && saveBlockers.length > 0 && (
          <div className="save-blockers-box" role="status" aria-live="polite">
            <strong>{t('لماذا زر الحفظ معطّل حاليًا؟ أكمل التالي:', 'Why Save is disabled — complete the following:')}</strong>
            <ul>
              {saveBlockers.map(reason => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
        )}

        {storageError && (
          <p role="alert" className="lab-error">
            {t(
              'تعذر الحفظ في المتصفح. تحقق من إتاحة التخزين المحلي أو اطبع التقرير قبل المغادرة.',
              'Browser storage failed. Check local storage permissions or print your report.',
            )}
          </p>
        )}

        {store.results[mode] && (
          <div className="saved-report-card" role="status">
            <div className="saved-report-head">
              <div>
                <span className="lab-badge">✦ {data.badge[isAr ? 0 : 1]}</span>
                <h4>
                  {justSaved
                    ? t('تم حفظ تقرير التجربة وشارة الإنجاز بنجاح', 'Experiment Report & Badge Saved')
                    : t('التقرير المخبري المحفوظ', 'Saved Lab Report')}
                </h4>
              </div>
              <small>
                {new Date(store.results[mode]!.date).toLocaleString(isAr ? 'ar' : 'en-US', { timeZone: 'Asia/Dubai' })}
              </small>
            </div>
            <div className="saved-report-grid">
              <div>
                <span>{t('الرقم الهيدروجيني (pH)', 'Recorded pH')}</span>
                <strong>{store.results[mode]!.ph.toFixed(2)}</strong>
              </div>
              <div>
                <span>{t('تصنيف النتيجة', 'Classification')}</span>
                <strong>{phClassLabel(store.results[mode]!.classification, lang)}</strong>
              </div>
              {mode === 'titrate' && (
                <div>
                  <span>{t('حجم القاعدة المضاف', 'Base Added')}</span>
                  <strong>{fmt(store.results[mode]!.added)} {t('مل', 'mL')}</strong>
                </div>
              )}
              <div>
                <span>{t('اسم الطالب', 'Student')}</span>
                <strong>{student || t('زائر', 'Guest')}</strong>
              </div>
            </div>
            <div className="saved-report-notes">
              <p><strong>{t('الفرضية:', 'Hypothesis:')}</strong> {store.results[mode]!.hypothesis}</p>
              <p><strong>{t('الملاحظات:', 'Notes:')}</strong> {store.results[mode]!.notes}</p>
              <p><strong>{t('الاستنتاج:', 'Conclusion:')}</strong> {store.results[mode]!.conclusion}</p>
            </div>
            <div className="saved-report-actions">
              <button type="button" onClick={restore}>
                {t('استعادة هذا التقرير على الطاولة', 'Load Saved Run on Bench')}
              </button>
              <button type="button" onClick={() => window.print()}>
                {t('طباعة التقرير', 'Print Report')}
              </button>
              {onOpenDashboard && (
                <button type="button" className="primary" onClick={onOpenDashboard}>
                  {t('عرض الشارة والتقرير في لوحتي', 'View Badge in My Dashboard')}
                </button>
              )}
            </div>
          </div>
        )}

        {pathwayNext && (justSaved || Boolean(store.results[mode])) && (
          <div className="lab-success pathway-next-box">
            <p className="pathway-next-title">
              {t(`الخطوة التالية في مسار «${pathwayNext.lessonTitle}» جاهزة:`, `Next step ready for "${pathwayNext.lessonTitle}":`)}
            </p>
            <div className="pathway-next-actions">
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
            'محاليل مائية مثالية عند 25°م. الحموض HCl وHNO₃ والقواعد NaOH وKOH قوية أحادية التكافؤ ومتأينة كلياً. القراءات المعروضة محسوبة فورياً من معادلات الاتزان وحفظ المولات.',
            'Ideal aqueous solutions at 25°C. HCl, HNO₃, NaOH, and KOH are strong monoprotic electrolytes with complete dissociation.',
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
          {t('النتيجة:', 'Result:')} pH = {measured ? ph.toFixed(2) : t('لم يُقَس', 'Not measured')} •{' '}
          {measured ? phClassLabel(phClass(ph), lang) : ''}
        </p>
      </section>
    </section>
  );
}
