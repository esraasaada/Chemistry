import { describe, expect, it } from 'vitest';
import { LESSON_BOOKS } from './lessonsData';
import { LESSON_FOCUS_QUIZZES, QUIZ_QUESTIONS, calculateQuizPercentage, getQuestionPrompt, getQuizImageUrl } from './quizData';

describe('quizData', () => {
  it('preserves all 8 chemistry questions, bilingual copy, and valid answer keys', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(8);
    for (const q of QUIZ_QUESTIONS) {
      expect(q.optionsAr).toHaveLength(3);
      expect(q.optionsEn).toHaveLength(3);
      expect(q.correctIndex).toBe(0);
      expect(q.altAr.length).toBeGreaterThan(20);
      expect(q.altEn.length).toBeGreaterThan(20);
      expect(q.explainAr.length).toBeGreaterThan(15);
      expect(q.explainEn.length).toBeGreaterThan(15);
      expect(getQuestionPrompt(q, 'ar')).toBe(q.promptAr);
      expect(getQuestionPrompt(q, 'en')).toBe(q.promptEn);
    }
  });

  it('maps the 6 generated 3D WebP quiz images cleanly under images/quizzes/', () => {
    const generated = QUIZ_QUESTIONS.filter(q => q.hasGeneratedWebp);
    expect(generated).toHaveLength(6);
    for (const q of generated) {
      expect(q.imageFile.startsWith('images/quizzes/')).toBe(true);
      expect(q.imageFile.endsWith('.webp')).toBe(true);
      expect(getQuizImageUrl(q.imageFile).endsWith(`/${q.imageFile}`)).toBe(true);
    }

    const svgFallbackQuestions = QUIZ_QUESTIONS.filter(q => !q.hasGeneratedWebp);
    expect(svgFallbackQuestions.map(q => q.index)).toEqual([3, 5]);
  });

  it('computes quiz percentage accurately matching Teacher Dashboard and Certificate grading', () => {
    const allCorrect = Object.fromEntries(QUIZ_QUESTIONS.map((_, i) => [i, 0]));
    expect(calculateQuizPercentage(allCorrect)).toBe(100);

    const halfCorrect: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 2, 7: 2 };
    expect(calculateQuizPercentage(halfCorrect)).toBe(50);

    const empty: Record<number, number> = {};
    expect(calculateQuizPercentage(empty)).toBe(0);
  });

  it('provides 3-question bilingual focused quizzes with valid reviewPageIndex links for pH, Neutralization, and Titration', () => {
    for (const lessonIdx of [2, 5, 6]) {
      const qs = LESSON_FOCUS_QUIZZES[lessonIdx];
      expect(qs).toHaveLength(3);
      for (const q of qs) {
        expect(q.optionsAr).toHaveLength(3);
        expect(q.optionsEn).toHaveLength(3);
        expect(q.correctIndex).toBe(0);
        expect(typeof q.reviewPageIndex).toBe('number');
        expect(q.reviewPageIndex!).toBeGreaterThanOrEqual(0);
        expect(q.reviewPageIndex!).toBeLessThan(LESSON_BOOKS[lessonIdx].pages.length);
        expect(q.reviewConceptAr).toBeTruthy();
        expect(q.reviewConceptEn).toBeTruthy();
      }
    }
  });
});
