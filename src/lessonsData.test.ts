import { describe, expect, it } from 'vitest';
import { LESSON_AUDIO } from './audioManifest';
import { GAMES_META, MATCH_PAIRS_THEORIES } from './gamesData';
import { LESSON_FOCUS_QUIZZES } from './quizData';
import {
  LESSON_BOOKS,
  LESSON_PATHWAYS,
  getAllLocalizedLessonBooks,
  getLessonCoverUrl,
  loadCompletedPathwaySteps,
  loadSavedLessonPages,
  markPathwayStepDone,
  saveLessonPage,
} from './lessonsData';

describe('digital chemistry textbook structure', () => {
  it('defines all 8 lessons aligned in index and title with audio manifest', () => {
    expect(LESSON_BOOKS).toHaveLength(8);
    expect(LESSON_BOOKS.filter(b => b.hasGeneratedWebp)).toHaveLength(6);

    LESSON_BOOKS.forEach((book, idx) => {
      expect(book.index).toBe(idx);
      expect(book.title).toBe(LESSON_AUDIO[idx].arTitle);
      expect(book.slug).toBe(LESSON_AUDIO[idx].slug);
      expect(book.pages).toHaveLength(5);
      expect(book.pages[0].kind).toBe('cover');
      expect(book.pages[4].kind).toBe('summary');
      expect(book.pages[4].checkQuestion?.options).toHaveLength(3);
      expect(book.pages[4].checkQuestion?.correctIndex).toBe(0);
    });
  });

  it('builds BASE_URL-compatible cover URLs under public/images/lessons', () => {
    LESSON_BOOKS.forEach(book => {
      const url = getLessonCoverUrl(book.coverFile);
      expect(url.endsWith(`/images/lessons/${book.coverFile.split('/').pop()}`)).toBe(true);
    });
  });

  it('clamps and persists last-visited lesson page safely', () => {
    const saved = saveLessonPage(2, 3);
    expect(saved[2]).toBe(3);

    const clamped = saveLessonPage(2, 99);
    expect(clamped[2]).toBe(LESSON_BOOKS[2].pages.length - 1);

    if (typeof localStorage !== 'undefined') {
      expect(loadSavedLessonPages()[2]).toBe(LESSON_BOOKS[2].pages.length - 1);
    }
  });

  it('connects all 8 lessons to exact next-step labels, labs/games/activities, and focused quizzes', () => {
    expect(LESSON_PATHWAYS).toHaveLength(8);

    const expectedLabels = [
      'صنّف المحاليل',
      'طابق النظرية بالمثال',
      'جرّب قياس الحموضة',
      'قارن مدى التأيّن',
      'اكتشف المحلول بالكاشف',
      'جرّب خلط الحمض والقاعدة',
      'ابدأ تجربة المعايرة',
      'اكتشف أثر الحموضة في حياتنا',
    ];

    LESSON_PATHWAYS.forEach((pathway, idx) => {
      expect(pathway.lessonIndex).toBe(idx);
      expect(pathway.nextButtonLabelAr).toBe(expectedLabels[idx]);
      expect(pathway.steps.length).toBeGreaterThanOrEqual(2);

      const lastStep = pathway.steps[pathway.steps.length - 1];
      expect(lastStep.kind).toBe('quiz');
      expect(lastStep.quizLessonIndex).toBe(idx);
      expect(LESSON_FOCUS_QUIZZES[idx]?.length).toBeGreaterThanOrEqual(1);

      pathway.steps.forEach(step => {
        if (step.kind === 'game') {
          expect(step.gameIndex).toBeDefined();
          expect(GAMES_META[step.gameIndex!]).toBeDefined();
        }
        if (step.kind === 'lab') {
          expect([0, 2, 3]).toContain(step.labIndex);
        }
        if (step.kind === 'quiz') {
          const qs = LESSON_FOCUS_QUIZZES[step.quizLessonIndex ?? idx];
          expect(qs.length).toBeGreaterThanOrEqual(1);
          qs.forEach(q => {
            expect(q.optionsAr.length).toBe(3);
            expect(q.correctIndex).toBe(0);
          });
        }
      });
    });

    // Multi-step chained pathways for Lessons 3 and 6 (0-indexed 2 and 5)
    expect(LESSON_PATHWAYS[2].steps.map(s => s.kind)).toEqual(['lab', 'game', 'quiz']);
    expect(LESSON_PATHWAYS[2].steps[0].labIndex).toBe(0);
    expect(LESSON_PATHWAYS[2].steps[1].gameIndex).toBe(0);

    expect(LESSON_PATHWAYS[5].steps.map(s => s.kind)).toEqual(['lab', 'game', 'quiz']);
    expect(LESSON_PATHWAYS[5].steps[0].labIndex).toBe(2);
    expect(LESSON_PATHWAYS[5].steps[1].gameIndex).toBe(3);

    // Direct titration lab (no extra steps before quiz) for Lesson 7 (index 6)
    expect(LESSON_PATHWAYS[6].steps.map(s => s.kind)).toEqual(['lab', 'quiz']);
    expect(LESSON_PATHWAYS[6].steps[0].labIndex).toBe(3);

    // Theories matching dataset
    expect(MATCH_PAIRS_THEORIES.length).toBeGreaterThanOrEqual(5);

    const recorded = markPathwayStepDone(0, 0);
    expect(recorded['0:0']).toBe(true);
    if (typeof localStorage !== 'undefined') {
      expect(loadCompletedPathwaySteps()['0:0']).toBe(true);
    }
  });

  it('provides full English lesson books and English pathway action labels for all 8 lessons', () => {
    const enBooks = getAllLocalizedLessonBooks('en');
    expect(enBooks).toHaveLength(8);
    enBooks.forEach((book, idx) => {
      expect(book.index).toBe(idx);
      expect(book.title.length).toBeGreaterThan(3);
      expect(book.pages).toHaveLength(5);
      expect(book.pages[0].kind).toBe('cover');
      expect(book.pages[4].kind).toBe('summary');
      expect(book.pages[4].checkQuestion?.options).toHaveLength(3);
    });

    LESSON_PATHWAYS.forEach(pathway => {
      expect(pathway.nextButtonLabelEn.length).toBeGreaterThan(3);
      expect(pathway.nextSummaryEn.length).toBeGreaterThan(3);
    });
  });
});

