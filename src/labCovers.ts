import { equivalenceVolume, neutralize } from './labScience';

export type DevelopedLabMode = 'measure' | 'neutral' | 'titrate';

export interface LabCoverMeta {
  mode: DevelopedLabMode;
  labIndex: 0 | 2 | 3;
  titleAr: string;
  titleEn: string;
  shortLabelAr: string;
  shortLabelEn: string;
  subtitleAr: string;
  subtitleEn: string;
  toolsAr: string;
  toolsEn: string;
  badgeAr: string;
  badgeEn: string;
  imageFile: string;
}

export const LAB_COVERS: LabCoverMeta[] = [
  {
    mode: 'measure',
    labIndex: 0,
    titleAr: 'قياس الحموضة (pH)',
    titleEn: 'Measuring pH',
    shortLabelAr: 'قياس الحموضة',
    shortLabelEn: 'pH Measure',
    subtitleAr: 'اغمر مسبار القياس في المحلول، اقرأ الشاشة الرقمية وحدد تصنيفه على مقياس 0–14.',
    subtitleEn: 'Dip the digital probe into the sample, read the pH meter, and classify the solution on the 0–14 scale.',
    toolsAr: 'مسبار رقمي + كأس عينة + مقياس pH',
    toolsEn: 'Digital Probe + Sample Beaker + pH Scale',
    badgeAr: 'مستكشف الحموضة',
    badgeEn: 'pH Explorer',
    imageFile: 'cover-measure.webp',
  },
  {
    mode: 'neutral',
    labIndex: 2,
    titleAr: 'تفاعلات التعادل',
    titleEn: 'Neutralization Reactions',
    shortLabelAr: 'التعادل',
    shortLabelEn: 'Neutralization',
    subtitleAr: 'اسكب الحمض والقاعدة في كأس الخلط، وقارن توقعك بالنتيجة الفعلية والفائض المولي.',
    subtitleEn: 'Mix strong acid and base in the beaker, then compare your prediction with actual pH and excess moles.',
    toolsAr: 'دورق حمض + دورق قاعدة + كأس خلط + مسبار',
    toolsEn: 'Acid & Base Flasks + Mixing Beaker + Probe',
    badgeAr: 'خبير التعادل',
    badgeEn: 'Neutralization Expert',
    imageFile: 'cover-neutral.webp',
  },
  {
    mode: 'titrate',
    labIndex: 3,
    titleAr: 'المعايرة الافتراضية',
    titleEn: 'Virtual Titration',
    shortLabelAr: 'المعايرة',
    shortLabelEn: 'Titration',
    subtitleAr: 'تحكّم بصمام السحاحة قطرة بقطرة، تابع المنحنى والجدول، وقدّر نقطة التكافؤ بدقة.',
    subtitleEn: 'Control the burette stopcock drop by drop, track the live curve and table, and estimate equivalence.',
    toolsAr: 'سحاحة 50 مل + صمام + دورق مخروطي + منحنى حي',
    toolsEn: '50 mL Burette + Stopcock + Conical Flask + Live Curve',
    badgeAr: 'محترف المعايرة',
    badgeEn: 'Titration Pro',
    imageFile: 'cover-titrate.webp',
  },
];

export function resolveLabAssetBase(baseUrl?: string): string {
  const raw = baseUrl ?? (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : '/');
  return raw.replace(/\/?$/, '/');
}

export function getLabCoverUrl(mode: DevelopedLabMode, baseUrl?: string): string {
  const meta = LAB_COVERS.find(c => c.mode === mode) ?? LAB_COVERS[0];
  return `${resolveLabAssetBase(baseUrl)}images/lab/${meta.imageFile}`;
}

export function getLabStageBgUrl(baseUrl?: string): string {
  return `${resolveLabAssetBase(baseUrl)}images/lab/lab-stage-bg.webp`;
}

export interface DropCalculation {
  nextAdded: number;
  ph: number;
  eq: number;
  hitEquivalence: boolean;
}

export function computeTitrationDrop(
  ac: number,
  av: number,
  bc: number,
  currentAdded: number,
  stepMl = 0.05,
): DropCalculation | null {
  const nextAdded = Math.min(50, Math.round((currentAdded + stepMl) * 100) / 100);
  if (nextAdded === currentAdded) return null;
  const eq = equivalenceVolume(ac, av, bc);
  const ph = neutralize(ac, av, bc, nextAdded).ph;
  const hitEquivalence = currentAdded < eq && nextAdded >= eq;
  return {
    nextAdded,
    ph,
    eq,
    hitEquivalence,
  };
}

export interface EquivalenceEvaluation {
  valid: boolean;
  estimate: number;
  actualEq: number;
  diff: number;
  accurate: boolean;
}

export function evaluateEquivalenceEstimate(estimateRaw: string, actualEq: number): EquivalenceEvaluation {
  const cleaned = normalizeDecimalInput(estimateRaw).trim();
  const estimate = Number(cleaned);
  if (!cleaned || !Number.isFinite(estimate) || estimate <= 0 || estimate > 50) {
    return { valid: false, estimate: NaN, actualEq, diff: NaN, accurate: false };
  }
  const diff = Math.abs(estimate - actualEq);
  return {
    valid: true,
    estimate,
    actualEq,
    diff,
    accurate: diff <= 0.5,
  };
}

export function normalizeDecimalInput(raw: string): string {
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  return raw
    .replace(/[٠-٩]/g, d => String(arabicDigits.indexOf(d)))
    .replace(/[۰-۹]/g, d => String(persianDigits.indexOf(d)))
    .replace(/[٫,]/g, '.')
    .replace(/[\u200f\u200e\s]+/g, '');
}

export function getTitrationAddBlocker(params: {
  valid: boolean;
  reachable: boolean;
  probe: boolean;
  added: number;
  lang: 'ar' | 'en';
}): string {
  const isAr = params.lang === 'ar';
  if (!params.valid) {
    return isAr
      ? 'السبب: أدخل قيماً صالحة لتركيز وحجم المحاليل أولًا.'
      : 'Reason: Enter valid solution concentration and volume values first.';
  }
  if (!params.reachable) {
    return isAr
      ? 'السبب: نقطة التكافؤ خارج مدى السحاحة (0.05–49.95 مل)؛ عدّل التركيز أو الحجم.'
      : 'Reason: Equivalence volume is outside the 0.05–49.95 mL burette range.';
  }
  if (!params.probe) {
    return isAr
      ? 'أدخل المسبار أولًا لتظهر القراءة الابتدائية وتصبح أزرار الإضافة متاحة.'
      : 'Insert the probe first to see the initial pH and unlock titration drops.';
  }
  if (params.added >= 50) {
    return isAr
      ? 'امتلأت السحاحة (50 مل) — اضغط «إعادة التجربة» لبدء محاولة جديدة.'
      : 'Reached 50 mL burette limit — click Reset Experiment to start a new run.';
  }
  return '';
}

export function getLabSaveBlockers(params: {
  mode: DevelopedLabMode;
  valid: boolean;
  reachable: boolean;
  measured: boolean;
  crossed: boolean;
  hypothesis: string;
  notes: string;
  conclusion: string;
  answer: string;
  expected: string;
  eq: number;
  added: number;
  lang: 'ar' | 'en';
}): string[] {
  const isAr = params.lang === 'ar';
  const reasons: string[] = [];

  if (!params.valid || !params.reachable) {
    reasons.push(
      isAr ? 'صحّح قيم التركيز والحجم في إعداد التجربة.' : 'Fix invalid concentration or volume inputs.',
    );
    return reasons;
  }

  if (!params.measured) {
    reasons.push(
      params.mode === 'neutral'
        ? isAr
          ? 'اخلط المحلولين وأدخل المسبار أولًا.'
          : 'Mix the solutions and insert the probe first.'
        : isAr
          ? 'أدخل المسبار أولًا لقراءة الرقم الهيدروجيني.'
          : 'Insert the pH probe first.',
    );
  }

  if (params.mode === 'titrate' && !params.crossed) {
    const eqLabel = params.eq.toFixed(2).replace(/\.00$/, '');
    if (Math.abs(params.added - params.eq) < 1e-6) {
      reasons.push(
        isAr
          ? `وصلت إلى نقطة التكافؤ (${eqLabel} مل) — أضف القاعدة حتى تتجاوز نقطة التكافؤ.`
          : `At equivalence (${eqLabel} mL) — add base past equivalence.`,
      );
    } else {
      reasons.push(
        isAr
          ? `أضف القاعدة حتى تتجاوز نقطة التكافؤ (${eqLabel} مل).`
          : `Add base until you cross equivalence (${eqLabel} mL).`,
      );
    }
  }

  const hypLen = params.hypothesis.trim().length;
  if (hypLen < 8) {
    reasons.push(
      isAr
        ? `اكتب التوقّع / الفرضية (8 أحرف على الأقل — الحالي ${hypLen}).`
        : `Write hypothesis (at least 8 chars — currently ${hypLen}).`,
    );
  }

  const notesLen = params.notes.trim().length;
  if (notesLen < 8) {
    reasons.push(
      isAr
        ? `اكتب ملاحظات الطالب (8 أحرف على الأقل — الحالي ${notesLen}).`
        : `Write observations (at least 8 chars — currently ${notesLen}).`,
    );
  }

  const concLen = params.conclusion.trim().length;
  if (concLen < 8) {
    reasons.push(
      isAr
        ? `اكتب الاستنتاج (8 أحرف على الأقل — الحالي ${concLen}).`
        : `Write conclusion (at least 8 chars — currently ${concLen}).`,
    );
  }

  if (params.answer !== params.expected) {
    reasons.push(
      isAr
        ? 'أجب عن سؤال التقويم بالإجابة الصحيحة.'
        : 'Select the correct assessment answer.',
    );
  }

  return reasons;
}

export interface UnknownSampleSpec {
  id: 0 | 1 | 2;
  kind: 'acid' | 'base' | 'water';
  concentration: number;
  formula: string;
  labelAr: string;
  labelEn: string;
  revealedAr: string;
  revealedEn: string;
}

export const UNKNOWN_PH_SAMPLES: readonly UnknownSampleSpec[] = [
  {
    id: 0,
    kind: 'acid',
    concentration: 0.01,
    formula: 'HCl',
    labelAr: 'عيّنة مجهولة (A)',
    labelEn: 'Unknown Sample (A)',
    revealedAr: 'محلول حمض الهيدروكلوريك HCl (0.01 M) — حمضي لأن [H₃O⁺] = 10⁻² M > [OH⁻]',
    revealedEn: 'Hydrochloric Acid HCl (0.01 M) — Acidic since [H₃O⁺] = 10⁻² M > [OH⁻]',
  },
  {
    id: 1,
    kind: 'base',
    concentration: 0.001,
    formula: 'NaOH',
    labelAr: 'عيّنة مجهولة (B)',
    labelEn: 'Unknown Sample (B)',
    revealedAr: 'محلول هيدروكسيد الصوديوم NaOH (0.001 M) — قاعدي لأن [OH⁻] > [H₃O⁺]',
    revealedEn: 'Sodium Hydroxide NaOH (0.001 M) — Basic since [OH⁻] > [H₃O⁺]',
  },
  {
    id: 2,
    kind: 'water',
    concentration: 0,
    formula: 'H₂O',
    labelAr: 'عيّنة مجهولة (C)',
    labelEn: 'Unknown Sample (C)',
    revealedAr: 'ماء نقي مقطّر H₂O عند 25°م — متعادل لأن [H₃O⁺] = [OH⁻] = 10⁻⁷ M',
    revealedEn: 'Pure Distilled Water H₂O at 25°C — Neutral since [H₃O⁺] = [OH⁻] = 10⁻⁷ M',
  },
];

export function getOutOfRangeBuretteGuidance(eq: number, lang: 'ar' | 'en'): string {
  const isAr = lang === 'ar';
  const eqStr = Number.isFinite(eq) ? eq.toLocaleString(isAr ? 'ar' : 'en-US', { maximumSignificantDigits: 4 }) : '—';
  if (eq > 49.95) {
    return isAr
      ? `حجم التكافؤ (${eqStr} مل) أكبر من سعة السحاحة (50 مل). لجعله ضمن المدى: ارفع تركيز القاعدة (Cᵦ) أو قلّل حجم الحمض (Vₐ) أو تركيزه (Cₐ)، أو استعِد القيم الافتراضية.`
      : `Equivalence volume (${eqStr} mL) exceeds the 50 mL burette limit. Increase base concentration [Base], reduce acid volume/concentration, or click Restore Defaults.`;
  }
  return isAr
    ? `حجم التكافؤ (${eqStr} مل) أصغر من حجم قطرة واحدة (0.05 مل). قلّل تركيز القاعدة (Cᵦ) أو زِد حجم الحمض (Vₐ) ليقع بين 0.05 و49.95 مل.`
    : `Equivalence volume (${eqStr} mL) is below 0.05 mL (1 drop). Lower base concentration [Base] or increase acid volume so it falls inside 0.05–49.95 mL.`;
}


