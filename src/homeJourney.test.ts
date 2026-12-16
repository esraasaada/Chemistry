import { describe, expect, it } from 'vitest';
import {
  LESSON_BOOKS,
  clearLastOpenedLessonIfMatches,
  loadLastOpenedLesson,
  loadSavedLessonPages,
  saveLessonPage,
} from './lessonsData';
import {
  HOME_MAP_SHORT_TITLES,
  computeHomeJourneyState,
  getHomeLabSceneUrl,
  getHomeSectionAssetUrl,
} from './homeJourney';
import {
  loadFocusedQuizDraft,
  loadPathwayStore,
  markPathwayStageDone,
  recordPathwayStage,
  saveFocusedQuizDraft,
} from './pathwayState';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mock = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mock,
    configurable: true,
    writable: true,
  });
  return mock;
}

describe('homeJourney state and assets', () => {
  it('displays 8 concise RTL journey map titles aligned with LESSON_BOOKS', () => {
    expect(HOME_MAP_SHORT_TITLES).toEqual([
      'المقدمة',
      'النظريات',
      'الرقم الهيدروجيني',
      'القوة والتركيز',
      'الكواشف',
      'التعادل',
      'المعايرة',
      'التطبيقات الحياتية',
    ]);
    expect(HOME_MAP_SHORT_TITLES).toHaveLength(LESSON_BOOKS.length);
  });

  it('shows Start Journey CTA opening Lesson 0 for a brand-new student', () => {
    const state = computeHomeJourneyState({
      done: [],
      savedPages: {},
      lastOpenedLesson: null,
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
    });

    expect(state.isReturning).toBe(false);
    expect(state.ctaLabel).toBe('ابدأ رحلتك');
    expect(state.currentLessonIndex).toBe(0);
    expect(state.lastOpenedLessonIndex).toBeNull();
    expect(state.resumeTarget).toEqual({ type: 'lesson', lessonIndex: 0, pageIndex: 0 });
  });

  it('persists pH lesson -> مثال محلول across page flips and reloads even without a student name', () => {
    const storage = installMockLocalStorage();
    storage.clear();

    // 1. Fresh visitor with empty storage sees Start Journey
    const initial = computeHomeJourneyState({
      done: [],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
    });
    expect(initial.ctaLabel).toBe('ابدأ رحلتك');

    // 2. Open Lesson 2 ("الرقم الهيدروجيني") at cover page 0
    saveLessonPage(2, 0);
    const afterOpen = computeHomeJourneyState({
      done: [],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
    });
    expect(afterOpen.isReturning).toBe(true);
    expect(afterOpen.ctaLabel).toBe('أكمل رحلتك');
    expect(afterOpen.lastOpenedLessonIndex).toBe(2);
    expect(afterOpen.nextTitle).toBe('الرقم الهيدروجيني');
    expect(afterOpen.nextSubtitle).toContain('الغلاف');

    // 3. Turn to page 3 ("مثال محلول")
    saveLessonPage(2, 3);

    // 4. Simulate closing & reopening browser (reading strictly from localStorage)
    const afterReload = computeHomeJourneyState({
      done: [],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
    });

    expect(afterReload.isReturning).toBe(true);
    expect(afterReload.ctaLabel).toBe('أكمل رحلتك');
    expect(afterReload.currentLessonIndex).toBe(2);
    expect(afterReload.lastOpenedLessonIndex).toBe(2);
    expect(afterReload.nextTitle).toBe('الرقم الهيدروجيني');
    expect(afterReload.nextSubtitle).toContain('مثال محلول');
    expect(afterReload.nextSubtitle).toContain('صفحة 4 من 5');
    expect(afterReload.resumeTarget).toEqual({
      type: 'lesson',
      lessonIndex: 2,
      pageIndex: 3,
    });

    // Opening/reading did not falsely mark Lesson 2 completed, and clearing on explicit finish advances cleanly
    expect(afterReload.completedLessons).toEqual([]);
    clearLastOpenedLessonIfMatches(2);
    const afterFinish = computeHomeJourneyState({
      done: [2],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
    });
    expect(afterFinish.completedLessons).toEqual([2]);
    expect(afterFinish.currentLessonIndex).toBe(0);
  });

  it('continues to the next pathway step if student already began pathway on summary page', () => {
    const pathwayState = computeHomeJourneyState({
      done: [0, 1],
      savedPages: { 2: 4 },
      lastOpenedLesson: { lessonIndex: 2, pageIndex: 4, updatedAt: Date.now() },
      completedPathwaySteps: { '2:0': true },
      completedLabs: ['measure'],
      quizScore: 0,
      gamePoints: 40,
    });

    expect(pathwayState.resumeTarget).toEqual({
      type: 'pathway',
      lessonIndex: 2,
      stepIdx: 1,
    });
    expect(pathwayState.nextSubtitle).toContain('الخطوة التالية');
  });

  it('builds BASE_URL-compatible WebP asset URLs for home scene and quick-access cards', () => {
    expect(getHomeLabSceneUrl().endsWith('/images/home/hero-lab-scene.webp')).toBe(true);
    expect(getHomeSectionAssetUrl('images/quizzes/q1-ph-meter.webp').endsWith('/images/quizzes/q1-ph-meter.webp')).toBe(true);
  });

  it('localizes journey titles, CTAs, and resume progress cleanly in English mode', () => {
    const freshEn = computeHomeJourneyState({
      done: [],
      savedPages: {},
      lastOpenedLesson: null,
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
      lang: 'en',
    });
    expect(freshEn.ctaLabel).toBe('Start Your Journey');
    expect(freshEn.nextTitle).toBe('Introduction to Acids and Bases');

    const returningEn = computeHomeJourneyState({
      done: [0],
      savedPages: { 2: 3 },
      lastOpenedLesson: { lessonIndex: 2, pageIndex: 3, updatedAt: Date.now() },
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
      lang: 'en',
    });
    expect(returningEn.isReturning).toBe(true);
    expect(returningEn.ctaLabel).toBe('Continue Your Journey');
    expect(returningEn.nextTitle).toBe('The pH Scale');
    expect(returningEn.nextSubtitle).toContain('Page 4 of 5');
  });

  it('resumes active 3-stage lab pathway (Learn, Try, Check) with Continue Where You Left Off and persists quiz drafts', () => {
    const storage = installMockLocalStorage();
    storage.clear();

    // Student opens Lesson 6 (Titration), reads page 2, then moves to Lab (Try stage)
    saveLessonPage(6, 2);
    recordPathwayStage(6, 'try', { markPrevDone: true, learnPage: 2 });

    const atTryAr = computeHomeJourneyState({
      done: [],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
      pathwayStore: loadPathwayStore(),
      lang: 'ar',
    });

    expect(atTryAr.ctaLabel).toBe('كمّل من وين وقفت');
    expect(atTryAr.currentLessonIndex).toBe(6);
    expect(atTryAr.nextSubtitle).toContain('جرّب');
    expect(atTryAr.resumeTarget).toEqual({ type: 'pathway', lessonIndex: 6, stepIdx: 0 });

    const atTryEn = computeHomeJourneyState({
      done: [],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
      pathwayStore: loadPathwayStore(),
      lang: 'en',
    });
    expect(atTryEn.ctaLabel).toBe('Continue Where You Left Off');
    expect(atTryEn.nextSubtitle).toContain('Try');

    // Finish Try stage, start Check quiz, save draft answer mid-quiz
    markPathwayStageDone(6, 'try');
    recordPathwayStage(6, 'check', { markPrevDone: true });
    saveFocusedQuizDraft(6, { answers: { 0: 0, 1: 2 }, currentIdx: 1, showReview: false });

    const loadedDraft = loadFocusedQuizDraft(6);
    expect(loadedDraft).toEqual({ answers: { 0: 0, 1: 2 }, currentIdx: 1, showReview: false });

    const atCheck = computeHomeJourneyState({
      done: [],
      savedPages: loadSavedLessonPages(),
      lastOpenedLesson: loadLastOpenedLesson(),
      completedPathwaySteps: {},
      completedLabs: ['titrate'],
      quizScore: 0,
      gamePoints: 0,
      pathwayStore: loadPathwayStore(),
      lang: 'ar',
    });

    expect(atCheck.ctaLabel).toBe('كمّل من وين وقفت');
    expect(atCheck.nextSubtitle).toContain('تحقّق من فهمك');
    expect(atCheck.resumeTarget).toEqual({ type: 'pathway', lessonIndex: 6, stepIdx: 1 });
  });
});
