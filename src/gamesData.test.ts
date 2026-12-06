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
});
