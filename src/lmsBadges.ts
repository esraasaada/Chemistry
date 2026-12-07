import type { StudentGamification } from './lmsTypes';
import type { LabKey } from './studentReport';

export interface ChemistryBadgeSpec {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  xpBonus: number;
  icon: 'trophy' | 'flask' | 'droplet' | 'gauge' | 'search' | 'brain' | 'microscope' | 'star' | 'crown';
  accent: string;
}

export const CHEMISTRY_BADGES: ChemistryBadgeSpec[] = [
  {
    id: 'badge-chem-hero',
    titleAr: 'بطل الكيمياء',
    titleEn: 'Chemistry Hero',
    descAr: 'أكمل أول درسين بنجاح وحافظ على نشاطك.',
    descEn: 'Complete your first two lessons.',
    xpBonus: 80,
    icon: 'trophy',
    accent: '#0d9488',
  },
  {
    id: 'badge-lab-scientist',
    titleAr: 'عالم المختبر',
    titleEn: 'Lab Scientist',
    descAr: 'نفّذ وأحفظ جميع تجارب المختبر الافتراضي الثلاث.',
    descEn: 'Complete all 3 virtual lab experiments.',
    xpBonus: 150,
    icon: 'flask',
    accent: '#0284c7',
  },
  {
    id: 'badge-titration-expert',
    titleAr: 'خبير المعايرة',
    titleEn: 'Titration Expert',
    descAr: 'أتمّ تجربة المعايرة الافتراضية واجتز نقطة التكافؤ بدقة.',
    descEn: 'Complete the Virtual Titration experiment accurately.',
    xpBonus: 120,
    icon: 'droplet',
    accent: '#7c3aed',
  },
  {
    id: 'badge-ph-king',
    titleAr: 'ملك الرقم الهيدروجيني',
    titleEn: 'pH Scale Master',
    descAr: 'أتمّ تجربة قياس الرقم الهيدروجيني ودرس مقياس pH.',
    descEn: 'Complete the pH measurement lab and pH scale lesson.',
    xpBonus: 100,
    icon: 'gauge',
    accent: '#0891b2',
  },
  {
    id: 'badge-chem-detective',
    titleAr: 'المحقق الكيميائي',
    titleEn: 'Chemical Detective',
    descAr: 'أجب عن أسئلة المساعد الذكي وأكمل تحدي الكواشف.',
    descEn: 'Solve interactive tutor questions and explore indicators.',
    xpBonus: 90,
    icon: 'search',
    accent: '#0f766e',
  },
  {
    id: 'badge-scientific-thinker',
    titleAr: 'المفكر العلمي',
    titleEn: 'Scientific Thinker',
    descAr: 'سلّم واجبًا واحدًا على الأقل بإجابة علمية مكتملة.',
    descEn: 'Submit at least one assignment.',
    xpBonus: 90,
    icon: 'brain',
    accent: '#6366f1',
  },
  {
    id: 'badge-distinguished-researcher',
    titleAr: 'الباحث المتميز',
    titleEn: 'Distinguished Researcher',
    descAr: 'أرسل تقريرًا مخبريًا إلى المعلم للمراجعة.',
    descEn: 'Submit a lab report to your teacher.',
    xpBonus: 110,
    icon: 'microscope',
    accent: '#059669',
  },
  {
    id: 'badge-excellence-star',
    titleAr: 'نجم التميز',
    titleEn: 'Star of Excellence',
    descAr: 'حقق درجة 85% فأعلى في الاختبارات.',
    descEn: 'Achieve 85%+ in a quiz or exam.',
    xpBonus: 140,
    icon: 'star',
    accent: '#d97706',
  },
  {
    id: 'badge-acids-genius',
    titleAr: 'عبقري الحموض والقواعد',
    titleEn: 'Acids & Bases Genius',
    descAr: 'أكمل الدروس الثمانية والتجارب الثلاث واجتز الاختبار.',
    descEn: 'Complete all 8 lessons, 3 labs, and pass the assessment.',
    xpBonus: 250,
    icon: 'crown',
    accent: '#8b5cf6',
  },
];

export function computeLevelFromXp(xp: number): {
  level: number;
  titleAr: string;
  titleEn: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const levels = [
    { min: 0, titleAr: 'مبتدئ المختبر', titleEn: 'Lab Novice' },
    { min: 150, titleAr: 'مستكشف الأيونات', titleEn: 'Ion Explorer' },
    { min: 350, titleAr: 'باحث كيميائي', titleEn: 'Chemistry Researcher' },
    { min: 650, titleAr: 'محلل متقدّم', titleEn: 'Senior Analyst' },
    { min: 1000, titleAr: 'عالم الحموض والقواعد', titleEn: 'Acids & Bases Scientist' },
  ];

  let idx = 0;
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].min) idx = i;
  }
  const current = levels[idx];
  const next = levels[idx + 1];
  const currentLevelXp = xp - current.min;
  const span = next ? next.min - current.min : 500;
  const progressPercent = next ? Math.min(100, Math.round((currentLevelXp / span) * 100)) : 100;

  return {
    level: idx + 1,
    titleAr: current.titleAr,
    titleEn: current.titleEn,
    currentLevelXp,
    nextLevelXp: next ? next.min : xp,
    progressPercent,
  };
}

export function createEmptyGamification(): StudentGamification {
  return {
    xp: 0,
    stars: 0,
    streakDays: 0,
    lastActiveDay: '',
    earnedBadgeIds: [],
    dailyChallengesDone: {},
    history: [],
    certificateIds: {},
  };
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function reconcileGamification(params: {
  prev: StudentGamification;
  lessonsDone: number[];
  completedLabs: LabKey[];
  quizScore: number;
  gamePoints: number;
  assignmentsSubmitted: number;
  labReportsSubmitted: number;
  tutorAnswered: number;
  hasActivityToday?: boolean;
}): { next: StudentGamification; newlyUnlockedBadges: ChemistryBadgeSpec[] } {
  const {
    prev,
    lessonsDone,
    completedLabs,
    quizScore,
    gamePoints,
    assignmentsSubmitted,
    labReportsSubmitted,
    tutorAnswered,
    hasActivityToday = false,
  } = params;

  const uniqueLessons = new Set(lessonsDone.filter(i => i >= 0 && i < 8));
  const uniqueLabs = new Set(completedLabs);

  // Idempotent deterministic condition map for all 9 badges
  const qualifiedIds: string[] = [];
  if (uniqueLessons.size >= 2) qualifiedIds.push('badge-chem-hero');
  if (uniqueLabs.size >= 3) qualifiedIds.push('badge-lab-scientist');
  if (uniqueLabs.has('titrate')) qualifiedIds.push('badge-titration-expert');
  if (uniqueLabs.has('measure') || uniqueLessons.has(2)) qualifiedIds.push('badge-ph-king');
  if (tutorAnswered >= 2 || uniqueLessons.has(4)) qualifiedIds.push('badge-chem-detective');
  if (assignmentsSubmitted >= 1) qualifiedIds.push('badge-scientific-thinker');
  if (labReportsSubmitted >= 1) qualifiedIds.push('badge-distinguished-researcher');
  if (quizScore >= 85) qualifiedIds.push('badge-excellence-star');
  if (uniqueLessons.size >= 8 && uniqueLabs.size >= 3 && quizScore >= 60) {
    qualifiedIds.push('badge-acids-genius');
  }

  const earnedSet = new Set(prev.earnedBadgeIds);
  const newlyUnlockedBadges: ChemistryBadgeSpec[] = [];
  const nextHistory = [...prev.history];
  const now = new Date().toISOString();

  for (const id of qualifiedIds) {
    if (!earnedSet.has(id)) {
      earnedSet.add(id);
      const spec = CHEMISTRY_BADGES.find(b => b.id === id);
      if (spec) {
        newlyUnlockedBadges.push(spec);
        nextHistory.unshift({
          id: `ach-${id}`,
          title: `فتح شارة: ${spec.titleAr}`,
          xp: spec.xpBonus,
          date: now,
        });
      }
    }
  }

  // Deterministic idempotent XP calculation (refreshing the page never duplicates XP!)
  const challengeCount = Object.values(prev.dailyChallengesDone).filter(Boolean).length;
  const badgeXp = [...earnedSet].reduce((sum, id) => {
    const spec = CHEMISTRY_BADGES.find(b => b.id === id);
    return sum + (spec?.xpBonus || 0);
  }, 0);

  const computedXp =
    uniqueLessons.size * 50 +
    uniqueLabs.size * 70 +
    Math.round(quizScore * 1.2) +
    Math.min(500, gamePoints) +
    assignmentsSubmitted * 40 +
    labReportsSubmitted * 35 +
    challengeCount * 30 +
    badgeXp;

  // Streak update (strictly at most once per calendar day)
  let streakDays = prev.streakDays;
  let lastActiveDay = prev.lastActiveDay;
  const today = getTodayIsoDate();
  if (hasActivityToday && lastActiveDay !== today) {
    if (!lastActiveDay) {
      streakDays = 1;
    } else {
      const prevTime = new Date(lastActiveDay).getTime();
      const currTime = new Date(today).getTime();
      const diffDays = Math.round((currTime - prevTime) / (1000 * 60 * 60 * 24));
      streakDays = diffDays === 1 ? streakDays + 1 : 1;
    }
    lastActiveDay = today;
  }

  const stars =
    uniqueLessons.size * 2 +
    uniqueLabs.size * 3 +
    (quizScore >= 60 ? 3 : 0) +
    (quizScore >= 85 ? 2 : 0) +
    earnedSet.size;

  return {
    next: {
      ...prev,
      xp: Math.max(prev.xp, computedXp),
      stars,
      streakDays,
      lastActiveDay,
      earnedBadgeIds: [...earnedSet],
      history: nextHistory.slice(0, 40),
    },
    newlyUnlockedBadges,
  };
}
