import { describe, expect, it } from 'vitest';
import {
  buildCsvContent,
  computeCompletionPercent,
  isCertificateEligible,
  mergeStudentReports,
  parseReportJson,
  type StudentProgressRecord,
} from './studentReport';

describe('studentReport & certificate eligibility', () => {
  it('requires all 8 lessons, 3 labs, and >= 60% quiz score for certificate eligibility', () => {
    expect(isCertificateEligible([0, 1, 2, 3, 4, 5, 6], ['measure', 'neutral', 'titrate'], 80)).toBe(false);
    expect(isCertificateEligible([0, 1, 2, 3, 4, 5, 6, 7], ['measure', 'neutral'], 80)).toBe(false);
    expect(isCertificateEligible([0, 1, 2, 3, 4, 5, 6, 7], ['measure', 'neutral', 'titrate'], 50)).toBe(false);
    expect(isCertificateEligible([0, 1, 2, 3, 4, 5, 6, 7], ['measure', 'neutral', 'titrate'], 60)).toBe(true);
    expect(computeCompletionPercent([0, 1, 2, 3, 4, 5, 6, 7], ['measure', 'neutral', 'titrate'], 80)).toBe(100);
  });

  it('parses, merges, and exports UTF-8 BOM CSV preserving Arabic student names', () => {
    const sample: StudentProgressRecord = {
      version: 1,
      id: 's1',
      name: 'سارة محمد',
      lessonsDone: [0, 1, 2, 3, 4, 5, 6, 7],
      completedLabs: ['measure', 'neutral', 'titrate'],
      quizScore: 90,
      quizAttempts: 2,
      tutorAnswered: 4,
      tutorAttempts: 5,
      gamePoints: 30,
      completionPercent: 100,
      totalAttempts: 10,
      lastActivity: '2026-12-03T10:00:00.000Z',
      certificateEligible: true,
      certificateDate: '2026-12-03T10:00:00.000Z',
    };
    const parsed = parseReportJson(JSON.stringify(sample));
    expect(parsed).toHaveLength(1);
    const merged = mergeStudentReports([], parsed);
    expect(merged[0].name).toBe('سارة محمد');

    const csv = buildCsvContent(merged, 'ar');
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('سارة محمد');
    expect(csv).toContain('صادرة');
  });
});
