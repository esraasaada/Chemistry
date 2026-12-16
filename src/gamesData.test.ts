import { describe, expect, it } from 'vitest';
import {
  EQUATION_ROUNDS,
  ESCAPE_LOCKS,
  GAMES_META,
  INDICATOR_ROUNDS,
  MATCH_PAIRS,
  PH_ROUNDS,
  SORT_CARDS,
  getGameImageUrl,
} from './gamesData';
import { indicatorColor } from './chemistry';

describe('gamesData', () => {
  it('defines unique WebP cover images and steps for all 6 games', () => {
    expect(GAMES_META).toHaveLength(6);
    const images = new Set(GAMES_META.map(g => g.imageFile));
    expect(images.size).toBe(6);

    for (const game of GAMES_META) {
      expect(game.imageFile.startsWith('images/games/')).toBe(true);
      expect(game.imageFile.endsWith('.webp')).toBe(true);
      expect(getGameImageUrl(game.imageFile).endsWith(`/${game.imageFile}`)).toBe(true);
    }
  });

  it('contains valid scientific data for all 6 interactive games', () => {
    expect(PH_ROUNDS).toHaveLength(5);
    expect(PH_ROUNDS.every(r => r.targetPh >= 0 && r.targetPh <= 14)).toBe(true);

    expect(SORT_CARDS).toHaveLength(6);
    expect(new Set(SORT_CARDS.map(c => c.category))).toEqual(new Set(['حمضي', 'متعادل', 'قاعدي']));

    expect(MATCH_PAIRS).toHaveLength(5);
    expect(EQUATION_ROUNDS).toHaveLength(4);
    for (const eq of EQUATION_ROUNDS) {
      expect(eq.target).toHaveLength(4);
      expect(eq.target.every(t => eq.tiles.includes(t))).toBe(true);
    }

    expect(ESCAPE_LOCKS).toHaveLength(4);
    for (const lock of ESCAPE_LOCKS) {
      expect(lock.correctIndex).toBeGreaterThanOrEqual(0);
      expect(lock.correctIndex).toBeLessThan(lock.options.length);
    }

    expect(INDICATOR_ROUNDS).toHaveLength(5);
    expect(indicatorColor(11.5, 'phenolphthalein')).toBe('#ec4899');
    expect(indicatorColor(1.8, 'litmus')).toBe('#ef4444');
  });

  it('provides English copy across all 6 games and round datasets', () => {
    expect(GAMES_META.every(g => g.titleEn.length > 3 && g.subtitleEn.length > 3 && g.metaTextEn.length > 3)).toBe(true);
    expect(PH_ROUNDS.every(r => r.sampleEn.length > 2 && r.clueEn.length > 3 && r.explainEn.length > 3)).toBe(true);
    expect(SORT_CARDS.every(c => c.nameEn.length > 2 && c.reasonEn.length > 3)).toBe(true);
    expect(MATCH_PAIRS.every(m => m.termEn.length > 2 && m.definitionEn.length > 3)).toBe(true);
    expect(EQUATION_ROUNDS.every(eq => eq.promptEn.length > 3 && eq.summaryEn.length > 3)).toBe(true);
    expect(
      ESCAPE_LOCKS.every(
        l => l.lockTitleEn.length > 2 && l.optionsEn.length === l.options.length && l.unlockedNoteEn.length > 3,
      ),
    ).toBe(true);
    expect(INDICATOR_ROUNDS.every(i => i.sampleLabelEn.length > 2 && i.hintEn.length > 3 && i.explainEn.length > 3)).toBe(true);
  });
});
