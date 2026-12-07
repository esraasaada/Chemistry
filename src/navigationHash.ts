export type LabPageView = 'covers' | 'workspace';

export interface ParsedAppRoute {
  page: string;
  li?: number;
  lab?: number;
  labView?: LabPageView;
  game?: number;
  activePathway?: { lessonIndex: number; stepIdx: number } | null;
}

const MODE_TO_LAB_INDEX: Record<string, number> = {
  measure: 0,
  neutral: 2,
  titrate: 3,
};

const LAB_INDEX_TO_MODE: Record<number, string> = {
  0: 'measure',
  2: 'neutral',
  3: 'titrate',
};

export function parseAppHash(hash: string): ParsedAppRoute | null {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return null;

  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  if (segments.length === 0) return { page: 'الرئيسية' };

  let activePathway: { lessonIndex: number; stepIdx: number } | null = null;
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const pw = params.get('pathway');
    if (pw && /^\d+:\d+$/.test(pw)) {
      const [lessonStr, stepStr] = pw.split(':');
      const lessonIndex = Number(lessonStr);
      const stepIdx = Number(stepStr);
      if (lessonIndex >= 0 && lessonIndex < 8 && stepIdx >= 0) {
        activePathway = { lessonIndex, stepIdx };
      }
    }
  }

  const head = segments[0];
  if (head === 'home') return { page: 'الرئيسية' };

  if (head === 'lab') {
    const sub = segments[1];
    if (!sub || sub === 'covers') {
      return { page: 'المختبر', lab: 0, labView: 'covers', activePathway: null };
    }
    if (sub in MODE_TO_LAB_INDEX) {
      return {
        page: 'المختبر',
        lab: MODE_TO_LAB_INDEX[sub],
        labView: 'workspace',
        activePathway,
      };
    }
    if (sub === 'preview' && segments[2] && /^[145]$/.test(segments[2])) {
      return {
        page: 'المختبر',
        lab: Number(segments[2]),
        labView: 'workspace',
        activePathway: null,
      };
    }
    return { page: 'المختبر', lab: 0, labView: 'covers', activePathway: null };
  }

  if (head === 'lessons') return { page: 'الدروس' };
  if (head === 'lesson' && segments[1] && /^\d+$/.test(segments[1])) {
    const idx = Math.max(0, Math.min(7, Number(segments[1])));
    return { page: 'درس', li: idx };
  }

  if (head === 'games') return { page: 'الألعاب' };
  if (head === 'game' && segments[1] && /^\d+$/.test(segments[1])) {
    return { page: 'لعبة', game: Number(segments[1]), activePathway };
  }

  if (head === 'mini-activity') {
    return { page: 'نشاط-الدرس', activePathway };
  }

  if (head === 'quiz') return { page: 'الاختبارات', activePathway };
  if (head === 'results') return { page: 'النتيجة' };
  if (head === 'dashboard') return { page: 'لوحتي' };
  if (head === 'teacher') return { page: 'المعلم' };

  return null;
}

export function buildAppHash(state: {
  page: string;
  li: number;
  lab: number;
  labView: LabPageView;
  game: number;
  activePathway: { lessonIndex: number; stepIdx: number } | null;
}): string {
  const pwQuery = state.activePathway
    ? `?pathway=${state.activePathway.lessonIndex}:${state.activePathway.stepIdx}`
    : '';

  switch (state.page) {
    case 'الرئيسية':
      return '#/home';
    case 'الدروس':
      return '#/lessons';
    case 'درس':
      return `#/lesson/${state.li}`;
    case 'المختبر': {
      if (state.labView === 'covers' && state.lab in LAB_INDEX_TO_MODE) {
        return '#/lab/covers';
      }
      const mode = LAB_INDEX_TO_MODE[state.lab];
      if (mode) return `#/lab/${mode}${pwQuery}`;
      return `#/lab/preview/${state.lab}`;
    }
    case 'الألعاب':
      return '#/games';
    case 'لعبة':
      return `#/game/${state.game}${pwQuery}`;
    case 'نشاط-الدرس':
      return `#/mini-activity${pwQuery}`;
    case 'الاختبارات':
      return `#/quiz${pwQuery}`;
    case 'النتيجة':
      return '#/results';
    case 'لوحتي':
      return '#/dashboard';
    case 'المعلم':
      return '#/teacher';
    default:
      return '#/home';
  }
}
