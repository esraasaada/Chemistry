import { describe, expect, it } from 'vitest';
import { LESSON_AUDIO } from './audioManifest';
import {
  LESSON_BOOKS,
  getLessonCoverUrl,
  loadSavedLessonPages,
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
});
