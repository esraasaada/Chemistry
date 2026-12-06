import { describe, expect, it } from 'vitest';
import {
  LAB_COVERS,
  computeTitrationDrop,
  evaluateEquivalenceEstimate,
  getLabCoverUrl,
  getLabStageBgUrl,
} from './labCovers';
import { neutralize } from './labScience';

describe('أغلفة المختبر الافتراضي ومنطق القطرة وتقدير التكافؤ', () => {
  it('توفر 3 أغلفة مختلفة وخلفية بصيغة WebP تعمل تحت / و/Chemistry/', () => {
    expect(LAB_COVERS).toHaveLength(3);
    const files = new Set(LAB_COVERS.map(c => c.imageFile));
    expect(files.size).toBe(3);

    for (const cover of LAB_COVERS) {
      expect(getLabCoverUrl(cover.mode, '/')).toBe(`/images/lab/${cover.imageFile}`);
      expect(getLabCoverUrl(cover.mode, '/Chemistry/')).toBe(`/Chemistry/images/lab/${cover.imageFile}`);
      expect(cover.imageFile.endsWith('.webp')).toBe(true);
    }

    expect(getLabStageBgUrl('/')).toBe('/images/lab/lab-stage-bg.webp');
    expect(getLabStageBgUrl('/Chemistry')).toBe('/Chemistry/images/lab/lab-stage-bg.webp');
  });

  it('إضافة قطرة واحدة تضيف 0.05 مل فقط وتطابق حساب pH للجدول والمنحنى', () => {
    const first = computeTitrationDrop(0.1, 25, 0.1, 0, 0.05);
    expect(first).not.toBeNull();
    expect(first!.nextAdded).toBe(0.05);
    expect(first!.ph).toBeCloseTo(neutralize(0.1, 25, 0.1, 0.05).ph, 10);
    expect(first!.hitEquivalence).toBe(false);

    const crossing = computeTitrationDrop(0.1, 25, 0.1, 24.95, 0.05);
    expect(crossing).not.toBeNull();
    expect(crossing!.nextAdded).toBe(25);
    expect(crossing!.ph).toBeCloseTo(7, 8);
    expect(crossing!.hitEquivalence).toBe(true);

    const capped = computeTitrationDrop(0.1, 25, 0.1, 50, 0.05);
    expect(capped).toBeNull();
  });

  it('يقيّم تقدير نقطة التكافؤ قبل إظهار خط المراجعة', () => {
    expect(evaluateEquivalenceEstimate('', 25).valid).toBe(false);
    expect(evaluateEquivalenceEstimate('-2', 25).valid).toBe(false);

    const close = evaluateEquivalenceEstimate('25.2', 25);
    expect(close.valid).toBe(true);
    expect(close.accurate).toBe(true);
    expect(close.diff).toBeCloseTo(0.2, 6);

    const far = evaluateEquivalenceEstimate('18', 25);
    expect(far.valid).toBe(true);
    expect(far.accurate).toBe(false);
    expect(far.diff).toBeCloseTo(7, 6);
  });
});
