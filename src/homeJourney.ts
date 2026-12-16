import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
  getLocalizedLessonBook,
  type LastLessonVisit,
  type LessonPathwayStep,
} from './lessonsData';
import {
  getStageLabel,
  isLabPathwayLesson,
  type LessonPathwayProgress,
  type PathwayStage,
  type PathwayStoreState,
} from './pathwayState';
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

function pickActivePathwayProgress(pathwayStore?: PathwayStoreState): LessonPathwayProgress | null {
  if (!pathwayStore) return null;
  const entries = Object.values(pathwayStore.lessons).filter(
    p => p && isLabPathwayLesson(p.lessonIndex),
  );
  if (entries.length === 0) return null;
  if (
    pathwayStore.activeLessonIndex !== null &&
    pathwayStore.lessons[pathwayStore.activeLessonIndex] &&
    isLabPathwayLesson(pathwayStore.activeLessonIndex)
  ) {
    return pathwayStore.lessons[pathwayStore.activeLessonIndex];
  }
  entries.sort((a, b) => b.updatedAt - a.updatedAt);
  return entries[0];
}

export function computeHomeJourneyState(params: {
  done: number[];
  savedPages: Record<number, number>;
  lastOpenedLesson?: LastLessonVisit | null;
  completedPathwaySteps: Record<string, boolean>;
  completedLabs: LabKey[];
  quizScore: number;
  gamePoints: number;
  pathwayStore?: PathwayStoreState;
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
    pathwayStore,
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

  const activePathway = pickActivePathwayProgress(pathwayStore);
  const hasActivePathway =
    activePathway !== null &&
    (!completedSet.has(activePathway.lessonIndex) || !activePathway.completedStages.check) &&
    activePathway.updatedAt >= (lastOpenedLesson?.updatedAt ?? 0);

  const hasAnySavedLesson = savedEntries.length > 0;
  const hasPathwayStep = Object.values(completedPathwaySteps).some(Boolean);

  const isReturning =
    hasValidLastVisit ||
    hasActivePathway ||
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

  // Active 3-Stage Pathway Resume (Learn / Try / Check) -> "كمّل من وين وقفت"
  if (hasActivePathway && activePathway) {
    const book = getLocalizedLessonBook(activePathway.lessonIndex, lang);
    const pathway = LESSON_PATHWAYS[activePathway.lessonIndex];
    const stage: PathwayStage = activePathway.currentStage;
    const stageLabel = getStageLabel(stage, lang);
    const savedLearnPage = Math.max(
      0,
      Math.min(book.pages.length - 1, activePathway.learnPage ?? savedPages[activePathway.lessonIndex] ?? 0),
    );
    const pageMeta = book.pages[savedLearnPage] ?? book.pages[0];
    const completedCount = (['learn', 'try', 'check'] as const).filter(
      s => activePathway.completedStages[s],
    ).length;

    let resumeTarget: HomeResumeTarget;
    let nextSubtitle: string;

    if (stage === 'try') {
      resumeTarget = { type: 'pathway', lessonIndex: activePathway.lessonIndex, stepIdx: 0 };
      nextSubtitle = isAr
        ? `المرحلة الحالية: ${stageLabel} (${pathway?.steps[0]?.titleAr || 'المختبر الافتراضي'})`
        : `Current Stage: ${stageLabel} (${pathway?.steps[0]?.titleEn || 'Virtual Lab'})`;
    } else if (stage === 'check') {
      const quizStepIdx = Math.max(0, (pathway?.steps.length ?? 2) - 1);
      resumeTarget = { type: 'pathway', lessonIndex: activePathway.lessonIndex, stepIdx: quizStepIdx };
      nextSubtitle = isAr
        ? `المرحلة الحالية: ${stageLabel}`
        : `Current Stage: ${stageLabel}`;
    } else {
      resumeTarget = { type: 'lesson', lessonIndex: activePathway.lessonIndex, pageIndex: savedLearnPage };
      nextSubtitle = isAr
        ? `المرحلة الحالية: ${stageLabel} · ${pageMeta.shortLabel} (صفحة ${savedLearnPage + 1} من ${book.pages.length})`
        : `Current Stage: ${stageLabel} · ${pageMeta.shortLabel} (Page ${savedLearnPage + 1} of ${book.pages.length})`;
    }

    const stageFraction = Math.max(
      12,
      Math.round(((completedCount + (stage === 'try' ? 0.5 : stage === 'check' ? 0.8 : 0.25)) / 3) * 18),
    );

    return {
      isReturning: true,
      ctaLabel: isAr ? 'كمّل من وين وقفت' : 'Continue Where You Left Off',
      currentLessonIndex: activePathway.lessonIndex,
      lastOpenedLessonIndex: activePathway.lessonIndex,
      completedLessons,
      nextTitle: book.title,
      nextSubtitle,
      progressPercent: Math.max(baseCompletion, stageFraction),
      resumeTarget,
    };
  }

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
