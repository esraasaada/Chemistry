import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
  type LastLessonVisit,
  type LessonPathwayStep,
} from './lessonsData';
import { computeCompletionPercent, type LabKey } from './studentReport';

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

export type HomeResumeTarget =
  | { type: 'lesson'; lessonIndex: number; pageIndex?: number }
  | { type: 'pathway'; lessonIndex: number; stepIdx: number }
  | { type: 'page'; page: 'الاختبارات' | 'المختبر' | 'لوحتي' };

export interface HomeJourneyState {
  isReturning: boolean;
  ctaLabel: 'ابدأ رحلتك' | 'أكمل رحلتك';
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
}): HomeJourneyState {
  const {
    done,
    savedPages,
    lastOpenedLesson = null,
    completedPathwaySteps,
    completedLabs,
    quizScore,
    gamePoints,
  } = params;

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
    return {
      isReturning: false,
      ctaLabel: 'ابدأ رحلتك',
      currentLessonIndex: 0,
      lastOpenedLessonIndex: null,
      completedLessons: [],
      nextTitle: LESSON_BOOKS[0].title,
      nextSubtitle: 'ابدأ بالدرس الأول وتعرّف على أساسيات الحموض والقواعد',
      progressPercent: 0,
      resumeTarget: { type: 'lesson', lessonIndex: 0, pageIndex: 0 },
    };
  }

  const baseCompletion = computeCompletionPercent(completedLessons, completedLabs, quizScore);
  const incompleteIndices = LESSON_BOOKS.map(b => b.index).filter(i => !completedSet.has(i));

  // Determine the exact lesson to resume:
  // 1) Explicit last opened lesson & page (even at page 0, and even if reviewing a lesson!)
  // 2) Fallback to earliest incomplete lesson with saved progress or pathway progress
  // 3) Fallback to earliest incomplete lesson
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
        ctaLabel: 'أكمل رحلتك',
        currentLessonIndex: LESSON_BOOKS.length - 1,
        lastOpenedLessonIndex: null,
        completedLessons,
        nextTitle: 'المختبر الافتراضي',
        nextSubtitle: `أنهيت الدروس الثمانية! تبقّى ${3 - completedLabs.length} من تجارب المختبر لإتمام المسار`,
        progressPercent: Math.max(baseCompletion, 65),
        resumeTarget: { type: 'page', page: 'المختبر' },
      };
    }
    if (quizScore < 60) {
      return {
        isReturning: true,
        ctaLabel: 'أكمل رحلتك',
        currentLessonIndex: LESSON_BOOKS.length - 1,
        lastOpenedLessonIndex: null,
        completedLessons,
        nextTitle: 'الاختبار التفاعلي المصوّر',
        nextSubtitle: 'أنهيت الدروس والتجارب! تقدّم للاختبار الشامل لإصدار شهادتك',
        progressPercent: Math.max(baseCompletion, 90),
        resumeTarget: { type: 'page', page: 'الاختبارات' },
      };
    }
    return {
      isReturning: true,
      ctaLabel: 'أكمل رحلتك',
      currentLessonIndex: LESSON_BOOKS.length - 1,
      lastOpenedLessonIndex: null,
      completedLessons,
      nextTitle: 'شهادة الإنجاز ولوحتي',
      nextSubtitle: 'أتممت جميع الدروس والتجارب والاختبار بنجاح!',
      progressPercent: 100,
      resumeTarget: { type: 'page', page: 'لوحتي' },
    };
  }

  const book = LESSON_BOOKS[targetLessonIndex];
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
  let nextSubtitle = `${savedPageMeta.shortLabel} · صفحة ${savedPage + 1} من ${book.pages.length}`;

  // If the student reached the final summary page AND already started this lesson's pathway,
  // continue seamlessly into the next unfinished pathway step.
  if (pathway && nextStepIdx !== -1 && completedStepCount > 0 && savedPage >= book.pages.length - 1) {
    nextStep = pathway.steps[nextStepIdx];
    resumeTarget = { type: 'pathway', lessonIndex: targetLessonIndex, stepIdx: nextStepIdx };
    nextSubtitle = `الخطوة التالية: ${nextStep.titleAr}`;
  }

  const inLessonFraction = Math.min(1, (savedPage + 1 + completedStepCount) / (book.pages.length + 2));
  const fallbackPartial = Math.max(8, Math.round(inLessonFraction * 12));
  const progressPercent = Math.max(baseCompletion, fallbackPartial);

  return {
    isReturning: true,
    ctaLabel: 'أكمل رحلتك',
    currentLessonIndex: targetLessonIndex,
    lastOpenedLessonIndex: hasValidLastVisit ? targetLessonIndex : null,
    completedLessons,
    nextTitle: book.title,
    nextSubtitle,
    progressPercent,
    resumeTarget,
  };
}
