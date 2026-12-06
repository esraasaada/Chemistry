import { describe, expect, it } from 'vitest';
import { LESSON_BOOKS } from './lessonsData';
import {
  HOME_MAP_SHORT_TITLES,
  computeHomeJourneyState,
  getHomeLabSceneUrl,
  getHomeSectionAssetUrl,
} from './homeJourney';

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
      completedPathwaySteps: {},
      completedLabs: [],
      quizScore: 0,
      gamePoints: 0,
    });

    expect(state.isReturning).toBe(false);
    expect(state.ctaLabel).toBe('ابدأ رحلتك');
    expect(state.currentLessonIndex).toBe(0);
    expect(state.resumeTarget).toEqual({ type: 'lesson', lessonIndex: 0 });
  });

  it('resumes a returning student on their saved page or next pathway step with real progress', () => {
    // Student completed lessons 0 & 1 and reached page 3 (index 2) of pH lesson
    const readingState = computeHomeJourneyState({
      done: [0, 1],
      savedPages: { 2: 2 },
      completedPathwaySteps: {},
      completedLabs: ['measure'],
      quizScore: 0,
      gamePoints: 40,
    });

    expect(readingState.isReturning).toBe(true);
    expect(readingState.ctaLabel).toBe('أكمل رحلتك');
    expect(readingState.currentLessonIndex).toBe(2);
    expect(readingState.nextTitle).toBe('الرقم الهيدروجيني');
    expect(readingState.nextSubtitle).toContain('صفحة 3 من 5');
    expect(readingState.progressPercent).toBeGreaterThan(0);
    expect(readingState.resumeTarget).toEqual({ type: 'lesson', lessonIndex: 2 });

    // Student reached summary page (index 4) and completed lab step 0 -> next is Game (step 1)
    const pathwayState = computeHomeJourneyState({
      done: [0, 1],
      savedPages: { 2: 4 },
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
});
