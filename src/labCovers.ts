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
  const cleaned = estimateRaw.trim();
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
