import { describe, expect, it } from 'vitest';
import {
  LAB_COVERS,
  UNKNOWN_PH_SAMPLES,
  computeTitrationDrop,
  evaluateEquivalenceEstimate,
  getLabCoverUrl,
  getLabSaveBlockers,
  getOutOfRangeBuretteGuidance,
  getTitrationAddBlocker,
  getLabStageBgUrl,
  normalizeDecimalInput,
} from './labCovers';
import { equivalenceVolume, neutralize, strongPH } from './labScience';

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

  it('يقيّم تقدير نقطة التكافؤ قبل إظهار خط المراجعة ويدعم الأرقام العربية', () => {
    expect(normalizeDecimalInput('٠٫١٥')).toBe('0.15');
    expect(normalizeDecimalInput('25,5')).toBe('25.5');

    expect(evaluateEquivalenceEstimate('', 25).valid).toBe(false);
    expect(evaluateEquivalenceEstimate('-2', 25).valid).toBe(false);

    const close = evaluateEquivalenceEstimate('٢٥٫٢', 25);
    expect(close.valid).toBe(true);
    expect(close.accurate).toBe(true);
    expect(close.diff).toBeCloseTo(0.2, 6);

    const far = evaluateEquivalenceEstimate('18', 25);
    expect(far.valid).toBe(true);
    expect(far.accurate).toBe(false);
    expect(far.diff).toBeCloseTo(7, 6);
  });

  it('يوضّح أسباب تعطيل أزرار الإضافة والحفظ ويكتمل المسار التسلسلي للمعايرة بعد عبور التكافؤ', () => {
    // 1. Before probe insertion: addition blocker explains why Add buttons are locked
    expect(
      getTitrationAddBlocker({ valid: true, reachable: true, probe: false, added: 0, lang: 'ar' }),
    ).toContain('أدخل المسبار أولًا');

    // 2. After probe inserted: blocker clears and simulation adds 0.05 mL + 1 mL increments cleanly
    expect(
      getTitrationAddBlocker({ valid: true, reachable: true, probe: true, added: 0, lang: 'ar' }),
    ).toBe('');

    const eq = equivalenceVolume(0.1, 25, 0.1);
    expect(eq).toBe(25);

    const samples: { v: number; ph: number }[] = [{ v: 0, ph: neutralize(0.1, 25, 0.1, 0).ph }];
    let added = 0;

    // One 0.05 mL drop via stopcock / Add Drop
    const dropStep = computeTitrationDrop(0.1, 25, 0.1, added, 0.05)!;
    added = dropStep.nextAdded;
    samples.push({ v: added, ph: dropStep.ph });
    expect(added).toBe(0.05);

    // Multiple 1 mL additions up to equivalence (25 mL) and just past it
    for (let i = 0; i < 24; i++) {
      const step = computeTitrationDrop(0.1, 25, 0.1, added, 1)!;
      added = step.nextAdded;
      samples.push({ v: added, ph: step.ph });
    }
    expect(added).toBe(24.05);

    // Reach equivalence cleanly at 25.00 mL
    const reachEq = computeTitrationDrop(0.1, 25, 0.1, added, 0.95)!;
    added = reachEq.nextAdded;
    samples.push({ v: added, ph: reachEq.ph });
    expect(reachEq.hitEquivalence).toBe(true);
    expect(reachEq.ph).toBeCloseTo(7, 8);

    // Stopping exactly at equivalence still blocks Save with clear reason
    const crossedAtEq = samples.some(s => s.v < eq) && samples.some(s => s.v >= eq) && samples.some(s => s.v > eq);
    expect(crossedAtEq).toBe(false);
    const blockersAtEq = getLabSaveBlockers({
      mode: 'titrate',
      valid: true,
      reachable: true,
      measured: true,
      crossed: crossedAtEq,
      hypothesis: 'أتوقع أن يتعادل المحلول عند التكافؤ',
      notes: 'ارتفع الرقم الهيدروجيني تدريجياً ثم قفز',
      conclusion: 'تساوت مولات الحمض والقاعدة عند التكافؤ',
      answer: 'متعادل',
      expected: 'متعادل',
      eq,
      added,
      lang: 'ar',
    });
    expect(blockersAtEq.some(r => r.includes('تتجاوز نقطة التكافؤ'))).toBe(true);

    // Cross past equivalence by 1 mL -> Save becomes completely unblocked
    const pastEq = computeTitrationDrop(0.1, 25, 0.1, added, 1)!;
    added = pastEq.nextAdded;
    samples.push({ v: added, ph: pastEq.ph });
    expect(pastEq.ph).toBeGreaterThan(10);

    const crossedAfter = samples.some(s => s.v < eq) && samples.some(s => s.v >= eq) && samples.some(s => s.v > eq);
    expect(crossedAfter).toBe(true);
    const blockersReady = getLabSaveBlockers({
      mode: 'titrate',
      valid: true,
      reachable: true,
      measured: true,
      crossed: crossedAfter,
      hypothesis: 'أتوقع أن يتعادل المحلول عند التكافؤ',
      notes: 'ارتفع الرقم الهيدروجيني تدريجياً ثم قفز',
      conclusion: 'تساوت مولات الحمض والقاعدة عند التكافؤ',
      answer: 'متعادل',
      expected: 'متعادل',
      eq,
      added,
      lang: 'ar',
    });
    expect(blockersReady).toEqual([]);
  });

  it('يوفر عينات مجهولة صالحة لقياس pH، وتوجيه سحاحة واضح عند خروج نقطة التكافؤ عن 50 مل، وحساب المولات لحجمين متساويين بتراكيز مختلفة', () => {
    expect(UNKNOWN_PH_SAMPLES).toHaveLength(3);
    const pHs = UNKNOWN_PH_SAMPLES.map(s =>
      strongPH(s.kind === 'water' ? 0 : s.kind === 'acid' ? s.concentration : -s.concentration),
    );
    expect(pHs[0]).toBeCloseTo(2, 4);
    expect(pHs[1]).toBeCloseTo(11, 4);
    expect(pHs[2]).toBeCloseTo(7, 4);

    // Out-of-range burette guidance mentions actual calculated volume and actionable fixes
    const highGuidanceAr = getOutOfRangeBuretteGuidance(62.5, 'ar');
    expect(highGuidanceAr).toContain('62.5');
    expect(highGuidanceAr).toContain('50');
    const lowGuidanceEn = getOutOfRangeBuretteGuidance(0.02, 'en');
    expect(lowGuidanceEn).toContain('0.02');

    // Equal volumes (25 mL), different concentrations: 0.20 M HCl + 0.10 M NaOH -> excess acid
    const eqVolDiffConc = neutralize(0.2, 25, 0.1, 25);
    expect(eqVolDiffConc.acidMol).toBeCloseTo(0.005, 6);
    expect(eqVolDiffConc.baseMol).toBeCloseTo(0.0025, 6);
    expect(eqVolDiffConc.excessMol).toBeCloseTo(0.0025, 6);
    expect(eqVolDiffConc.ph).toBeLessThan(2);
  });
});

