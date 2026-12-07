import { QUIZ_QUESTIONS } from './quizData';
import type { AvatarId } from './lmsAssets';
import { createEmptyGamification } from './lmsBadges';
import {
  createId,
  createSalt,
  generateJoinCode,
  hashSecret,
  isValidEmail,
  verifySecret,
} from './lmsSecurity';
import type {
  Assignment,
  AssignmentStatus,
  AssignmentSubmission,
  CalendarEvent,
  Classroom,
  DifferentiatedActivity,
  DokLevel,
  GradebookConfig,
  LabSubmission,
  LmsMessage,
  LmsStoreState,
  LmsUser,
  QuestionBankItem,
  QuizAttempt,
  TeacherQuiz,
  UploadedAttachment,
} from './lmsTypes';
import type { LabKey } from './studentReport';

export const LMS_STORAGE_KEY = 'chemistry-lms-v2';
const SYNC_CHANNEL_NAME = 'chemistry-lms-sync-v2';

export const TEACHER_USER_ID = 'teacher-omar';
export const DEFAULT_TEACHER_NAME = 'المعلم عمر فرج الله';
export const DEFAULT_TEACHER_EMAIL = 'esraamsaada@gmail.com';
export const DEFAULT_CLASS_ID = 'class-10-a';

function buildSeedQuestionBank(): QuestionBankItem[] {
  const lessonMap = [2, 5, 4, 1, 0, 3, 6, 7];
  const dokMap: DokLevel[] = ['DOK 1', 'DOK 1', 'DOK 2', 'DOK 2', 'DOK 1', 'DOK 2', 'DOK 3', 'DOK 3'];
  const diffMap: ('easy' | 'medium' | 'hard')[] = ['easy', 'easy', 'medium', 'medium', 'easy', 'medium', 'hard', 'hard'];
  return QUIZ_QUESTIONS.map((q, idx) => ({
    id: `qb-platform-${q.id}`,
    source: 'platform',
    type: 'image_based',
    lessonIndex: lessonMap[idx] ?? idx,
    difficulty: diffMap[idx] ?? 'medium',
    dok: dokMap[idx] ?? 'DOK 2',
    prompt: q.promptAr,
    options: [...q.optionsAr],
    correctAnswer: q.optionsAr[q.correctIndex] || '',
    correctIndex: q.correctIndex,
    explanation: q.explainAr,
    imageUrl: q.hasGeneratedWebp ? q.imageFile : undefined,
    points: 2,
    createdAt: '2026-12-01T08:00:00.000Z',
  }));
}

export function createInitialLmsStore(): LmsStoreState {
  const now = new Date().toISOString();
  const teacherStub: LmsUser = {
    id: TEACHER_USER_ID,
    role: 'teacher',
    fullName: DEFAULT_TEACHER_NAME,
    email: DEFAULT_TEACHER_EMAIL,
    passwordHash: '',
    passwordSalt: '',
    avatarId: 'av1',
    active: true,
    createdAt: now,
    lastLoginAt: '',
  };

  const defaultClass: Classroom = {
    id: DEFAULT_CLASS_ID,
    name: 'الصف العاشر — الكيمياء (شعبة أ)',
    grade: 'الصف العاشر',
    joinCode: 'CHM-101A',
    autoApproveJoin: true,
    archived: false,
    teacherId: TEACHER_USER_ID,
    createdAt: now,
  };

  const defaultGradebook: GradebookConfig = {
    weights: { assignments: 25, quizzes: 35, labs: 25, participation: 15 },
    tierThresholds: { extending: 90, proficient: 75, developing: 60 },
    participationScores: {},
    publishedStudentIds: [],
    teacherNotesByStudent: {},
    recommendationsByStudent: {},
  };

  return {
    version: 2,
    users: [teacherStub],
    classrooms: [defaultClass],
    assignments: [],
    submissions: [],
    questionBank: buildSeedQuestionBank(),
    quizzes: [],
    quizAttempts: [],
    labSubmissions: [],
    differentiatedActivities: [],
    gradebook: defaultGradebook,
    calendarEvents: [],
    messages: [],
    gamificationByStudent: {},
    pendingSyncQueue: [],
    activeSessionUserId: null,
    lastSyncedAt: now,
  };
}

export function readLmsStore(): LmsStoreState {
  try {
    const raw = JSON.parse(localStorage.getItem(LMS_STORAGE_KEY) || 'null');
    if (raw?.version === 2 && Array.isArray(raw.users) && Array.isArray(raw.classrooms)) {
      const base = createInitialLmsStore();
      return {
        ...base,
        ...raw,
        gradebook: {
          ...base.gradebook,
          ...(raw.gradebook || {}),
          weights: { ...base.gradebook.weights, ...(raw.gradebook?.weights || {}) },
          tierThresholds: { ...base.gradebook.tierThresholds, ...(raw.gradebook?.tierThresholds || {}) },
        },
        questionBank:
          Array.isArray(raw.questionBank) && raw.questionBank.length > 0 ? raw.questionBank : base.questionBank,
      };
    }
  } catch {
    /* ignore */
  }
  return createInitialLmsStore();
}

export function writeLmsStore(
  next: LmsStoreState,
  syncActionSummary?: string,
): LmsStoreState {
  const stamped: LmsStoreState = {
    ...next,
    lastSyncedAt: new Date().toISOString(),
  };

  if (typeof navigator !== 'undefined' && navigator.onLine === false && syncActionSummary) {
    stamped.pendingSyncQueue = [
      ...stamped.pendingSyncQueue.slice(-49),
      {
        id: createId('sync'),
        kind: 'offline_mutation',
        summary: syncActionSummary,
        createdAt: stamped.lastSyncedAt,
      },
    ];
  }

  try {
    localStorage.setItem(LMS_STORAGE_KEY, JSON.stringify(stamped));
  } catch {
    /* ignore quota errors cleanly */
  }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ type: 'store_updated', at: stamped.lastSyncedAt });
      ch.close();
    } catch {
      /* ignore */
    }
  }

  return stamped;
}

export function subscribeLmsSync(onUpdate: (next: LmsStoreState) => void): () => void {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === LMS_STORAGE_KEY) {
      onUpdate(readLmsStore());
    }
  };
  window.addEventListener('storage', handleStorage);

  let ch: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.onmessage = () => onUpdate(readLmsStore());
    } catch {
      ch = null;
    }
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    ch?.close();
  };
}

export function getActiveUser(store: LmsStoreState): LmsUser | null {
  if (!store.activeSessionUserId) return null;
  const user = store.users.find(u => u.id === store.activeSessionUserId);
  if (!user || !user.active) return null;
  return user;
}

export function teacherNeedsPasscodeClaim(store: LmsStoreState): boolean {
  const teacher = store.users.find(u => u.role === 'teacher');
  return !teacher || !teacher.passwordHash;
}

export function assertTeacher(store: LmsStoreState): LmsUser {
  const active = getActiveUser(store);
  if (!active || active.role !== 'teacher') {
    throw new Error('غير مصرح: هذه العملية متاحة لحساب المعلم فقط.');
  }
  return active;
}

export function assertStudent(store: LmsStoreState): LmsUser {
  const active = getActiveUser(store);
  if (!active || active.role !== 'student') {
    throw new Error('غير مصرح: يلزم تسجيل الدخول بحساب طالب نشط.');
  }
  return active;
}

/* ==================== AUTHENTICATION & ACCOUNTS ==================== */

export async function claimOrUpdateTeacherPassword(
  store: LmsStoreState,
  params: { fullName: string; email: string; password: string },
): Promise<{ ok: true; store: LmsStoreState; user: LmsUser } | { ok: false; error: string }> {
  const cleanEmail = params.email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) return { ok: false, error: 'أدخل بريداً إلكترونياً صحيحاً للمعلم.' };
  if (params.password.length < 6) return { ok: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' };

  const existingTeacher = store.users.find(u => u.role === 'teacher');
  if (existingTeacher && existingTeacher.passwordHash) {
    return { ok: false, error: 'حساب المعلم مُفعل بالفعل؛ استخدم تسجيل دخول المعلم.' };
  }

  const salt = createSalt();
  const passwordHash = await hashSecret(params.password, salt);
  const now = new Date().toISOString();

  const updatedTeacher: LmsUser = {
    id: existingTeacher?.id || TEACHER_USER_ID,
    role: 'teacher',
    fullName: params.fullName.trim() || DEFAULT_TEACHER_NAME,
    email: cleanEmail,
    passwordHash,
    passwordSalt: salt,
    avatarId: 'av1',
    active: true,
    createdAt: existingTeacher?.createdAt || now,
    lastLoginAt: now,
  };

  const nextUsers = existingTeacher
    ? store.users.map(u => (u.id === existingTeacher.id ? updatedTeacher : u))
    : [updatedTeacher, ...store.users];

  const next = writeLmsStore(
    { ...store, users: nextUsers, activeSessionUserId: updatedTeacher.id },
    'Teacher account claimed',
  );
  return { ok: true, store: next, user: updatedTeacher };
}

export async function registerStudentAccount(
  store: LmsStoreState,
  params: {
    fullName: string;
    email: string;
    password: string;
    recoveryPhrase: string;
    grade: string;
    joinCode: string;
    avatarId: AvatarId;
  },
): Promise<{ ok: true; store: LmsStoreState; user: LmsUser; pendingApproval: boolean } | { ok: false; error: string }> {
  const fullName = params.fullName.trim();
  const email = params.email.trim().toLowerCase();
  const grade = params.grade.trim();
  const joinCode = params.joinCode.trim().toUpperCase();

  if (fullName.length < 3) return { ok: false, error: 'اكتب الاسم الكامل للطالب (3 أحرف على الأقل).' };
  if (!isValidEmail(email)) return { ok: false, error: 'البريد الإلكتروني غير صالح.' };
  if (params.password.length < 6) return { ok: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.' };
  if (params.recoveryPhrase.trim().length < 3) {
    return { ok: false, error: 'أدخل عبارة استعادة آمنة (3 أحرف على الأقل) لاسترجاع كلمة المرور عند الحاجة.' };
  }
  if (store.users.some(u => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'يوجد حساب مسجّل بهذا البريد الإلكتروني بالفعل.' };
  }

  const targetClass = store.classrooms.find(
    c => !c.archived && c.joinCode.trim().toUpperCase() === joinCode,
  );
  if (joinCode && !targetClass) {
    return { ok: false, error: 'رمز الانضمام إلى الصف غير صحيح أو يعود لصف مؤرشف.' };
  }

  const salt = createSalt();
  const passwordHash = await hashSecret(params.password, salt);
  const recoveryPhraseHash = await hashSecret(params.recoveryPhrase.trim().toLowerCase(), salt);
  const now = new Date().toISOString();

  const classroomId = targetClass?.autoApproveJoin ? targetClass.id : null;
  const pendingClassroomId = targetClass && !targetClass.autoApproveJoin ? targetClass.id : null;

  // Role is strictly forced to 'student' — students can never self-assign teacher privileges
  const student: LmsUser = {
    id: createId('stu'),
    role: 'student',
    fullName,
    email,
    passwordHash,
    passwordSalt: salt,
    recoveryPhraseHash,
    grade: grade || targetClass?.grade || 'الصف العاشر',
    classroomId,
    pendingClassroomId,
    avatarId: params.avatarId || 'av1',
    active: true,
    createdAt: now,
    lastLoginAt: now,
  };

  const next = writeLmsStore(
    {
      ...store,
      users: [...store.users, student],
      gamificationByStudent: {
        ...store.gamificationByStudent,
        [student.id]: createEmptyGamification(),
      },
      activeSessionUserId: student.id,
    },
    `Registered student ${fullName}`,
  );
  return { ok: true, store: next, user: student, pendingApproval: Boolean(pendingClassroomId) };
}

export async function loginWithEmailAndPassword(
  store: LmsStoreState,
  params: { email: string; password: string; expectedRole?: 'student' | 'teacher' },
): Promise<{ ok: true; store: LmsStoreState; user: LmsUser } | { ok: false; error: string }> {
  const email = params.email.trim().toLowerCase();
  const candidate = store.users.find(u => u.email.toLowerCase() === email);
  if (!candidate) {
    return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
  }
  if (!candidate.active) {
    return { ok: false, error: 'هذا الحساب موقوف حالياً من قِبل المعلم.' };
  }
  if (!candidate.passwordHash) {
    return { ok: false, error: 'لم يتم تعيين كلمة مرور لهذا الحساب بعد.' };
  }
  if (params.expectedRole && candidate.role !== params.expectedRole) {
    return {
      ok: false,
      error:
        params.expectedRole === 'teacher'
          ? 'لا يملك حساب الطالب صلاحية الدخول إلى لوحة المعلم.'
          : 'استخدم تبويب المعلم للدخول إلى حساب المعلم.',
    };
  }

  const valid = await verifySecret(params.password, candidate.passwordSalt, candidate.passwordHash);
  if (!valid) {
    return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
  }

  const now = new Date().toISOString();
  const updated = store.users.map(u => (u.id === candidate.id ? { ...u, lastLoginAt: now } : u));
  const next = writeLmsStore(
    { ...store, users: updated, activeSessionUserId: candidate.id },
    `User login ${candidate.role}`,
  );
  return { ok: true, store: next, user: { ...candidate, lastLoginAt: now } };
}

export async function recoverStudentPassword(
  store: LmsStoreState,
  params: { email: string; recoveryPhrase: string; newPassword: string },
): Promise<{ ok: true; store: LmsStoreState } | { ok: false; error: string }> {
  const email = params.email.trim().toLowerCase();
  const user = store.users.find(u => u.role === 'student' && u.email.toLowerCase() === email);
  if (!user || !user.recoveryPhraseHash) {
    return { ok: false, error: 'تعذر التحقق من البريد الإلكتروني أو عبارة الاستعادة.' };
  }
  if (params.newPassword.length < 6) {
    return { ok: false, error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' };
  }
  const match = await verifySecret(params.recoveryPhrase.trim().toLowerCase(), user.passwordSalt, user.recoveryPhraseHash);
  if (!match) {
    return { ok: false, error: 'عبارة الاستعادة غير مطابقة.' };
  }

  const newSalt = createSalt();
  const newPasswordHash = await hashSecret(params.newPassword, newSalt);
  const newRecoveryHash = await hashSecret(params.recoveryPhrase.trim().toLowerCase(), newSalt);
  const nextUsers = store.users.map(u =>
    u.id === user.id
      ? { ...u, passwordSalt: newSalt, passwordHash: newPasswordHash, recoveryPhraseHash: newRecoveryHash }
      : u,
  );
  const next = writeLmsStore({ ...store, users: nextUsers }, 'Student password recovered');
  return { ok: true, store: next };
}

export function logoutSession(store: LmsStoreState): LmsStoreState {
  return writeLmsStore({ ...store, activeSessionUserId: null }, 'User logout');
}

export function updateStudentProfile(
  store: LmsStoreState,
  patch: { fullName?: string; grade?: string; avatarId?: AvatarId; joinCode?: string },
): { ok: true; store: LmsStoreState; info: string } | { ok: false; error: string } {
  const student = assertStudent(store);
  let classroomId = student.classroomId ?? null;
  let pendingClassroomId = student.pendingClassroomId ?? null;
  let info = 'تم تحديث الملف الشخصي بنجاح.';

  if (patch.joinCode !== undefined && patch.joinCode.trim() !== '') {
    const code = patch.joinCode.trim().toUpperCase();
    const target = store.classrooms.find(c => !c.archived && c.joinCode.toUpperCase() === code);
    if (!target) {
      return { ok: false, error: 'رمز الصف المدخل غير صحيح.' };
    }
    if (target.autoApproveJoin) {
      classroomId = target.id;
      pendingClassroomId = null;
      info = `تم انضمامك إلى صف «${target.name}» بنجاح.`;
    } else {
      pendingClassroomId = target.id;
      info = `تم إرسال طلب الانضمام إلى صف «${target.name}» بانتظار موافقة المعلم.`;
    }
  }

  // Strictly preserve id, role='student', active status — prevent privilege escalation
  const nextUsers = store.users.map(u =>
    u.id === student.id
      ? {
          ...u,
          fullName: patch.fullName?.trim() ? patch.fullName.trim() : u.fullName,
          grade: patch.grade?.trim() ? patch.grade.trim() : u.grade,
          avatarId: patch.avatarId || u.avatarId,
          classroomId,
          pendingClassroomId,
        }
      : u,
  );

  return { ok: true, store: writeLmsStore({ ...store, users: nextUsers }, 'Profile updated'), info };
}

/* ==================== TEACHER CLASSROOM & STUDENT ADMIN ==================== */

export function createClassroom(
  store: LmsStoreState,
  params: { name: string; grade: string; autoApproveJoin?: boolean },
): LmsStoreState {
  const teacher = assertTeacher(store);
  const joinCode = generateJoinCode(store.classrooms.map(c => c.joinCode));
  const classroom: Classroom = {
    id: createId('cls'),
    name: params.name.trim(),
    grade: params.grade.trim() || 'الصف العاشر',
    joinCode,
    autoApproveJoin: params.autoApproveJoin ?? true,
    archived: false,
    teacherId: teacher.id,
    createdAt: new Date().toISOString(),
  };
  return writeLmsStore({ ...store, classrooms: [...store.classrooms, classroom] }, `Created classroom ${classroom.name}`);
}

export function updateClassroom(
  store: LmsStoreState,
  classroomId: string,
  patch: Partial<Pick<Classroom, 'name' | 'grade' | 'autoApproveJoin' | 'archived'>> & { regenerateCode?: boolean },
): LmsStoreState {
  assertTeacher(store);
  const existingCodes = store.classrooms.map(c => c.joinCode);
  const classrooms = store.classrooms.map(c =>
    c.id === classroomId
      ? {
          ...c,
          name: patch.name ?? c.name,
          grade: patch.grade ?? c.grade,
          autoApproveJoin: patch.autoApproveJoin ?? c.autoApproveJoin,
          archived: patch.archived ?? c.archived,
          joinCode: patch.regenerateCode ? generateJoinCode(existingCodes) : c.joinCode,
        }
      : c,
  );
  return writeLmsStore({ ...store, classrooms }, 'Updated classroom');
}

export function manageStudentEnrollment(
  store: LmsStoreState,
  studentId: string,
  action:
    | { type: 'approve_join' }
    | { type: 'reject_join' }
    | { type: 'move_class'; classroomId: string | null }
    | { type: 'set_active'; active: boolean },
): LmsStoreState {
  assertTeacher(store);
  const nextUsers = store.users.map(u => {
    if (u.id !== studentId || u.role !== 'student') return u;
    if (action.type === 'approve_join') {
      return { ...u, classroomId: u.pendingClassroomId || u.classroomId, pendingClassroomId: null };
    }
    if (action.type === 'reject_join') {
      return { ...u, pendingClassroomId: null };
    }
    if (action.type === 'move_class') {
      return { ...u, classroomId: action.classroomId, pendingClassroomId: null };
    }
    return { ...u, active: action.active };
  });
  return writeLmsStore({ ...store, users: nextUsers }, 'Updated student enrollment');
}

export async function addStudentByTeacher(
  store: LmsStoreState,
  params: { fullName: string; email: string; grade: string; classroomId: string; tempPassword: string; avatarId: AvatarId },
): Promise<{ ok: true; store: LmsStoreState; user: LmsUser } | { ok: false; error: string }> {
  assertTeacher(store);
  const email = params.email.trim().toLowerCase();
  if (!isValidEmail(email)) return { ok: false, error: 'البريد الإلكتروني غير صحيح.' };
  if (store.users.some(u => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'يوجد طالب مسجل بهذا البريد مسبقاً.' };
  }
  const salt = createSalt();
  const passwordHash = await hashSecret(params.tempPassword || '123456', salt);
  const now = new Date().toISOString();
  const user: LmsUser = {
    id: createId('stu'),
    role: 'student',
    fullName: params.fullName.trim(),
    email,
    passwordHash,
    passwordSalt: salt,
    grade: params.grade.trim() || 'الصف العاشر',
    classroomId: params.classroomId || null,
    pendingClassroomId: null,
    avatarId: params.avatarId || 'av1',
    active: true,
    createdAt: now,
    lastLoginAt: '',
  };
  const next = writeLmsStore(
    {
      ...store,
      users: [...store.users, user],
      gamificationByStudent: { ...store.gamificationByStudent, [user.id]: createEmptyGamification() },
    },
    `Added student ${user.fullName}`,
  );
  return { ok: true, store: next, user };
}

/* ==================== ASSIGNMENTS ==================== */

export function isAssignmentVisibleToStudent(assignment: Assignment, student: LmsUser): boolean {
  if (assignment.archived) return false;
  if (assignment.publishAt && new Date(assignment.publishAt).getTime() > Date.now()) return false;
  if (assignment.targetType === 'student') return assignment.targetStudentIds.includes(student.id);
  if (assignment.targetType === 'group') return assignment.targetStudentIds.includes(student.id);
  if (!assignment.targetClassroomId) return true;
  return student.classroomId === assignment.targetClassroomId;
}

export function resolveStudentAssignmentStatus(
  assignment: Assignment,
  submission?: AssignmentSubmission,
): AssignmentStatus {
  if (submission?.status === 'graded') return 'graded';
  if (submission?.status === 'needs_revision') return 'needs_revision';
  if (submission?.status === 'submitted') return 'submitted';
  const overdue = assignment.dueDate ? new Date(assignment.dueDate).getTime() < Date.now() : false;
  if (submission?.status === 'draft') return overdue ? 'late' : 'in_progress';
  return overdue ? 'late' : 'new';
}

export function createOrUpdateAssignment(
  store: LmsStoreState,
  input: Omit<Assignment, 'id' | 'createdAt' | 'teacherId' | 'archived'> & { id?: string; archived?: boolean },
): LmsStoreState {
  const teacher = assertTeacher(store);
  const now = new Date().toISOString();
  const isNew = !input.id;
  const assignment: Assignment = {
    id: input.id || createId('asg'),
    title: input.title.trim(),
    instructions: input.instructions.trim(),
    lessonIndex: input.lessonIndex,
    maxScore: Math.max(1, Number(input.maxScore) || 10),
    createdAt: isNew ? now : store.assignments.find(a => a.id === input.id)?.createdAt || now,
    publishAt: input.publishAt || now,
    dueDate: input.dueDate,
    targetType: input.targetType,
    targetClassroomId: input.targetClassroomId,
    targetStudentIds: [...new Set(input.targetStudentIds)],
    attachments: input.attachments || [],
    links: input.links || [],
    archived: input.archived ?? false,
    teacherId: teacher.id,
  };

  const exists = store.assignments.some(a => a.id === assignment.id);
  const assignments = exists
    ? store.assignments.map(a => (a.id === assignment.id ? assignment : a))
    : [assignment, ...store.assignments];

  const events = [...store.calendarEvents.filter(ev => ev.id !== `ev-${assignment.id}`)];
  if (!assignment.archived && assignment.dueDate) {
    events.push({
      id: `ev-${assignment.id}`,
      title: `موعد تسليم واجب: ${assignment.title}`,
      type: 'assignment',
      date: assignment.dueDate.slice(0, 10),
      classroomId: assignment.targetClassroomId,
      notes: assignment.instructions.slice(0, 140),
      createdBy: teacher.fullName,
    });
  }

  let messages = store.messages;
  if (isNew && !assignment.archived) {
    messages = [
      {
        id: createId('msg'),
        senderId: teacher.id,
        senderName: teacher.fullName,
        senderRole: 'teacher',
        recipientType: assignment.targetType === 'class' ? 'class' : 'group',
        recipientStudentIds: assignment.targetStudentIds,
        classroomId: assignment.targetClassroomId,
        subject: `واجب جديد: ${assignment.title}`,
        body: `أرسل المعلم عمر فرج الله واجبًا جديدًا بموعد تسليم ${assignment.dueDate ? assignment.dueDate.slice(0, 10) : 'مفتوح'}.`,
        kind: 'notification',
        allowReply: false,
        publishAt: assignment.publishAt || now,
        readByIds: [],
        createdAt: now,
      },
      ...messages,
    ];
  }

  return writeLmsStore({ ...store, assignments, calendarEvents: events, messages }, `Saved assignment ${assignment.title}`);
}

export function saveOrSubmitAssignmentWork(
  store: LmsStoreState,
  params: {
    assignmentId: string;
    answerText: string;
    attachments: UploadedAttachment[];
    submit: boolean;
  },
): LmsStoreState {
  const student = assertStudent(store);
  const assignment = store.assignments.find(a => a.id === params.assignmentId);
  if (!assignment || !isAssignmentVisibleToStudent(assignment, student)) {
    throw new Error('الواجب غير متاح لهذا الحساب.');
  }

  const existing = store.submissions.find(
    s => s.assignmentId === assignment.id && s.studentId === student.id,
  );
  if (existing && (existing.status === 'submitted' || existing.status === 'graded')) {
    throw new Error('تم تسليم هذا الواجب مسبقًا ولا يمكن تعديله إلا إذا أعاده المعلم للتعديل.');
  }

  const now = new Date().toISOString();
  const nextSub: AssignmentSubmission = {
    id: existing?.id || createId('sub'),
    assignmentId: assignment.id,
    studentId: student.id,
    studentName: student.fullName,
    answerText: params.answerText,
    attachments: params.attachments,
    status: params.submit ? 'submitted' : 'draft',
    score: existing?.score ?? null,
    teacherFeedback: existing?.teacherFeedback || '',
    updatedAt: now,
    submittedAt: params.submit ? now : null,
    gradedAt: existing?.gradedAt || null,
  };

  const submissions = existing
    ? store.submissions.map(s => (s.id === existing.id ? nextSub : s))
    : [nextSub, ...store.submissions];

  return writeLmsStore({ ...store, submissions }, `${params.submit ? 'Submitted' : 'Saved draft'} assignment`);
}

export function gradeAssignmentSubmission(
  store: LmsStoreState,
  params: { submissionId: string; score: number | null; feedback: string; returnForRevision?: boolean },
): LmsStoreState {
  const teacher = assertTeacher(store);
  const target = store.submissions.find(s => s.id === params.submissionId);
  if (!target) throw new Error('التسليم غير موجود.');
  const assignment = store.assignments.find(a => a.id === target.assignmentId);
  const maxScore = assignment?.maxScore || 100;
  const boundedScore =
    params.score === null ? null : Math.max(0, Math.min(maxScore, Number(params.score) || 0));
  const now = new Date().toISOString();

  const submissions = store.submissions.map(s =>
    s.id === target.id
      ? {
          ...s,
          status: params.returnForRevision ? ('needs_revision' as const) : ('graded' as const),
          score: params.returnForRevision ? null : boundedScore,
          teacherFeedback: params.feedback.trim(),
          gradedAt: now,
          updatedAt: now,
        }
      : s,
  );

  const notification: LmsMessage = {
    id: createId('msg'),
    senderId: teacher.id,
    senderName: teacher.fullName,
    senderRole: 'teacher',
    recipientType: 'student',
    recipientStudentIds: [target.studentId],
    classroomId: null,
    subject: params.returnForRevision
      ? `إعادة واجب للتعديل: ${assignment?.title || ''}`
      : `تم تصحيح الواجب: ${assignment?.title || ''}`,
    body: params.returnForRevision
      ? `أعاد المعلم الواجب للمراجعة والتعديل. الملاحظة: ${params.feedback || 'يرجى المراجعة وإعادة التسليم.'}`
      : `تم رصد درجة ${boundedScore ?? 0} من ${maxScore}. ${params.feedback ? `ملاحظة المعلم: ${params.feedback}` : ''}`,
    kind: 'notification',
    allowReply: true,
    publishAt: now,
    readByIds: [],
    createdAt: now,
  };

  return writeLmsStore(
    { ...store, submissions, messages: [notification, ...store.messages] },
    `Graded submission ${target.id}`,
  );
}

/* ==================== QUESTION BANK & QUIZZES ==================== */

export function addOrUpdateQuestionBankItem(
  store: LmsStoreState,
  item: Omit<QuestionBankItem, 'id' | 'createdAt'> & { id?: string },
): LmsStoreState {
  assertTeacher(store);
  const now = new Date().toISOString();
  const nextItem: QuestionBankItem = {
    ...item,
    id: item.id || createId('qb'),
    createdAt: item.id ? store.questionBank.find(q => q.id === item.id)?.createdAt || now : now,
  };
  const exists = store.questionBank.some(q => q.id === nextItem.id);
  const questionBank = exists
    ? store.questionBank.map(q => (q.id === nextItem.id ? nextItem : q))
    : [nextItem, ...store.questionBank];
  return writeLmsStore({ ...store, questionBank }, `Saved question ${nextItem.id}`);
}

export function deleteQuestionBankItem(store: LmsStoreState, id: string): LmsStoreState {
  assertTeacher(store);
  return writeLmsStore(
    { ...store, questionBank: store.questionBank.filter(q => q.id !== id) },
    `Deleted question ${id}`,
  );
}

export function saveTeacherQuiz(
  store: LmsStoreState,
  quizInput: Omit<TeacherQuiz, 'id' | 'createdAt' | 'archived'> & { id?: string; archived?: boolean },
): LmsStoreState {
  const teacher = assertTeacher(store);
  const now = new Date().toISOString();
  const isNew = !quizInput.id;
  const quiz: TeacherQuiz = {
    ...quizInput,
    id: quizInput.id || createId('quiz'),
    createdAt: isNew ? now : store.quizzes.find(q => q.id === quizInput.id)?.createdAt || now,
    archived: quizInput.archived ?? false,
  };
  const exists = store.quizzes.some(q => q.id === quiz.id);
  const quizzes = exists ? store.quizzes.map(q => (q.id === quiz.id ? quiz : q)) : [quiz, ...store.quizzes];

  const events = [...store.calendarEvents.filter(ev => ev.id !== `ev-${quiz.id}`)];
  if (quiz.published && !quiz.archived && quiz.startAt) {
    events.push({
      id: `ev-${quiz.id}`,
      title: `اختبار: ${quiz.title}`,
      type: 'quiz',
      date: quiz.startAt.slice(0, 10),
      classroomId: quiz.targetClassroomId,
      notes: `المدة ${quiz.durationMinutes} دقيقة · الدرجة ${quiz.totalPoints}`,
      createdBy: teacher.fullName,
    });
  }

  let messages = store.messages;
  if (quiz.published && isNew) {
    messages = [
      {
        id: createId('msg'),
        senderId: teacher.id,
        senderName: teacher.fullName,
        senderRole: 'teacher',
        recipientType: quiz.targetStudentIds.length > 0 ? 'group' : 'class',
        recipientStudentIds: quiz.targetStudentIds,
        classroomId: quiz.targetClassroomId,
        subject: `اختبار متاح: ${quiz.title}`,
        body: `نُشر اختبار جديد (${quiz.durationMinutes} دقيقة، ${quiz.maxAttempts} محاولات).`,
        kind: 'notification',
        allowReply: false,
        publishAt: now,
        readByIds: [],
        createdAt: now,
      },
      ...messages,
    ];
  }

  return writeLmsStore({ ...store, quizzes, calendarEvents: events, messages }, `Saved quiz ${quiz.title}`);
}

export function resolveQuizQuestions(store: LmsStoreState, quiz: TeacherQuiz): QuestionBankItem[] {
  const fromBank = quiz.questionIds
    .map(id => store.questionBank.find(q => q.id === id))
    .filter((q): q is QuestionBankItem => Boolean(q));
  return [...fromBank, ...quiz.customQuestions];
}

export function isObjectiveQuestionType(type: QuestionBankItem['type']): boolean {
  return type !== 'essay' && type !== 'critical_thinking';
}

export function submitQuizAttempt(
  store: LmsStoreState,
  params: { quizId: string; answers: Record<string, string>; startedAt: string },
): { store: LmsStoreState; attempt: QuizAttempt } {
  const student = assertStudent(store);
  const quiz = store.quizzes.find(q => q.id === params.quizId && q.published && !q.archived);
  if (!quiz) throw new Error('الاختبار غير متاح.');

  const prevAttempts = store.quizAttempts.filter(
    a => a.quizId === quiz.id && a.studentId === student.id && a.status !== 'in_progress',
  );
  if (prevAttempts.length >= quiz.maxAttempts) {
    throw new Error('استنفدت عدد المحاولات المسموح بها لهذا الاختبار.');
  }

  const questions = resolveQuizQuestions(store, quiz);
  let autoScore = 0;
  let maxScore = 0;
  let needsManualReview = false;

  for (const q of questions) {
    const pts = q.points || 1;
    maxScore += pts;
    if (!isObjectiveQuestionType(q.type)) {
      needsManualReview = true;
      continue;
    }
    const given = (params.answers[q.id] || '').trim().toLowerCase();
    const expected = (q.correctAnswer || '').trim().toLowerCase();
    if (given && expected && given === expected) {
      autoScore += pts;
    }
  }

  const totalMax = maxScore || quiz.totalPoints || 1;
  const pct = Math.round((autoScore / totalMax) * 100);
  const now = new Date().toISOString();

  const attempt: QuizAttempt = {
    id: createId('qatt'),
    quizId: quiz.id,
    studentId: student.id,
    studentName: student.fullName,
    answers: params.answers,
    autoScore,
    manualScore: 0,
    finalScore: autoScore,
    maxScore: totalMax,
    percentage: pct,
    status: needsManualReview ? 'submitted' : 'finalized',
    needsManualReview,
    teacherNotes: '',
    startedAt: params.startedAt || now,
    submittedAt: now,
    finalizedAt: needsManualReview ? null : now,
  };

  const next = writeLmsStore(
    { ...store, quizAttempts: [attempt, ...store.quizAttempts] },
    `Submitted quiz ${quiz.title}`,
  );
  return { store: next, attempt };
}

export function reviewAndFinalizeQuizAttempt(
  store: LmsStoreState,
  params: { attemptId: string; manualScore: number; teacherNotes: string },
): LmsStoreState {
  const teacher = assertTeacher(store);
  const target = store.quizAttempts.find(a => a.id === params.attemptId);
  if (!target) throw new Error('محاولة الاختبار غير موجودة.');
  const finalScore = Math.max(0, Math.min(target.maxScore, target.autoScore + (Number(params.manualScore) || 0)));
  const percentage = Math.round((finalScore / Math.max(1, target.maxScore)) * 100);
  const now = new Date().toISOString();

  const quizAttempts = store.quizAttempts.map(a =>
    a.id === target.id
      ? {
          ...a,
          manualScore: Number(params.manualScore) || 0,
          finalScore,
          percentage,
          status: 'finalized' as const,
          needsManualReview: false,
          teacherNotes: params.teacherNotes.trim(),
          finalizedAt: now,
        }
      : a,
  );

  const quiz = store.quizzes.find(q => q.id === target.quizId);
  const noteMsg: LmsMessage = {
    id: createId('msg'),
    senderId: teacher.id,
    senderName: teacher.fullName,
    senderRole: 'teacher',
    recipientType: 'student',
    recipientStudentIds: [target.studentId],
    classroomId: null,
    subject: `اعتماد نتيجة اختبار: ${quiz?.title || ''}`,
    body: `اعتمد المعلم نتيجتك النهائية: ${finalScore} / ${target.maxScore} (${percentage}%). ${params.teacherNotes ? `ملاحظة: ${params.teacherNotes}` : ''}`,
    kind: 'notification',
    allowReply: false,
    publishAt: now,
    readByIds: [],
    createdAt: now,
  };

  return writeLmsStore(
    { ...store, quizAttempts, messages: [noteMsg, ...store.messages] },
    `Finalized quiz attempt ${target.id}`,
  );
}

/* ==================== VIRTUAL LAB SUBMISSIONS ==================== */

export function submitLabReportToTeacher(
  store: LmsStoreState,
  params: {
    mode: LabKey;
    ph: number;
    addedMl: number;
    classification: string;
    hypothesis: string;
    notes: string;
    conclusion: string;
    samplesCount: number;
  },
): LmsStoreState {
  const student = assertStudent(store);
  const existing = store.labSubmissions.filter(
    l => l.studentId === student.id && l.mode === params.mode,
  );
  const now = new Date().toISOString();
  const submission: LabSubmission = {
    id: createId('labsub'),
    mode: params.mode,
    studentId: student.id,
    studentName: student.fullName,
    ph: params.ph,
    addedMl: params.addedMl,
    classification: params.classification,
    hypothesis: params.hypothesis,
    notes: params.notes,
    conclusion: params.conclusion,
    samplesCount: params.samplesCount,
    attempts: existing.length + 1,
    score: null,
    maxScore: 30,
    teacherFeedback: '',
    status: 'submitted',
    submittedAt: now,
    gradedAt: null,
  };
  return writeLmsStore(
    { ...store, labSubmissions: [submission, ...store.labSubmissions] },
    `Submitted lab report ${params.mode}`,
  );
}

export function gradeLabSubmission(
  store: LmsStoreState,
  params: { labSubmissionId: string; score: number; feedback: string },
): LmsStoreState {
  const teacher = assertTeacher(store);
  const target = store.labSubmissions.find(l => l.id === params.labSubmissionId);
  if (!target) throw new Error('التقرير المخبري غير موجود.');
  const boundedScore = Math.max(0, Math.min(target.maxScore, Number(params.score) || 0));
  const now = new Date().toISOString();

  const labSubmissions = store.labSubmissions.map(l =>
    l.id === target.id
      ? {
          ...l,
          score: boundedScore,
          teacherFeedback: params.feedback.trim(),
          status: 'graded' as const,
          gradedAt: now,
        }
      : l,
  );

  const noteMsg: LmsMessage = {
    id: createId('msg'),
    senderId: teacher.id,
    senderName: teacher.fullName,
    senderRole: 'teacher',
    recipientType: 'student',
    recipientStudentIds: [target.studentId],
    classroomId: null,
    subject: `تقييم التقرير المخبري (${target.mode === 'titrate' ? 'المعايرة' : target.mode === 'neutral' ? 'التعادل' : 'قياس pH'})`,
    body: `رصد المعلم درجة ${boundedScore} / ${target.maxScore}. ${params.feedback ? `التغذية الراجعة: ${params.feedback}` : ''}`,
    kind: 'feedback',
    allowReply: true,
    publishAt: now,
    readByIds: [],
    createdAt: now,
  };

  return writeLmsStore(
    { ...store, labSubmissions, messages: [noteMsg, ...store.messages] },
    `Graded lab submission ${target.id}`,
  );
}

/* ==================== DIFFERENTIATED INSTRUCTION, GRADEBOOK, MESSAGES, CALENDAR ==================== */

export function createDifferentiatedActivity(
  store: LmsStoreState,
  input: Omit<DifferentiatedActivity, 'id' | 'completedByIds' | 'createdAt'>,
): LmsStoreState {
  assertTeacher(store);
  const item: DifferentiatedActivity = {
    ...input,
    id: createId('diff'),
    completedByIds: [],
    createdAt: new Date().toISOString(),
  };
  return writeLmsStore(
    { ...store, differentiatedActivities: [item, ...store.differentiatedActivities] },
    `Assigned differentiated activity ${item.title}`,
  );
}

export function completeDifferentiatedActivity(store: LmsStoreState, activityId: string): LmsStoreState {
  const student = assertStudent(store);
  const differentiatedActivities = store.differentiatedActivities.map(a =>
    a.id === activityId && a.targetStudentIds.includes(student.id) && !a.completedByIds.includes(student.id)
      ? { ...a, completedByIds: [...a.completedByIds, student.id] }
      : a,
  );
  return writeLmsStore({ ...store, differentiatedActivities }, 'Completed assigned learning activity');
}

export function updateGradebookByTeacher(
  store: LmsStoreState,
  patch: Partial<GradebookConfig>,
): LmsStoreState {
  assertTeacher(store);
  return writeLmsStore(
    {
      ...store,
      gradebook: {
        ...store.gradebook,
        ...patch,
        weights: { ...store.gradebook.weights, ...(patch.weights || {}) },
        tierThresholds: { ...store.gradebook.tierThresholds, ...(patch.tierThresholds || {}) },
      },
    },
    'Updated gradebook settings/scores',
  );
}

export function sendLmsMessage(
  store: LmsStoreState,
  input: {
    recipientType: LmsMessage['recipientType'];
    recipientStudentIds: string[];
    classroomId: string | null;
    subject: string;
    body: string;
    kind: LmsMessage['kind'];
    allowReply: boolean;
    publishAt?: string;
  },
): LmsStoreState {
  const sender = getActiveUser(store);
  if (!sender) throw new Error('يلزم تسجيل الدخول لإرسال الرسائل.');
  if (sender.role === 'student' && input.recipientType !== 'teacher') {
    throw new Error('يمكن للطالب إرسال رسائل خاصة إلى المعلم فقط.');
  }
  const now = new Date().toISOString();
  const msg: LmsMessage = {
    id: createId('msg'),
    senderId: sender.id,
    senderName: sender.fullName,
    senderRole: sender.role,
    recipientType: input.recipientType,
    recipientStudentIds: input.recipientStudentIds,
    classroomId: input.classroomId,
    subject: input.subject.trim(),
    body: input.body.trim(),
    kind: input.kind,
    allowReply: input.allowReply,
    publishAt: input.publishAt || now,
    readByIds: [sender.id],
    createdAt: now,
  };
  return writeLmsStore({ ...store, messages: [msg, ...store.messages] }, 'Sent message');
}

export function markMessageRead(store: LmsStoreState, messageId: string): LmsStoreState {
  const user = getActiveUser(store);
  if (!user) return store;
  const messages = store.messages.map(m =>
    m.id === messageId && !m.readByIds.includes(user.id)
      ? { ...m, readByIds: [...m.readByIds, user.id] }
      : m,
  );
  return writeLmsStore({ ...store, messages });
}

export function addCalendarEventByTeacher(
  store: LmsStoreState,
  ev: Omit<CalendarEvent, 'id' | 'createdBy'>,
): LmsStoreState {
  const teacher = assertTeacher(store);
  const item: CalendarEvent = {
    ...ev,
    id: createId('cal'),
    createdBy: teacher.fullName,
  };
  return writeLmsStore({ ...store, calendarEvents: [...store.calendarEvents, item] }, 'Added calendar event');
}

export function isMessageVisibleToUser(msg: LmsMessage, user: LmsUser): boolean {
  if (msg.senderId === user.id) return true;
  if (msg.publishAt && new Date(msg.publishAt).getTime() > Date.now()) return false;
  if (user.role === 'teacher') {
    return msg.recipientType === 'teacher';
  }
  if (msg.recipientType === 'student' || msg.recipientType === 'group') {
    return msg.recipientStudentIds.includes(user.id);
  }
  if (msg.recipientType === 'class') {
    return !msg.classroomId || msg.classroomId === user.classroomId;
  }
  return false;
}

export function computeStudentGradeSummary(
  store: LmsStoreState,
  studentId: string,
  fallbackLocalQuizScore = 0,
  fallbackCompletedLabsCount = 0,
): {
  assignmentsAvg: number;
  quizzesAvg: number;
  labsAvg: number;
  participation: number;
  weightedTotal: number;
  gradedCount: number;
} {
  const subs = store.submissions.filter(s => s.studentId === studentId && s.status === 'graded' && s.score !== null);
  const assignmentPcts = subs.map(s => {
    const asg = store.assignments.find(a => a.id === s.assignmentId);
    const max = asg?.maxScore || 100;
    return ((s.score || 0) / max) * 100;
  });
  const assignmentsAvg =
    assignmentPcts.length > 0 ? Math.round(assignmentPcts.reduce((a, b) => a + b, 0) / assignmentPcts.length) : 0;

  const qAttempts = store.quizAttempts.filter(a => a.studentId === studentId && a.status === 'finalized');
  const quizzesAvg =
    qAttempts.length > 0
      ? Math.round(qAttempts.reduce((a, b) => a + b.percentage, 0) / qAttempts.length)
      : fallbackLocalQuizScore;

  const lSubs = store.labSubmissions.filter(l => l.studentId === studentId && l.status === 'graded' && l.score !== null);
  const labsAvg =
    lSubs.length > 0
      ? Math.round(
          lSubs.reduce((sum, l) => sum + ((l.score || 0) / (l.maxScore || 30)) * 100, 0) / lSubs.length,
        )
      : fallbackCompletedLabsCount > 0
        ? Math.min(100, Math.round((fallbackCompletedLabsCount / 3) * 100))
        : 0;

  const participation = Math.max(0, Math.min(100, store.gradebook.participationScores[studentId] ?? 0));
  const w = store.gradebook.weights;
  const totalWeight = Math.max(1, w.assignments + w.quizzes + w.labs + w.participation);
  const weightedTotal = Math.round(
    (assignmentsAvg * w.assignments + quizzesAvg * w.quizzes + labsAvg * w.labs + participation * w.participation) /
      totalWeight,
  );

  return {
    assignmentsAvg,
    quizzesAvg,
    labsAvg,
    participation,
    weightedTotal,
    gradedCount: subs.length + qAttempts.length + lSubs.length,
  };
}

/* ==================== SYNC PACKAGE EXPORT / IMPORT ==================== */

export function exportLmsSyncPackage(store: LmsStoreState): void {
  const teacher = assertTeacher(store);
  const payload = {
    packageVersion: 2,
    exportedAt: new Date().toISOString(),
    exportedBy: teacher.fullName,
    classrooms: store.classrooms,
    assignments: store.assignments,
    questionBank: store.questionBank,
    quizzes: store.quizzes,
    differentiatedActivities: store.differentiatedActivities,
    calendarEvents: store.calendarEvents,
    messages: store.messages,
    gradebook: store.gradebook,
    submissions: store.submissions,
    quizAttempts: store.quizAttempts,
    labSubmissions: store.labSubmissions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chemistry-lms-sync-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importLmsSyncPackage(
  store: LmsStoreState,
  jsonText: string,
): { ok: true; store: LmsStoreState; summary: string } | { ok: false; error: string } {
  let parsed: (Partial<LmsStoreState> & { packageVersion?: number }) | null = null;
  try {
    parsed = JSON.parse(jsonText) as Partial<LmsStoreState> & { packageVersion?: number };
  } catch {
    return { ok: false, error: 'تعذر قراءة ملف JSON؛ الصيغة غير صالحة.' };
  }
  if (!parsed || parsed.packageVersion !== 2) {
    return { ok: false, error: 'صيغة حزمة المزامنة غير صالحة.' };
  }

  const mergeById = <T extends { id: string }>(curr: T[], incoming?: T[]): T[] => {
    if (!Array.isArray(incoming)) return curr;
    const map = new Map<string, T>();
    for (const c of curr) map.set(c.id, c);
    for (const inc of incoming) {
      if (inc && typeof inc.id === 'string') map.set(inc.id, inc);
    }
    return [...map.values()];
  };

  const next = writeLmsStore(
    {
      ...store,
      classrooms: mergeById(store.classrooms, parsed.classrooms),
      assignments: mergeById(store.assignments, parsed.assignments),
      questionBank: mergeById(store.questionBank, parsed.questionBank),
      quizzes: mergeById(store.quizzes, parsed.quizzes),
      differentiatedActivities: mergeById(store.differentiatedActivities, parsed.differentiatedActivities),
      calendarEvents: mergeById(store.calendarEvents, parsed.calendarEvents),
      messages: mergeById(store.messages, parsed.messages),
      submissions: mergeById(store.submissions, parsed.submissions),
      quizAttempts: mergeById(store.quizAttempts, parsed.quizAttempts),
      labSubmissions: mergeById(store.labSubmissions, parsed.labSubmissions),
      gradebook: parsed.gradebook ? { ...store.gradebook, ...parsed.gradebook } : store.gradebook,
    },
    'Imported LMS sync package',
  );
  return { ok: true, store: next, summary: 'تم دمج حزمة المزامنة في المنصة بنجاح.' };
}
