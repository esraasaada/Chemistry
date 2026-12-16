import type { Lang } from './tutorScience';
import type { Progress } from './tutorProgress';

export type LabKey = 'measure' | 'neutral' | 'titrate';

export interface StudentProgressRecord {
  version: 1;
  id: string;
  name: string;
  lessonsDone: number[];
  completedLabs: LabKey[];
  quizScore: number;
  quizAttempts: number;
  tutorAnswered: number;
  tutorAttempts: number;
  gamePoints: number;
  completionPercent: number;
  totalAttempts: number;
  lastActivity: string;
  certificateEligible: boolean;
  certificateDate: string | null;
}

const LAB_STORE_KEY = 'chemistry-laboratory-v1';
const TEACHER_REPORTS_KEY = 'chemistry-teacher-reports-v1';
const META_KEY = 'chemistry-student-meta-v1';

export const TOTAL_LESSONS = 8;
export const REQUIRED_LABS: LabKey[] = ['measure', 'neutral', 'titrate'];
export const MIN_QUIZ_PASS = 60;

export const LAB_LABELS: Record<LabKey, [string, string]> = {
  measure: ['قياس الرقم الهيدروجيني', 'Measuring pH'],
  neutral: ['تفاعلات التعادل', 'Neutralization'],
  titrate: ['المعايرة الافتراضية', 'Titration'],
};

interface StudentMeta {
  quizAttempts: number;
  lastActivity: string;
  certificateDate: string | null;
}

export function readStudentMeta(): StudentMeta {
  try {
    const raw = JSON.parse(localStorage.getItem(META_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        quizAttempts: Number(raw.quizAttempts) || 0,
        lastActivity: typeof raw.lastActivity === 'string' ? raw.lastActivity : '',
        certificateDate: typeof raw.certificateDate === 'string' ? raw.certificateDate : null,
      };
    }
  } catch { /* ignore */ }
  return { quizAttempts: 0, lastActivity: '', certificateDate: null };
}

export function saveStudentMeta(patch: Partial<StudentMeta>): StudentMeta {
  const next = { ...readStudentMeta(), ...patch };
  try {
    localStorage.setItem(META_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

export function touchLastActivity(incrementQuizAttempts = false): StudentMeta {
  const prev = readStudentMeta();
  return saveStudentMeta({
    lastActivity: new Date().toISOString(),
    quizAttempts: prev.quizAttempts + (incrementQuizAttempts ? 1 : 0),
  });
}

export function readCompletedLabs(): { labs: LabKey[]; latestDate: string } {
  try {
    const store = JSON.parse(localStorage.getItem(LAB_STORE_KEY) || 'null');
    if (!store?.results || typeof store.results !== 'object') return { labs: [], latestDate: '' };
    const labs = REQUIRED_LABS.filter(k => Boolean(store.results[k]));
    const dates = labs
      .map(k => store.results[k]?.date)
      .filter((d): d is string => typeof d === 'string')
      .sort();
    return { labs, latestDate: dates[dates.length - 1] || '' };
  } catch {
    return { labs: [], latestDate: '' };
  }
}

export function computeCompletionPercent(lessonsDone: number[], completedLabs: LabKey[], quizScore: number): number {
  const uniqueLessons = new Set(lessonsDone.filter(i => i >= 0 && i < TOTAL_LESSONS)).size;
  const uniqueLabs = new Set(completedLabs.filter(l => REQUIRED_LABS.includes(l))).size;
  const quizUnit = quizScore >= MIN_QUIZ_PASS ? 1 : 0;
  return Math.round(((uniqueLessons + uniqueLabs + quizUnit) / (TOTAL_LESSONS + REQUIRED_LABS.length + 1)) * 100);
}

export function isCertificateEligible(lessonsDone: number[], completedLabs: LabKey[], quizScore: number): boolean {
  const uniqueLessons = new Set(lessonsDone.filter(i => i >= 0 && i < TOTAL_LESSONS)).size;
  const uniqueLabs = new Set(completedLabs.filter(l => REQUIRED_LABS.includes(l))).size;
  return uniqueLessons >= TOTAL_LESSONS && uniqueLabs >= REQUIRED_LABS.length && quizScore >= MIN_QUIZ_PASS;
}

export function buildCurrentStudentRecord(params: {
  name: string;
  lessonsDone: number[];
  quizScore: number;
  gamePoints: number;
  tutorProgress: Progress;
  lang?: Lang;
}): StudentProgressRecord {
  const { labs: completedLabs, latestDate: latestLabDate } = readCompletedLabs();
  const meta = readStudentMeta();
  const tutorValues = Object.values(params.tutorProgress || {});
  const tutorAnswered = tutorValues.length;
  const tutorAttempts = tutorValues.reduce((sum, item) => sum + 1 + (item.misses || 0), 0);
  const eligible = isCertificateEligible(params.lessonsDone, completedLabs, params.quizScore);

  let certificateDate = meta.certificateDate;
  if (eligible && !certificateDate) {
    certificateDate = new Date().toISOString();
    saveStudentMeta({ certificateDate });
  }

  const lastActivity = [meta.lastActivity, latestLabDate].filter(Boolean).sort().pop() || '';
  const cleanName = params.name.trim();
  const id = cleanName ? `local-${cleanName}` : 'local-student';

  return {
    version: 1,
    id,
    name: cleanName || (params.lang === 'en' ? 'Guest (This Device)' : 'زائر (هذا الجهاز)'),
    lessonsDone: [...new Set(params.lessonsDone)],
    completedLabs,
    quizScore: params.quizScore,
    quizAttempts: meta.quizAttempts,
    tutorAnswered,
    tutorAttempts,
    gamePoints: params.gamePoints,
    completionPercent: computeCompletionPercent(params.lessonsDone, completedLabs, params.quizScore),
    totalAttempts: meta.quizAttempts + tutorAttempts + completedLabs.length,
    lastActivity,
    certificateEligible: eligible,
    certificateDate: eligible ? certificateDate : null,
  };
}

export function readTeacherImportedReports(): StudentProgressRecord[] {
  try {
    const raw = JSON.parse(localStorage.getItem(TEACHER_REPORTS_KEY) || '[]');
    if (Array.isArray(raw)) return raw.filter(isValidRecord);
  } catch { /* ignore */ }
  return [];
}

export function saveTeacherImportedReports(records: StudentProgressRecord[]) {
  try {
    localStorage.setItem(TEACHER_REPORTS_KEY, JSON.stringify(records));
  } catch { /* ignore */ }
}

export function isValidRecord(value: unknown): value is StudentProgressRecord {
  if (!value || typeof value !== 'object') return false;
  const r = value as Partial<StudentProgressRecord>;
  return (
    r.version === 1 &&
    typeof r.name === 'string' &&
    Array.isArray(r.lessonsDone) &&
    Array.isArray(r.completedLabs) &&
    typeof r.quizScore === 'number'
  );
}

export function mergeStudentReports(
  imported: StudentProgressRecord[],
  incoming: StudentProgressRecord[],
): StudentProgressRecord[] {
  const map = new Map<string, StudentProgressRecord>();
  for (const r of imported) map.set(`${r.name.trim().toLowerCase()}::${r.id}`, r);
  for (const r of incoming) map.set(`${r.name.trim().toLowerCase()}::${r.id}`, r);
  return [...map.values()];
}

export function parseReportJson(text: string): StudentProgressRecord[] {
  const parsed = JSON.parse(text);
  const items = Array.isArray(parsed) ? parsed : [parsed];
  return items.filter(isValidRecord);
}

export function downloadStudentReportJson(record: StudentProgressRecord) {
  const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = record.name.replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, '_') || 'student';
  a.href = url;
  a.download = `chemistry-report-${safeName}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildCsvContent(records: StudentProgressRecord[], lang: Lang): string {
  const headers =
    lang === 'ar'
      ? ['اسم الطالب', 'نسبة الإنجاز %', 'التجارب المكتملة', 'درجة الاختبار %', 'عدد المحاولات', 'آخر نشاط', 'حالة الشهادة']
      : ['Student Name', 'Completion %', 'Completed Labs', 'Quiz Score %', 'Attempts', 'Last Activity', 'Certificate Status'];

  const escape = (cell: string | number) => {
    const str = String(cell ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = records.map(r => {
    const labsText =
      r.completedLabs.length > 0
        ? `${r.completedLabs.length}/3 (${r.completedLabs.map(k => LAB_LABELS[k]?.[lang === 'ar' ? 0 : 1] || k).join(' - ')})`
        : lang === 'ar'
          ? '0/3'
          : '0/3';
    const activityText = r.lastActivity
      ? new Date(r.lastActivity).toLocaleString(lang === 'ar' ? 'ar' : 'en', { timeZone: 'Asia/Dubai' })
      : lang === 'ar'
        ? 'لا يوجد نشاط مسجل'
        : 'No activity recorded';
    const certText = r.certificateEligible
      ? lang === 'ar'
        ? 'صادرة'
        : 'Issued'
      : lang === 'ar'
        ? 'قيد الإكمال'
        : 'In Progress';
    return [r.name, r.completionPercent, labsText, r.quizScore, r.totalAttempts, activityText, certText]
      .map(escape)
      .join(',');
  });

  // UTF-8 BOM ensures Arabic characters open cleanly in Microsoft Excel.
  return '\uFEFF' + [headers.map(escape).join(','), ...rows].join('\r\n');
}

export function downloadReportsCsv(records: StudentProgressRecord[], lang: Lang) {
  const csv = buildCsvContent(records, lang);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = lang === 'ar' ? 'تقارير-الطلاب-عالم-الحموض-والقواعد.csv' : 'chemistry-student-reports.csv';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
