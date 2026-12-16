import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
  getLocalizedLessonBook,
  type LastLessonVisit,
  type LessonPathwayStep,
} from './lessonsData';
import { computeCompletionPercent, type LabKey } from './studentReport';
import type { Lang } from './tutorScience';

export const HOME_MAP_SHORT_TITLES: readonly string[] = [
  'المقدمة',
  'النظريات',
  'الرقم الهيدروجيني',
  'القوة والتركيز',
  'الكواشف',
  'التعادل',
  'المعايرة',
  'التطبيقات الحياتية',
];

export const HOME_MAP_SHORT_TITLES_EN: readonly string[] = [
  'Introduction',
  'Theories',
  'pH Scale',
  'Strength & Conc.',
  'Indicators',
  'Neutralization',
  'Titration',
  'Applications',
];

export type HomeResumeTarget =
  | { type: 'lesson'; lessonIndex: number; pageIndex?: number }
  | { type: 'pathway'; lessonIndex: number; stepIdx: number }
  | { type: 'page'; page: 'الاختبارات' | 'المختبر' | 'لوحتي' };

export interface HomeJourneyState {
  isReturning: boolean;
  ctaLabel: string;
  currentLessonIndex: number;
  lastOpenedLessonIndex: number | null;
  completedLessons: number[];
  nextTitle: string;
  nextSubtitle: string;
  progressPercent: number;
  resumeTarget: HomeResumeTarget;
}

export function getHomeBaseUrl(): string {
  return (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
}

export function getHomeLabSceneUrl(): string {
  return `${getHomeBaseUrl()}images/home/hero-lab-scene.webp`;
}

export function getHomeSectionAssetUrl(relPath: string): string {
  return `${getHomeBaseUrl()}${relPath.replace(/^\/+/, '')}`;
}

export function computeHomeJourneyState(params: {
  done: number[];
  savedPages: Record<number, number>;
  lastOpenedLesson?: LastLessonVisit | null;
  completedPathwaySteps: Record<string, boolean>;
  completedLabs: LabKey[];
  quizScore: number;
  gamePoints: number;
  lang?: Lang;
}): HomeJourneyState {
  const {
    done,
    savedPages,
    lastOpenedLesson = null,
    completedPathwaySteps,
    completedLabs,
    quizScore,
    gamePoints,
    lang = 'ar',
  } = params;
  const isAr = lang === 'ar';

  const completedSet = new Set(done.filter(i => i >= 0 && i < LESSON_BOOKS.length));
  const completedLessons = Array.from(completedSet).sort((a, b) => a - b);

  const savedEntries = Object.entries(savedPages)
    .map(([k, v]) => [Number(k), Number(v)] as const)
    .filter(([idx, page]) => Boolean(LESSON_BOOKS[idx]) && Number.isInteger(page) && page >= 0);

  const hasValidLastVisit =
    lastOpenedLesson !== null &&
    Boolean(LESSON_BOOKS[lastOpenedLesson.lessonIndex]) &&
    lastOpenedLesson.pageIndex >= 0 &&
    lastOpenedLesson.pageIndex < LESSON_BOOKS[lastOpenedLesson.lessonIndex].pages.length;

  const hasAnySavedLesson = savedEntries.length > 0;
  const hasPathwayStep = Object.values(completedPathwaySteps).some(Boolean);

  const isReturning =
    hasValidLastVisit ||
    hasAnySavedLesson ||
    completedLessons.length > 0 ||
    hasPathwayStep ||
    completedLabs.length > 0 ||
    quizScore > 0 ||
    gamePoints > 0;

  // Brand new student who has never opened any lesson or completed any activity
  if (!isReturning) {
    const firstBook = getLocalizedLessonBook(0, lang);
    return {
      isReturning: false,
      ctaLabel: isAr ? 'ابدأ رحلتك' : 'Start Your Journey',
      currentLessonIndex: 0,
      lastOpenedLessonIndex: null,
      completedLessons: [],
      nextTitle: firstBook.title,
      nextSubtitle: isAr
        ? 'ابدأ بالدرس الأول وتعرّف على أساسيات الحموض والقواعد'
        : 'Start with Lesson 1 to explore the fundamentals of acids and bases',
      progressPercent: 0,
      resumeTarget: { type: 'lesson', lessonIndex: 0, pageIndex: 0 },
    };
  }

  const baseCompletion = computeCompletionPercent(completedLessons, completedLabs, quizScore);
  const incompleteIndices = LESSON_BOOKS.map(b => b.index).filter(i => !completedSet.has(i));

  let targetLessonIndex: number | null = hasValidLastVisit ? lastOpenedLesson!.lessonIndex : null;
  let explicitSavedPage: number | null = hasValidLastVisit ? lastOpenedLesson!.pageIndex : null;

  if (targetLessonIndex === null) {
    const activeWithProgress = incompleteIndices.find(i => {
      const hasSaved = savedPages[i] !== undefined;
      const pathway = LESSON_PATHWAYS[i];
      const hasStep = pathway?.steps.some((_, sIdx) => completedPathwaySteps[`${i}:${sIdx}`]);
      return hasSaved || Boolean(hasStep);
    });

    if (activeWithProgress !== undefined) {
      targetLessonIndex = activeWithProgress;
      explicitSavedPage = savedPages[activeWithProgress] ?? 0;
    } else if (incompleteIndices.length > 0) {
      targetLessonIndex = incompleteIndices[0];
      explicitSavedPage = savedPages[targetLessonIndex] ?? 0;
    }
  }

  // All 8 lessons completed and no explicit revisit open -> guide to remaining labs/quiz/dashboard
  if (targetLessonIndex === null) {
    if (completedLabs.length < 3) {
      return {
        isReturning: true,
        ctaLabel: isAr ? 'أكمل رحلتك' : 'Continue Your Journey',
        currentLessonIndex: LESSON_BOOKS.length - 1,
        lastOpenedLessonIndex: null,
        completedLessons,
        nextTitle: isAr ? 'المختبر الافتراضي' : 'Virtual Lab',
        nextSubtitle: isAr
          ? `أنهيت الدروس الثمانية! تبقّى ${3 - completedLabs.length} من تجارب المختبر لإتمام المسار`
          : `All 8 lessons done! ${3 - completedLabs.length} lab experiment(s) left to complete the track`,
        progressPercent: Math.max(baseCompletion, 65),
        resumeTarget: { type: 'page', page: 'المختبر' },
      };
    }
    if (quizScore < 60) {
      return {
        isReturning: true,
        ctaLabel: isAr ? 'أكمل رحلتك' : 'Continue Your Journey',
        currentLessonIndex: LESSON_BOOKS.length - 1,
        lastOpenedLessonIndex: null,
        completedLessons,
        nextTitle: isAr ? 'الاختبار التفاعلي المصوّر' : 'Interactive Visual Quiz',
        nextSubtitle: isAr
          ? 'أنهيت الدروس والتجارب! تقدّم للاختبار الشامل لإصدار شهادتك'
          : 'Lessons and labs complete! Take the full assessment to unlock your certificate',
        progressPercent: Math.max(baseCompletion, 90),
        resumeTarget: { type: 'page', page: 'الاختبارات' },
      };
    }
    return {
      isReturning: true,
      ctaLabel: isAr ? 'أكمل رحلتك' : 'Continue Your Journey',
      currentLessonIndex: LESSON_BOOKS.length - 1,
      lastOpenedLessonIndex: null,
      completedLessons,
      nextTitle: isAr ? 'شهادة الإنجاز ولوحتي' : 'Certificate & My Dashboard',
      nextSubtitle: isAr
        ? 'أتممت جميع الدروس والتجارب والاختبار بنجاح!'
        : 'You completed all lessons, labs, and the assessment!',
      progressPercent: 100,
      resumeTarget: { type: 'page', page: 'لوحتي' },
    };
  }

  const book = getLocalizedLessonBook(targetLessonIndex, lang);
  const savedPage = Math.max(0, Math.min(book.pages.length - 1, explicitSavedPage ?? savedPages[targetLessonIndex] ?? 0));
  const savedPageMeta = book.pages[savedPage] ?? book.pages[0];
  const pathway = LESSON_PATHWAYS[targetLessonIndex];

  let nextStepIdx = -1;
  let completedStepCount = 0;
  if (pathway) {
    pathway.steps.forEach((_, sIdx) => {
      if (completedPathwaySteps[`${targetLessonIndex}:${sIdx}`]) {
        completedStepCount += 1;
      } else if (nextStepIdx === -1) {
        nextStepIdx = sIdx;
      }
    });
  }

  let nextStep: LessonPathwayStep | null = null;
  let resumeTarget: HomeResumeTarget = {
    type: 'lesson',
    lessonIndex: targetLessonIndex,
    pageIndex: savedPage,
  };
  let nextSubtitle = isAr
    ? `${savedPageMeta.shortLabel} · صفحة ${savedPage + 1} من ${book.pages.length}`
    : `${savedPageMeta.shortLabel} · Page ${savedPage + 1} of ${book.pages.length}`;

  if (pathway && nextStepIdx !== -1 && completedStepCount > 0 && savedPage >= book.pages.length - 1) {
    nextStep = pathway.steps[nextStepIdx];
    resumeTarget = { type: 'pathway', lessonIndex: targetLessonIndex, stepIdx: nextStepIdx };
    nextSubtitle = isAr ? `الخطوة التالية: ${nextStep.titleAr}` : `Next step: ${nextStep.titleEn}`;
  }

  const inLessonFraction = Math.min(1, (savedPage + 1 + completedStepCount) / (book.pages.length + 2));
  const fallbackPartial = Math.max(8, Math.round(inLessonFraction * 12));
  const progressPercent = Math.max(baseCompletion, fallbackPartial);

  return {
    isReturning: true,
    ctaLabel: isAr ? 'أكمل رحلتك' : 'Continue Your Journey',
    currentLessonIndex: targetLessonIndex,
    lastOpenedLessonIndex: hasValidLastVisit ? targetLessonIndex : null,
    completedLessons,
    nextTitle: book.title,
    nextSubtitle,
    progressPercent,
    resumeTarget,
  };
}
