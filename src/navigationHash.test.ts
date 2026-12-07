import { describe, expect, it } from 'vitest';
import { buildAppHash, parseAppHash } from './navigationHash';

describe('مزامنة المسار في الرابط لإعادة فتح تجربة المعايرة والدروس بعد التحديث', () => {
  it('يحفظ ويعيد فتح تجربة المعايرة مباشرة عبر #/lab/titrate', () => {
    const hash = buildAppHash({
      page: 'المختبر',
      li: 0,
      lab: 3,
      labView: 'workspace',
      game: 0,
      activePathway: null,
    });
    expect(hash).toBe('#/lab/titrate');
    expect(parseAppHash(hash)).toEqual({
      page: 'المختبر',
      lab: 3,
      labView: 'workspace',
      activePathway: null,
    });
  });

  it('يحفظ ويعيد فتح تجربة المعايرة من مسار الدرس السابع (#/lab/titrate?pathway=6:0)', () => {
    const hash = buildAppHash({
      page: 'المختبر',
      li: 6,
      lab: 3,
      labView: 'workspace',
      game: 0,
      activePathway: { lessonIndex: 6, stepIdx: 0 },
    });
    expect(hash).toBe('#/lab/titrate?pathway=6:0');
    expect(parseAppHash(hash)).toEqual({
      page: 'المختبر',
      lab: 3,
      labView: 'workspace',
      activePathway: { lessonIndex: 6, stepIdx: 0 },
    });
  });

  it('يدعم أغلفة المختبر والدروس ولوحة الطالب والعودة الصحيحة', () => {
    expect(parseAppHash('#/lab/covers')).toEqual({
      page: 'المختبر',
      lab: 0,
      labView: 'covers',
      activePathway: null,
    });
    expect(parseAppHash('#/lesson/6')).toEqual({
      page: 'درس',
      li: 6,
    });
    expect(parseAppHash('#/dashboard')).toEqual({
      page: 'لوحتي',
    });
  });
});
