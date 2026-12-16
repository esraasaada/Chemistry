import type { Lang } from './tutorScience';

export type PathwayStage = 'learn' | 'try' | 'check';

export const LAB_PATHWAY_LESSONS: readonly number[] = [2, 5, 6];

export const PATHWAY_STAGE_STORAGE_KEY = 'chemistry_pathway_stage_v2';

export interface LessonPathwayProgress {
  lessonIndex: number;
  currentStage: PathwayStage;
  completedStages: Partial<Record<PathwayStage, boolean>>;
  learnPage: number;
  updatedAt: number;
}

export interface FocusedQuizDraft {
  answers: Record<number, number>;
  currentIdx: number;
  showReview: boolean;
}

export interface PathwayStoreState {
  version: 2;
  activeLessonIndex: number | null;
  lessons: Record<number, LessonPathwayProgress>;
  quizDrafts: Record<number, FocusedQuizDraft>;
}

function emptyStore(): PathwayStoreState {
  return {
    version: 2,
    activeLessonIndex: null,
    lessons: {},
    quizDrafts: {},
  };
}

export function isLabPathwayLesson(lessonIndex: number): boolean {
  return LAB_PATHWAY_LESSONS.includes(lessonIndex);
}

export function loadPathwayStore(): PathwayStoreState {
  if (typeof localStorage === 'undefined') return emptyStore();
  try {
    const raw = localStorage.getItem(PATHWAY_STAGE_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<PathwayStoreState>;
    if (parsed?.version !== 2) return emptyStore();

    const cleanLessons: Record<number, LessonPathwayProgress> = {};
    if (parsed.lessons && typeof parsed.lessons === 'object') {
      for (const [k, v] of Object.entries(parsed.lessons)) {
        const idx = Number(k);
        if (!Number.isInteger(idx) || idx < 0 || idx > 7 || !v || typeof v !== 'object') continue;
        const stage = v.currentStage === 'learn' || v.currentStage === 'try' || v.currentStage === 'check' ? v.currentStage : 'learn';
        const comp = v.completedStages && typeof v.completedStages === 'object' ? v.completedStages : {};
        cleanLessons[idx] = {
          lessonIndex: idx,
          currentStage: stage,
          completedStages: {
            ...(comp.learn ? { learn: true } : {}),
            ...(comp.try ? { try: true } : {}),
            ...(comp.check ? { check: true } : {}),
          },
          learnPage: Number.isInteger(Number(v.learnPage)) && Number(v.learnPage) >= 0 ? Number(v.learnPage) : 0,
          updatedAt: Number(v.updatedAt) || 0,
        };
      }
    }

    const cleanDrafts: Record<number, FocusedQuizDraft> = {};
    if (parsed.quizDrafts && typeof parsed.quizDrafts === 'object') {
      for (const [k, d] of Object.entries(parsed.quizDrafts)) {
        const idx = Number(k);
        if (!Number.isInteger(idx) || idx < 0 || idx > 7 || !d || typeof d !== 'object') continue;
        const cleanAnswers: Record<number, number> = {};
        if (d.answers && typeof d.answers === 'object') {
          for (const [qk, qv] of Object.entries(d.answers)) {
            const qNum = Number(qk);
            const ansNum = Number(qv);
            if (Number.isInteger(qNum) && qNum >= 0 && Number.isInteger(ansNum) && ansNum >= 0) {
              cleanAnswers[qNum] = ansNum;
            }
          }
        }
        cleanDrafts[idx] = {
          answers: cleanAnswers,
          currentIdx: Number.isInteger(Number(d.currentIdx)) && Number(d.currentIdx) >= 0 ? Number(d.currentIdx) : 0,
          showReview: Boolean(d.showReview),
        };
      }
    }

    const activeIdx =
      typeof parsed.activeLessonIndex === 'number' &&
      Number.isInteger(parsed.activeLessonIndex) &&
      parsed.activeLessonIndex >= 0 &&
      parsed.activeLessonIndex <= 7
        ? parsed.activeLessonIndex
        : null;

    return {
      version: 2,
      activeLessonIndex: activeIdx,
      lessons: cleanLessons,
      quizDrafts: cleanDrafts,
    };
  } catch {
    return emptyStore();
  }
}

function writePathwayStore(store: PathwayStoreState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PATHWAY_STAGE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordPathwayStage(
  lessonIndex: number,
  stage: PathwayStage,
  opts?: { markPrevDone?: boolean; learnPage?: number },
): PathwayStoreState {
  const store = loadPathwayStore();
  const prev = store.lessons[lessonIndex];
  const nextCompleted: Partial<Record<PathwayStage, boolean>> = {
    ...(prev?.completedStages || {}),
  };

  if (opts?.markPrevDone) {
    if (stage === 'try') nextCompleted.learn = true;
    if (stage === 'check') {
      nextCompleted.learn = true;
      nextCompleted.try = true;
    }
  }

  store.activeLessonIndex = lessonIndex;
  store.lessons[lessonIndex] = {
    lessonIndex,
    currentStage: stage,
    completedStages: nextCompleted,
    learnPage: opts?.learnPage ?? prev?.learnPage ?? 0,
    updatedAt: Date.now(),
  };

  writePathwayStore(store);
  return store;
}

export function markPathwayStageDone(lessonIndex: number, stage: PathwayStage): PathwayStoreState {
  const store = loadPathwayStore();
  const prev = store.lessons[lessonIndex];
  store.activeLessonIndex = lessonIndex;
  store.lessons[lessonIndex] = {
    lessonIndex,
    currentStage: prev?.currentStage ?? stage,
    completedStages: {
      ...(prev?.completedStages || {}),
      [stage]: true,
    },
    learnPage: prev?.learnPage ?? 0,
    updatedAt: Date.now(),
  };
  writePathwayStore(store);
  return store;
}

export function saveFocusedQuizDraft(lessonIndex: number, draft: FocusedQuizDraft): void {
  const store = loadPathwayStore();
  store.quizDrafts[lessonIndex] = {
    answers: { ...draft.answers },
    currentIdx: Math.max(0, draft.currentIdx),
    showReview: Boolean(draft.showReview),
  };
  writePathwayStore(store);
}

export function loadFocusedQuizDraft(lessonIndex: number): FocusedQuizDraft | null {
  const store = loadPathwayStore();
  return store.quizDrafts[lessonIndex] ?? null;
}

export function clearFocusedQuizDraft(lessonIndex: number): void {
  const store = loadPathwayStore();
  if (store.quizDrafts[lessonIndex]) {
    delete store.quizDrafts[lessonIndex];
    writePathwayStore(store);
  }
}

export function getStageLabel(stage: PathwayStage, lang: Lang): string {
  const isAr = lang === 'ar';
  if (stage === 'learn') return isAr ? 'تعلّم' : 'Learn';
  if (stage === 'try') return isAr ? 'جرّب' : 'Try';
  return isAr ? 'تحقّق من فهمك' : 'Check Your Understanding';
}
