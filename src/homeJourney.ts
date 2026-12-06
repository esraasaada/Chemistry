import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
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
  | { type: 'lesson'; lessonIndex: number }
  | { type: 'pathway'; lessonIndex: number; stepIdx: number }
  | { type: 'page'; page: 'الاختبارات' | 'المختبر' | 'لوحتي' };

export interface HomeJourneyState {
  isReturning: boolean;
  ctaLabel: 'ابدأ رحلتك' | 'أكمل رحلتك';
  currentLessonIndex: number;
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
  completedPathwaySteps: Record<string, boolean>;
  completedLabs: LabKey[];
  quizScore: number;
  gamePoints: number;
}): HomeJourneyState {
  const { done, savedPages, completedPathwaySteps, completedLabs, quizScore, gamePoints } = params;
  const completedSet = new Set(done.filter(i => i >= 0 && i < LESSON_BOOKS.length));
  const completedLessons = Array.from(completedSet).sort((a, b) => a - b);

  const hasSavedPage = Object.values(savedPages).some(page => page > 0);
  const hasPathwayStep = Object.values(completedPathwaySteps).some(Boolean);
  const isReturning =
    completedLessons.length > 0 ||
    hasSavedPage ||
    hasPathwayStep ||
    completedLabs.length > 0 ||
    quizScore > 0 ||
    gamePoints > 0;

  // Brand new student: start directly at Lesson 1 (index 0)
  if (!isReturning) {
    return {
      isReturning: false,
      ctaLabel: 'ابدأ رحلتك',
      currentLessonIndex: 0,
      completedLessons: [],
      nextTitle: LESSON_BOOKS[0].title,
      nextSubtitle: 'ابدأ بالدرس الأول وتعرّف على أساسيات الحموض والقواعد',
      progressPercent: 0,
      resumeTarget: { type: 'lesson', lessonIndex: 0 },
    };
  }

  // Pick active station:
  // 1) Prefer earliest incomplete lesson that already has saved reading or pathway activity
  // 2) Otherwise earliest incomplete lesson overall
  const incompleteIndices = LESSON_BOOKS.map(b => b.index).filter(i => !completedSet.has(i));
  const activeWithProgress = incompleteIndices.find(i => {
    const page = savedPages[i] ?? 0;
    const pathway = LESSON_PATHWAYS[i];
    const hasStep = pathway?.steps.some((_, sIdx) => completedPathwaySteps[`${i}:${sIdx}`]);
    return page > 0 || Boolean(hasStep);
  });

  const baseCompletion = computeCompletionPercent(completedLessons, completedLabs, quizScore);

  if (incompleteIndices.length === 0) {
    // All 8 lessons completed! Guide to labs or comprehensive quiz if remaining
    if (completedLabs.length < 3) {
      return {
        isReturning: true,
        ctaLabel: 'أكمل رحلتك',
        currentLessonIndex: LESSON_BOOKS.length - 1,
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
      completedLessons,
      nextTitle: 'شهادة الإنجاز ولوحتي',
      nextSubtitle: 'أتممت جميع الدروس والتجارب والاختبار بنجاح!',
      progressPercent: 100,
      resumeTarget: { type: 'page', page: 'لوحتي' },
    };
  }

  const currentLessonIndex = activeWithProgress ?? incompleteIndices[0];
  const book = LESSON_BOOKS[currentLessonIndex];
  const savedPage = savedPages[currentLessonIndex] ?? 0;
  const pathway = LESSON_PATHWAYS[currentLessonIndex];

  let nextStepIdx = -1;
  let completedStepCount = 0;
  if (pathway) {
    pathway.steps.forEach((_, sIdx) => {
      if (completedPathwaySteps[`${currentLessonIndex}:${sIdx}`]) {
        completedStepCount += 1;
      } else if (nextStepIdx === -1) {
        nextStepIdx = sIdx;
      }
    });
  }

  let nextStep: LessonPathwayStep | null = null;
  let resumeTarget: HomeResumeTarget = { type: 'lesson', lessonIndex: currentLessonIndex };
  let nextSubtitle = 'أكمل من حيث توقّفت';

  // If the student reached the final summary page OR already completed a pathway step for this lesson,
  // direct "أكمل رحلتك" to the next pending step in this lesson's pathway.
  if (pathway && nextStepIdx !== -1 && (savedPage >= book.pages.length - 1 || completedStepCount > 0)) {
    nextStep = pathway.steps[nextStepIdx];
    resumeTarget = { type: 'pathway', lessonIndex: currentLessonIndex, stepIdx: nextStepIdx };
    nextSubtitle = `الخطوة التالية: ${nextStep.titleAr}`;
  } else if (savedPage > 0) {
    resumeTarget = { type: 'lesson', lessonIndex: currentLessonIndex };
    nextSubtitle = `أكمل من حيث توقّفت · صفحة ${savedPage + 1} من ${book.pages.length}`;
  } else {
    resumeTarget = { type: 'lesson', lessonIndex: currentLessonIndex };
    nextSubtitle = 'المحطة التالية في مسار التعلّم';
  }

  // Provide realistic non-zero progress when returning even if a full unit hasn't been marked done yet
  const inLessonFraction = Math.min(1, (savedPage + 1 + completedStepCount) / (book.pages.length + 2));
  const fallbackPartial = Math.max(8, Math.round(inLessonFraction * 12));
  const progressPercent = Math.max(baseCompletion, fallbackPartial);

  return {
    isReturning: true,
    ctaLabel: 'أكمل رحلتك',
    currentLessonIndex,
    completedLessons,
    nextTitle: book.title,
    nextSubtitle,
    progressPercent,
    resumeTarget,
  };
}
